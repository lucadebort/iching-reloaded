/**
 * SyncService - Cloud Sync with Conflict Resolution
 * Bidirectional sync between local SQLite and Supabase
 * Uses last-write-wins strategy based on updated_at timestamps
 */

import { AppState, AppStateStatus } from 'react-native';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDatabase, getLastSyncedAt, setLastSyncedAt } from '../lib/storage';
import { logger } from '../utils/logger';

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

interface SyncResult {
  pulled: number;
  pushed: number;
  updated: number;
}

const MIN_SYNC_INTERVAL = 60_000; // 1 minute debounce for foreground sync

let appStateSubscription: { remove: () => void } | null = null;
let currentUserId: string | null = null;
let isSyncing = false;
let lastSyncTime = 0;

type StatusCallback = (status: SyncStatus, error?: string) => void;
const statusCallbacks = new Set<StatusCallback>();

const notifyStatus = (status: SyncStatus, error?: string) => {
  for (const cb of statusCallbacks) cb(status, error);
};

export const SyncService = {
  /**
   * Register a callback to receive sync status updates.
   * Returns a cleanup function to unsubscribe.
   */
  onStatusChange(callback: StatusCallback): () => void {
    statusCallbacks.add(callback);
    return () => statusCallbacks.delete(callback);
  },

  /**
   * Start listening for app foreground events to trigger sync
   */
  startForegroundSync(userId: string) {
    SyncService.stopForegroundSync();
    currentUserId = userId;

    appStateSubscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active' && currentUserId && isSupabaseConfigured()) {
        // Debounce: skip if we synced recently
        if (Date.now() - lastSyncTime < MIN_SYNC_INTERVAL) return;
        SyncService.syncReadings(currentUserId).catch(err => {
          logger.error('Foreground sync failed:', err);
        });
      }
    });
  },

  /**
   * Stop listening for foreground events
   */
  stopForegroundSync() {
    if (appStateSubscription) {
      appStateSubscription.remove();
      appStateSubscription = null;
    }
    currentUserId = null;
  },

  /**
   * Sync readings between local SQLite and Supabase
   * Strategy: last-write-wins based on updated_at
   */
  async syncReadings(userId: string): Promise<SyncResult> {
    if (!userId || !isSupabaseConfigured()) {
      return { pulled: 0, pushed: 0, updated: 0 };
    }

    // Concurrency guard — only one sync at a time
    if (isSyncing) {
      return { pulled: 0, pushed: 0, updated: 0 };
    }
    isSyncing = true;
    notifyStatus('syncing');

    try {
      const db = getDatabase();
      if (!db) throw new Error('Database not initialized');

      // 1. Get all local readings
      const localRows = await db.getAllAsync<any>('SELECT * FROM readings');

      // 2. Get all remote readings for this user
      const { data: remoteReadings, error } = await supabase
        .from('readings')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;

      const localMap = new Map(localRows.map(r => [r.id, r]));
      const remoteMap = new Map((remoteReadings || []).map((r: any) => [r.id, r]));

      let pulled = 0;
      let pushed = 0;
      let updated = 0;

      // 3. Process remote readings (pull new + resolve conflicts)
      for (const remote of (remoteReadings || [])) {
        const local = localMap.get(remote.id);

        if (!local) {
          // New remote reading — pull to local
          await db.runAsync(
            `INSERT INTO readings (
              id, timestamp, hexagram_number, hexagram_name, hexagram_chinese,
              lines, changing_lines, future_hexagram, method, judgment,
              notes, question, ai_interpretation, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              remote.id,
              remote.timestamp,
              remote.hexagram_number,
              remote.hexagram_name,
              remote.hexagram_chinese,
              JSON.stringify(remote.lines || []),
              JSON.stringify(remote.changing_lines || []),
              remote.future_hexagram,
              remote.method,
              remote.judgment,
              remote.notes,
              remote.question,
              remote.ai_interpretation,
              remote.updated_at ? new Date(remote.updated_at).getTime() : remote.timestamp,
            ]
          );
          pulled++;
        } else {
          // Exists in both — resolve conflict (last-write-wins)
          const localUpdatedAt = local.updated_at || local.timestamp;
          const remoteUpdatedAt = remote.updated_at
            ? new Date(remote.updated_at).getTime()
            : remote.timestamp;

          if (remoteUpdatedAt > localUpdatedAt) {
            await db.runAsync(
              `UPDATE readings SET
                notes = ?, question = ?, ai_interpretation = ?, updated_at = ?
              WHERE id = ?`,
              [
                remote.notes,
                remote.question,
                remote.ai_interpretation,
                remoteUpdatedAt,
                remote.id,
              ]
            );
            updated++;
          }
        }
      }

      // 4. Push local-only readings to remote
      const toPush: any[] = [];
      const toUpdate: any[] = [];

      for (const [_, local] of localMap) {
        const remote = remoteMap.get(local.id);
        if (!remote) {
          // Local-only — push to remote (include updated_at)
          toPush.push({
            id: local.id,
            user_id: userId,
            timestamp: local.timestamp,
            hexagram_number: local.hexagram_number,
            hexagram_name: local.hexagram_name,
            hexagram_chinese: local.hexagram_chinese,
            lines: typeof local.lines === 'string' ? JSON.parse(local.lines) : local.lines,
            changing_lines: typeof local.changing_lines === 'string' ? JSON.parse(local.changing_lines) : local.changing_lines,
            future_hexagram: local.future_hexagram,
            method: local.method,
            judgment: local.judgment,
            notes: local.notes,
            question: local.question,
            ai_interpretation: local.ai_interpretation,
            updated_at: new Date(local.updated_at || local.timestamp).toISOString(),
          });
        } else {
          // Exists in both — push local if newer
          const localUpdatedAt = local.updated_at || local.timestamp;
          const remoteUpdatedAt = remote.updated_at
            ? new Date(remote.updated_at).getTime()
            : remote.timestamp;

          if (localUpdatedAt > remoteUpdatedAt) {
            toUpdate.push({
              id: local.id,
              user_id: userId,
              notes: local.notes,
              question: local.question,
              ai_interpretation: local.ai_interpretation,
              updated_at: new Date(localUpdatedAt).toISOString(),
            });
          }
        }
      }

      // Batch push new readings
      if (toPush.length > 0) {
        const { error: pushError } = await supabase
          .from('readings')
          .upsert(toPush);
        if (pushError) throw pushError;
        pushed = toPush.length;
      }

      // Batch update changed readings
      for (const item of toUpdate) {
        const { error: updateError } = await supabase
          .from('readings')
          .update({
            notes: item.notes,
            question: item.question,
            ai_interpretation: item.ai_interpretation,
            updated_at: item.updated_at,
          })
          .eq('id', item.id)
          .eq('user_id', userId);
        if (updateError) logger.error('Failed to update remote reading:', updateError);
        else updated++;
      }

      lastSyncTime = Date.now();
      await setLastSyncedAt(lastSyncTime);
      const result = { pulled, pushed, updated };

      if (pulled > 0 || pushed > 0 || updated > 0) {
        logger.success(`Sync complete: ${pulled} pulled, ${pushed} pushed, ${updated} updated`);
      }

      notifyStatus('success');
      return result;
    } catch (error) {
      logger.error('Sync failed:', error);
      const message = error instanceof Error ? error.message : 'Sync failed';
      notifyStatus('error', message);
      throw error;
    } finally {
      isSyncing = false;
    }
  },

  /**
   * Delete a reading from Supabase (called when user deletes locally)
   */
  async deleteRemoteReading(readingId: string, userId: string): Promise<void> {
    if (!userId || !isSupabaseConfigured()) return;

    try {
      const { error } = await supabase
        .from('readings')
        .delete()
        .eq('id', readingId)
        .eq('user_id', userId);
      if (error) throw error;
    } catch (error) {
      logger.error('Failed to delete remote reading:', error);
    }
  },
};
