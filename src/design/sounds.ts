/**
 * Sacred Sound System
 * Audio feedback for trigram line drawing
 */

import { Audio } from 'expo-av';
import { logger } from '../utils/logger';

/**
 * Sound file paths
 * TODO: Add actual sound files to assets/sounds/
 * - yang-bell.mp3: Deep singing bowl or Om tone (440Hz, ~800ms)
 * - yin-breath.mp3: Two soft wooden blocks or breathy exhale (400ms each, 80ms gap)
 */
const SOUNDS = {
  yangBell: null, // require('../../assets/sounds/yang-bell.mp3'),
  yinBreath: null, // require('../../assets/sounds/yin-breath.mp3'),
};

/**
 * Pre-loaded sound objects for instant playback
 */
let yangSound: Audio.Sound | null = null;
let yinSound: Audio.Sound | null = null;
let soundsEnabled = true;

/**
 * Initialize the sound system
 * Load and prepare sounds for low-latency playback
 */
export const initializeSounds = async () => {
  // Skip initialization if sound files not yet added
  if (!SOUNDS.yangBell || !SOUNDS.yinBreath) {
    logger.debug('Sound files not yet added, skipping audio initialization');
    return;
  }

  try {
    // Configure audio mode for optimal playback
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    // Load Yang sound (deep bell/Om tone)
    const { sound: yang } = await Audio.Sound.createAsync(
      SOUNDS.yangBell,
      { shouldPlay: false, volume: 0.7 }
    );
    yangSound = yang;

    // Load Yin sound (wooden clicks/breath)
    const { sound: yin } = await Audio.Sound.createAsync(
      SOUNDS.yinBreath,
      { shouldPlay: false, volume: 0.7 }
    );
    yinSound = yin;

    logger.debug('Sacred sounds initialized');
  } catch (error) {
    logger.error('Failed to initialize sounds:', error);
  }
};

/**
 * Clean up sound resources
 */
export const cleanupSounds = async () => {
  try {
    if (yangSound) {
      await yangSound.unloadAsync();
      yangSound = null;
    }
    if (yinSound) {
      await yinSound.unloadAsync();
      yinSound = null;
    }
    logger.debug('Sacred sounds cleaned up');
  } catch (error) {
    logger.error('Failed to cleanup sounds:', error);
  }
};

/**
 * Sacred sound vocabulary
 */
export const sounds = {
  /**
   * Yang line (unbroken) - Deep bell or Om tone
   * Represents creative, masculine, solar energy
   */
  yangLine: async () => {
    if (!soundsEnabled || !yangSound) return;

    try {
      await yangSound.setPositionAsync(0);
      await yangSound.playAsync();
    } catch (error) {
      logger.error('Failed to play Yang sound:', error);
    }
  },

  /**
   * Yin line (broken) - Wooden clicks or gentle breath
   * Represents receptive, feminine, lunar energy
   */
  yinLine: async () => {
    if (!soundsEnabled || !yinSound) return;

    try {
      await yinSound.setPositionAsync(0);
      await yinSound.playAsync();
    } catch (error) {
      logger.error('Failed to play Yin sound:', error);
    }
  },
};

/**
 * Enable/disable sounds based on user preference
 */
export const setSoundsEnabled = (enabled: boolean) => {
  soundsEnabled = enabled;
  logger.debug('Sounds setting changed to:', enabled);
};

export const areSoundsEnabled = () => soundsEnabled;
