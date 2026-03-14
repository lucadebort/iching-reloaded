/**
 * Tutorial Storage — tracks "seen / not seen" state per game.
 * Keys are prefixed with @iching:tutorial_seen_ and stored in AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type TutorialGameId =
  | 'balance'
  | 'trigram_match'
  | 'name_hexagram'
  | 'transformation'
  | 'the_lines'
  | 'reading_simulator'
  | 'hexagram_anatomy';

const key = (gameId: TutorialGameId) => `@iching:tutorial_seen_v2_${gameId}`;

export const tutorialStorage = {
  async hasSeen(gameId: TutorialGameId): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(key(gameId));
      return val === 'true';
    } catch {
      return false;
    }
  },

  async markSeen(gameId: TutorialGameId): Promise<void> {
    try {
      await AsyncStorage.setItem(key(gameId), 'true');
    } catch {
      // Non-fatal — tutorial will re-show on next open, which is acceptable.
    }
  },
};
