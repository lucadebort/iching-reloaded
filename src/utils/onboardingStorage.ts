import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from './logger';

const ONBOARDING_KEY = '@iching:hasCompletedOnboarding';

export const onboardingStorage = {
  /**
   * Check if user has completed onboarding
   */
  async hasCompletedOnboarding(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      return value === 'true';
    } catch (error) {
      logger.error('Error reading onboarding status:', error);
      return false;
    }
  },

  /**
   * Mark onboarding as completed
   */
  async setOnboardingCompleted(): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch (error) {
      logger.error('Error saving onboarding status:', error);
    }
  },

  /**
   * Reset onboarding status (for testing/debugging)
   */
  async resetOnboarding(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ONBOARDING_KEY);
    } catch (error) {
      logger.error('Error resetting onboarding status:', error);
    }
  },
};
