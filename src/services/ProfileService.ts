/**
 * ProfileService — Supabase profile management for the social feature
 * Handles username, profile data, and last hexagram updates
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { logger } from '../utils/logger';
import i18n from '../i18n';

/** Escape ILIKE special characters to prevent wildcard injection */
function escapeIlike(str: string): string {
  return str.replace(/[%_\\]/g, '\\$&');
}

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  last_hexagram_number: number | null;
  last_hexagram_name: string | null;
  last_hexagram_chinese: string | null;
  last_hexagram_symbol: string | null;
  last_reading_at: string | null;
}

export const ProfileService = {
  /**
   * Get the current user's profile
   */
  async getMyProfile(userId: string): Promise<Profile | null> {
    if (!isSupabaseConfigured()) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      logger.error('Failed to fetch profile:', error.message);
      return null;
    }

    return data;
  },

  /**
   * Check if a username is available (case-insensitive)
   */
  async checkUsernameAvailability(username: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', escapeIlike(username))
      .maybeSingle();

    if (error) {
      logger.error('Username check failed:', error.message);
      return false;
    }

    return data === null; // Available if no match found
  },

  /**
   * Set or update username (upsert profile)
   */
  async upsertProfile(
    userId: string,
    username: string,
    displayName?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, error: i18n.t('errors.cloudRequired') };
    }

    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: userId,
          username,
          display_name: displayName || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (error) {
      // Handle unique constraint violation on username
      if (error.code === '23505') {
        return { success: false, error: i18n.t('errors.nameTaken') };
      }
      logger.error('Profile upsert failed:', error.message);
      return { success: false, error: i18n.t('errors.failedToSaveProfile') };
    }

    return { success: true };
  },

  /**
   * Search profiles by username (prefix or substring match)
   */
  async searchByUsername(
    query: string,
    limit: number = 10
  ): Promise<Profile[]> {
    if (!isSupabaseConfigured() || !query.trim()) return [];

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', `%${escapeIlike(query)}%`)
      .not('username', 'is', null)
      .limit(limit);

    if (error) {
      logger.error('Username search failed:', error.message);
      return [];
    }

    return data || [];
  },

  /**
   * Upload avatar image to Supabase Storage and update profile
   * Returns the public URL or null on failure
   */
  async uploadAvatar(
    userId: string,
    localUri: string
  ): Promise<string | null> {
    if (!isSupabaseConfigured()) return null;

    try {
      const fileName = `${userId}.jpg`;

      // Read file as ArrayBuffer (works with file:// URIs in React Native)
      const response = await fetch(localUri);
      const arrayBuffer = await response.arrayBuffer();

      // Upload (upsert) to avatars bucket
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, arrayBuffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (uploadError) {
        logger.error('Avatar storage upload failed:', uploadError.message);
        return null;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const publicUrl = urlData.publicUrl + `?t=${Date.now()}`;

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (updateError) {
        logger.error('Avatar profile update failed:', updateError.message);
        return null;
      }

      return publicUrl;
    } catch (error) {
      logger.error('Avatar upload error:', error);
      return null;
    }
  },

  /**
   * Remove avatar from storage and clear profile URL
   */
  async removeAvatar(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    try {
      const fileName = `${userId}.jpg`;
      await supabase.storage.from('avatars').remove([fileName]);

      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        logger.error('Avatar URL clear failed:', error.message);
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Avatar remove error:', error);
      return false;
    }
  },

  /**
   * Update last hexagram snapshot on profile (non-blocking)
   * Called after each reading save
   */
  async updateLastHexagram(
    hexagramNumber: number,
    hexagramName: string,
    hexagramChinese: string,
    hexagramSymbol: string
  ): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { error } = await supabase.rpc('update_last_hexagram', {
      p_number: hexagramNumber,
      p_name: hexagramName,
      p_chinese: hexagramChinese,
      p_symbol: hexagramSymbol,
    });

    if (error) {
      logger.error('Failed to update last hexagram:', error.message);
    }
  },
};
