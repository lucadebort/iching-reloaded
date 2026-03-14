/**
 * Storage System - Native SQLite + AsyncStorage
 * Persists readings, learning progress, and user preferences
 */

import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from '../utils/logger';

// AsyncStorage keys
const KEYS = {
  LEARNING_PROGRESS: '@iching:learning_progress',
  GATE_PROGRESS: '@iching:gate_progress',
  USER_PREFERENCES: '@iching:preferences',
  ONBOARDING_COMPLETE: '@iching:onboarding_complete',
  SYNC_LAST_SYNCED: '@iching:sync_last_synced',
};

// Initialize SQLite database
let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('iching.db');

    // Create readings table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS readings (
        id TEXT PRIMARY KEY,
        timestamp INTEGER NOT NULL,
        hexagram_number INTEGER NOT NULL,
        hexagram_name TEXT NOT NULL,
        hexagram_chinese TEXT NOT NULL,
        lines TEXT NOT NULL,
        changing_lines TEXT NOT NULL,
        future_hexagram INTEGER,
        method TEXT NOT NULL,
        judgment TEXT NOT NULL,
        notes TEXT
      );
    `);

    // Create index for faster queries
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON readings(timestamp DESC);
    `);

    // Migration: Add question and ai_interpretation columns if they don't exist
    try {
      await db.execAsync(`ALTER TABLE readings ADD COLUMN question TEXT;`);
      logger.info('Added question column');
    } catch {
      // Column already exists, ignore
    }

    try {
      await db.execAsync(`ALTER TABLE readings ADD COLUMN ai_interpretation TEXT;`);
      logger.info('Added ai_interpretation column');
    } catch {
      // Column already exists, ignore
    }

    // Migration: Add updated_at for cloud sync conflict resolution
    try {
      await db.execAsync(`ALTER TABLE readings ADD COLUMN updated_at INTEGER;`);
      await db.execAsync(`UPDATE readings SET updated_at = timestamp WHERE updated_at IS NULL;`);
      logger.info('Added updated_at column');
    } catch {
      // Column already exists, ignore
    }

    logger.success('Database initialized');
  } catch (error) {
    logger.fail('Database initialization error:', error);
    throw error;
  }
};

// =============================
// Types
// =============================

export interface Reading {
  id: string;
  timestamp: number;
  hexagramNumber: number;
  hexagramName: string;
  hexagramChinese: string;
  lines: number[];
  changingLines: number[];
  futureHexagram: number | null;
  method: 'coin' | 'yarrow' | 'manual';
  judgment: string;
  notes?: string;
  question?: string;
  aiInterpretation?: string;
  updatedAt?: number;
}

export interface LearningProgress {
  currentLevel: 1 | 2 | 3 | 4 | 5;
  levels: {
    1: { completed: boolean; accuracy: number; cardsReviewed: number };
    2: { completed: boolean; accuracy: number; cardsReviewed: number };
    3: { completed: boolean; accuracy: number; cardsReviewed: number };
    4: { completed: boolean; accuracy: number; cardsReviewed: number };
    5: { completed: boolean; accuracy: number; cardsReviewed: number };
  };
  flashcards: FlashCard[];
  streak: number;
  totalSessions: number;
  totalCardsReviewed: number;
  lastPracticedDate: number | null;
}

export interface FlashCard {
  id: string;
  type: 'trigram' | 'hexagram';
  difficulty: number;
  repetitions: number;
  interval: number;
  lastReviewed: number | null;
  easeFactor: number;
  trigramName?: string;
  hexagramNumber?: number;
}

export interface UserPreferences {
  hapticsEnabled: boolean;
  theme: 'light' | 'dark' | 'trueBlack' | 'auto';
  defaultCastMethod: 'coin' | 'yarrow';
}

// =============================
// Gate Progress Types
// =============================

export type GateId = 1 | 2 | 3 | 4 | 5;
export type MasteryStars = 0 | 1 | 2 | 3;
export type SageTitle = 'seeker' | 'student' | 'practitioner' | 'adept' | 'sage';

export interface ActivityProgress {
  completed: boolean;
  stars: MasteryStars;
  bestScore: number;
  attempts: number;
  lastAttempted: number | null;
}

export interface GateState {
  unlocked: boolean;
  activities: Record<string, ActivityProgress>;
}

export interface GateProgress {
  gates: Record<GateId, GateState>;
  sageTitle: SageTitle;
  dailyHexagramDay: number;
  studiedHexagrams: number[];
}

// =============================
// Readings (SQLite)
// =============================

