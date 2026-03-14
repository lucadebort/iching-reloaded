/**
 * Haptic Feedback System
 * Native haptic patterns for key interactions
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { logger } from '../utils/logger';

/**
 * Haptic Vocabulary
 * Maps interaction types to appropriate haptic feedback
 */
export const haptics = {
  /**
   * Tab switch, button tap, card select
   */
  selection: () => {
    if (!hapticsEnabled) {
      logger.debug('Haptics disabled, skipping selection feedback');
      return;
    }
    logger.debug('Triggering selection haptic');
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Haptics.selectionAsync();
    }
  },

  /**
   * Coin flip, card flip
   */
  medium: () => {
    if (!hapticsEnabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Cast complete, level unlock
   */
  heavy: () => {
    if (!hapticsEnabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },

  /**
   * Correct answer, hexagram saved
   */
  success: () => {
    if (!hapticsEnabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Incomplete session, missing data
   */
  warning: () => {
    if (!hapticsEnabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },

  /**
   * Error, failed action
   */
  error: () => {
    if (!hapticsEnabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },

  /**
   * Ritual-like pattern for special moments (level complete, wisdom unlock)
   */
  ritual: async () => {
    if (!hapticsEnabled) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },

  /**
   * SACRED LINE DRAWING
   * Yang line (unbroken) - Firm, continuous, masculine energy
   */
  yangLine: async () => {
    if (!hapticsEnabled) return;
    // Firm continuous vibration - one solid impact
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },

  /**
   * Yin line (broken) - Pulsed, receptive, feminine energy
   */
  yinLine: async () => {
    if (!hapticsEnabled) return;
    // Pulse pattern: vibrate-pause-vibrate (broken energy)
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await new Promise(resolve => setTimeout(resolve, 80));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Trigram completion - Three-part sacred pattern
   */
  trigramComplete: async () => {
    if (!hapticsEnabled) return;
    // Three ascending pulses for the three lines
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },
};

/**
 * Enable/disable haptics based on user preference
 * (Can be controlled via settings in future)
 */
let hapticsEnabled = true;

export const setHapticsEnabled = (enabled: boolean) => {
  hapticsEnabled = enabled;
  logger.debug('Haptics setting changed to:', enabled);
};

export const areHapticsEnabled = () => hapticsEnabled;

/**
 * Wrapper that respects user preference
 */
export const triggerHaptic = (hapticFn: () => void | Promise<void>) => {
  if (hapticsEnabled) {
    hapticFn();
  }
};
