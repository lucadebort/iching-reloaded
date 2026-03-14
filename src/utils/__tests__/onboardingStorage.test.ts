/**
 * Onboarding Storage Tests
 * Verifies the correct AsyncStorage key is used for onboarding status.
 * Audit fix #6: Two implementations existed with different keys.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { onboardingStorage } from '../onboardingStorage';

beforeEach(() => {
  AsyncStorage.clear();
});

describe('onboardingStorage', () => {
  const EXPECTED_KEY = '@iching:hasCompletedOnboarding';

  it('uses the correct AsyncStorage key', async () => {
    await onboardingStorage.setOnboardingCompleted();
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(EXPECTED_KEY, 'true');
  });

  it('reads from the correct AsyncStorage key', async () => {
    await onboardingStorage.hasCompletedOnboarding();
    expect(AsyncStorage.getItem).toHaveBeenCalledWith(EXPECTED_KEY);
  });

  it('returns false when onboarding not completed', async () => {
    const result = await onboardingStorage.hasCompletedOnboarding();
    expect(result).toBe(false);
  });

  it('returns true after marking onboarding completed', async () => {
    await onboardingStorage.setOnboardingCompleted();
    const result = await onboardingStorage.hasCompletedOnboarding();
    expect(result).toBe(true);
  });

  it('resets onboarding status', async () => {
    await onboardingStorage.setOnboardingCompleted();
    await onboardingStorage.resetOnboarding();
    const result = await onboardingStorage.hasCompletedOnboarding();
    expect(result).toBe(false);
  });

  it('does NOT use the wrong key from storage.ts', async () => {
    // The dead code in storage.ts uses '@iching:onboarding_complete' — a different key.
    // This test ensures the app-used implementation uses the correct key.
    await onboardingStorage.setOnboardingCompleted();
    expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(
      '@iching:onboarding_complete',
      expect.anything()
    );
  });
});
