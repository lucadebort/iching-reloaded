/**
 * Supabase Client - Database and Authentication
 * Provides connection to Supabase for user auth and data sync
 */

import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

// Environment variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Validate configuration
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  logger.warn('Supabase not configured - cloud features disabled');
}

// SecureStore has a 2048-byte value limit. Supabase session tokens
// often exceed this, so we chunk large values across multiple keys.
const CHUNK_SIZE = 2000; // Leave some margin under 2048

/**
 * Chunked SecureStore adapter — splits large values (JWTs) across
 * multiple SecureStore keys so nothing falls back to plaintext storage.
 * Format: key_chunk_0, key_chunk_1, ... with key_chunks holding the count.
 */
const supabaseStorage = {
  getItem: async (key: string) => {
    try {
      // Try single-key read first (small values / legacy)
      const single = await SecureStore.getItemAsync(key);
      if (single) return single;

      // Try chunked read
      const countStr = await SecureStore.getItemAsync(`${key}_chunks`);
      if (!countStr) {
        // Last resort: check legacy AsyncStorage fallback from previous version
        const legacy = await AsyncStorage.getItem(key);
        if (legacy) {
          // Migrate to SecureStore chunks, then clean up
          await supabaseStorage.setItem(key, legacy);
          await AsyncStorage.removeItem(key).catch(() => {});
          return legacy;
        }
        return null;
      }

      const count = parseInt(countStr, 10);
      const parts: string[] = [];
      for (let i = 0; i < count; i++) {
        const chunk = await SecureStore.getItemAsync(`${key}_chunk_${i}`);
        if (chunk === null) return null; // Corrupted — treat as missing
        parts.push(chunk);
      }
      return parts.join('');
    } catch (e) {
      logger.error('SecureStore getItem failed:', key);
      return null;
    }
  },

  setItem: async (key: string, value: string) => {
    try {
      // Clean up any previous data (single or chunked)
      await supabaseStorage.removeItem(key);

      if (value.length <= CHUNK_SIZE) {
        // Small enough for a single key
        await SecureStore.setItemAsync(key, value);
      } else {
        // Split into chunks
        const chunks = Math.ceil(value.length / CHUNK_SIZE);
        for (let i = 0; i < chunks; i++) {
          const chunk = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          await SecureStore.setItemAsync(`${key}_chunk_${i}`, chunk);
        }
        await SecureStore.setItemAsync(`${key}_chunks`, String(chunks));
      }
    } catch (error) {
      logger.error(`SecureStore setItem failed for "${key}" (${value.length} bytes):`, error);
    }
  },

  removeItem: async (key: string) => {
    try {
      // Remove single key
      await SecureStore.deleteItemAsync(key);
      // Remove chunks if any
      const countStr = await SecureStore.getItemAsync(`${key}_chunks`);
      if (countStr) {
        const count = parseInt(countStr, 10);
        for (let i = 0; i < count; i++) {
          await SecureStore.deleteItemAsync(`${key}_chunk_${i}`);
        }
        await SecureStore.deleteItemAsync(`${key}_chunks`);
      }
      // Clean up any legacy AsyncStorage
      await AsyncStorage.removeItem(key).catch(() => {});
    } catch (e) {
      logger.error('SecureStore removeItem failed:', key);
    }
  },
};

// Create Supabase client
export const supabase: SupabaseClient = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder',
  {
    auth: {
      storage: supabaseStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

/**
 * Check if Supabase is properly configured
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Database table types for type safety
 */
export interface Database {
  public: {
    Tables: {
      readings: {
        Row: {
          id: string;
          user_id: string;
          timestamp: number;
          hexagram_number: number;
          hexagram_name: string;
          hexagram_chinese: string;
          lines: number[];
          changing_lines: number[];
          future_hexagram: number | null;
          method: 'coin' | 'yarrow' | 'manual';
          judgment: string;
          notes: string | null;
          question: string | null;
          ai_interpretation: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['readings']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['readings']['Insert']>;
      };
      user_preferences: {
        Row: {
          user_id: string;
          haptics_enabled: boolean;
          theme: 'light' | 'dark' | 'trueBlack' | 'auto';
          default_cast_method: 'coin' | 'yarrow';
          notification_daily_glance: boolean;
          notification_weekly_digest: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_preferences']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_preferences']['Insert']>;
      };
      learning_progress: {
        Row: {
          user_id: string;
          current_level: number;
          levels_data: string; // JSON
          flashcards_data: string; // JSON
          streak: number;
          total_sessions: number;
          total_cards_reviewed: number;
          last_practiced_date: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['learning_progress']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['learning_progress']['Insert']>;
      };
    };
  };
}