export const saveReading = async (reading: Reading): Promise<void> => {
  if (!db) throw new Error('Database not initialized');

  try {
    const now = Date.now();
    await db.runAsync(
      `INSERT INTO readings (
        id, timestamp, hexagram_number, hexagram_name, hexagram_chinese,
        lines, changing_lines, future_hexagram, method, judgment, notes,
        question, ai_interpretation, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reading.id,
        reading.timestamp,
        reading.hexagramNumber,
        reading.hexagramName,
        reading.hexagramChinese,
        JSON.stringify(reading.lines),
        JSON.stringify(reading.changingLines),
        reading.futureHexagram,
        reading.method,
        reading.judgment,
        reading.notes || null,
        reading.question || null,
        reading.aiInterpretation || null,
        reading.updatedAt || now,
      ]
    );
  } catch (error) {
    logger.error('Error saving reading:', error);
    throw error;
  }
};

const mapRowToReading = (row: any): Reading => ({
  id: row.id,
  timestamp: row.timestamp,
  hexagramNumber: row.hexagram_number,
  hexagramName: row.hexagram_name,
  hexagramChinese: row.hexagram_chinese,
  lines: JSON.parse(row.lines || '[]'),
  changingLines: JSON.parse(row.changing_lines || '[]'),
  futureHexagram: row.future_hexagram,
  method: row.method as 'coin' | 'yarrow' | 'manual',
  judgment: row.judgment,
  notes: row.notes,
  question: row.question,
  aiInterpretation: row.ai_interpretation,
  updatedAt: row.updated_at,
});

export const getReadings = async (limit: number = 100): Promise<Reading[]> => {
  if (!db) throw new Error('Database not initialized');

  try {
    const rows = await db.getAllAsync<any>(
      'SELECT * FROM readings ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );

    return rows.map(mapRowToReading);
  } catch (error) {
    logger.error('Error getting readings:', error);
    return [];
  }
};

export const deleteReading = async (id: string): Promise<void> => {
  if (!db) throw new Error('Database not initialized');

  try {
    await db.runAsync('DELETE FROM readings WHERE id = ?', [id]);
  } catch (error) {
    logger.error('Error deleting reading:', error);
    throw error;
  }
};

export const getReadingById = async (id: string): Promise<Reading | null> => {
  if (!db) throw new Error('Database not initialized');

  try {
    const row = await db.getFirstAsync<any>(
      'SELECT * FROM readings WHERE id = ?',
      [id]
    );

    if (!row) return null;

    return mapRowToReading(row);
  } catch (error) {
    logger.error('Error getting reading by ID:', error);
    return null;
  }
};

export const updateReadingNotes = async (id: string, notes: string): Promise<void> => {
  if (!db) throw new Error('Database not initialized');

  try {
    await db.runAsync(
      'UPDATE readings SET notes = ?, updated_at = ? WHERE id = ?',
      [notes, Date.now(), id]
    );
  } catch (error) {
    logger.error('Error updating reading notes:', error);
    throw error;
  }
};

export const updateReadingInterpretation = async (id: string, interpretation: string): Promise<void> => {
  if (!db) throw new Error('Database not initialized');

  try {
    await db.runAsync(
      'UPDATE readings SET ai_interpretation = ?, updated_at = ? WHERE id = ?',
      [interpretation, Date.now(), id]
    );
  } catch (error) {
    logger.error('Error updating reading interpretation:', error);
    throw error;
  }
};

// =============================
// Sync Helpers
// =============================

/** Expose the database instance for SyncService */
export const getDatabase = () => db;

export const getLastSyncedAt = async (): Promise<number | null> => {
  try {
    const value = await AsyncStorage.getItem(KEYS.SYNC_LAST_SYNCED);
    return value ? parseInt(value, 10) : null;
  } catch {
    return null;
  }
};

export const setLastSyncedAt = async (timestamp: number): Promise<void> => {
  await AsyncStorage.setItem(KEYS.SYNC_LAST_SYNCED, String(timestamp));
};

// =============================
// Learning Progress (AsyncStorage)
// =============================

const DEFAULT_LEARNING_PROGRESS: LearningProgress = {
  currentLevel: 1,
  levels: {
    1: { completed: false, accuracy: 0, cardsReviewed: 0 },
    2: { completed: false, accuracy: 0, cardsReviewed: 0 },
    3: { completed: false, accuracy: 0, cardsReviewed: 0 },
    4: { completed: false, accuracy: 0, cardsReviewed: 0 },
    5: { completed: false, accuracy: 0, cardsReviewed: 0 },
  },
  flashcards: [],
  streak: 0,
  totalSessions: 0,
  totalCardsReviewed: 0,
  lastPracticedDate: null,
};

export const getLearningProgress = async (): Promise<LearningProgress> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.LEARNING_PROGRESS);
    return data ? JSON.parse(data) : DEFAULT_LEARNING_PROGRESS;
  } catch (error) {
    logger.error('Error getting learning progress:', error);
    return DEFAULT_LEARNING_PROGRESS;
  }
};

export const saveLearningProgress = async (progress: LearningProgress): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.LEARNING_PROGRESS, JSON.stringify(progress));
  } catch (error) {
    logger.error('Error saving learning progress:', error);
    throw error;
  }
};

// =============================
// Gate Progress (AsyncStorage)
// =============================

const DEFAULT_ACTIVITY: ActivityProgress = {
  completed: false,
  stars: 0,
  bestScore: 0,
  attempts: 0,
  lastAttempted: null,
};

const DEFAULT_GATE_PROGRESS: GateProgress = {
  gates: {
    1: {
      unlocked: true,
      activities: {
        'two-forces': { ...DEFAULT_ACTIVITY },
        'balance': { ...DEFAULT_ACTIVITY },
        'the-lines': { ...DEFAULT_ACTIVITY },
      },
    },
    2: {
      unlocked: true,
      activities: {
        'study-trigrams': { ...DEFAULT_ACTIVITY },
        'draw-trigram': { ...DEFAULT_ACTIVITY },
        'trigram-match': { ...DEFAULT_ACTIVITY },
        'trigram-flashcards': { ...DEFAULT_ACTIVITY },
        'combinator': { ...DEFAULT_ACTIVITY },
      },
    },
    3: {
      unlocked: true,
      activities: {
        'daily-hexagram': { ...DEFAULT_ACTIVITY },
        'name-hexagram': { ...DEFAULT_ACTIVITY },
        'hexagram-anatomy': { ...DEFAULT_ACTIVITY },
      },
    },
    4: {
      unlocked: true,
      activities: {
        'transformation-game': { ...DEFAULT_ACTIVITY },
        'line-positions': { ...DEFAULT_ACTIVITY },
        'reading-simulator': { ...DEFAULT_ACTIVITY },
      },
    },
    5: {
      unlocked: true, // Always accessible (cultural content)
      activities: {
        'timeline': { ...DEFAULT_ACTIVITY },
        'sages': { ...DEFAULT_ACTIVITY },
      },
    },
  },
  sageTitle: 'seeker',
  dailyHexagramDay: 0,
  studiedHexagrams: [],
};

export const getGateProgress = async (): Promise<GateProgress> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.GATE_PROGRESS);
    if (!data) return DEFAULT_GATE_PROGRESS;
    return { ...DEFAULT_GATE_PROGRESS, ...JSON.parse(data) };
  } catch (error) {
    logger.error('Error getting gate progress:', error);
    return DEFAULT_GATE_PROGRESS;
  }
};

export const saveGateProgress = async (progress: GateProgress): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.GATE_PROGRESS, JSON.stringify(progress));
  } catch (error) {
    logger.error('Error saving gate progress:', error);
    throw error;
  }
};

// =============================
// User Preferences (AsyncStorage)
// =============================

const DEFAULT_PREFERENCES: UserPreferences = {
  hapticsEnabled: true,
  theme: 'auto',
  defaultCastMethod: 'coin',
};

export const getUserPreferences = async (): Promise<UserPreferences> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER_PREFERENCES);
    return data ? JSON.parse(data) : DEFAULT_PREFERENCES;
  } catch (error) {
    logger.error('Error getting preferences:', error);
    return DEFAULT_PREFERENCES;
  }
};

export const saveUserPreferences = async (preferences: UserPreferences): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.USER_PREFERENCES, JSON.stringify(preferences));
  } catch (error) {
    logger.error('Error saving preferences:', error);
    throw error;
  }
};

// =============================
// Clear All Data (Account Deletion)
// =============================

const ALL_ASYNC_STORAGE_KEYS = [
  KEYS.LEARNING_PROGRESS,
  KEYS.GATE_PROGRESS,
  KEYS.USER_PREFERENCES,
  KEYS.ONBOARDING_COMPLETE,
  KEYS.SYNC_LAST_SYNCED,
  '@iching:user_avatar',
  '@iching:oracle_usage',
  '@iching:hasCompletedOnboarding',
  '@iching:widget_data',
  '@iching:notification_settings',
  '@iching:history_view_mode',
  '@iching:tutorial_seen_v2_balance',
  '@iching:tutorial_seen_v2_trigram_match',
  '@iching:tutorial_seen_v2_name_hexagram',
  '@iching:tutorial_seen_v2_transformation',
  '@iching:tutorial_seen_v2_the_lines',
  '@iching:tutorial_seen_v2_reading_simulator',
  '@iching:tutorial_seen_v2_hexagram_anatomy',
];

export const clearAllData = async (): Promise<void> => {
  try {
    // Clear all readings from SQLite
    if (db) {
      await db.runAsync('DELETE FROM readings');
      logger.info('All readings deleted');
    }

    // Clear all AsyncStorage keys
    await AsyncStorage.multiRemove(ALL_ASYNC_STORAGE_KEYS);
    logger.info('All AsyncStorage data cleared');

    logger.success('All user data cleared');
  } catch (error) {
    logger.error('Error clearing all data:', error);
    throw error;
  }
};
