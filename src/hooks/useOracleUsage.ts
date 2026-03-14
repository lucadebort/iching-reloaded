/**
 * useOracleUsage Hook
 * Tracks daily Oracle usage for free tier limits
 * Premium users bypass the limit entirely
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePurchases } from '../contexts/PurchaseContext';
import { logger } from '../utils/logger';

const STORAGE_KEY = '@iching:oracle_usage';
const DAILY_FREE_LIMIT = 10; // TODO: revert to 2 before production launch

interface UsageData {
  count: number;
  date: string; // ISO date string (YYYY-MM-DD)
}

interface OracleUsageResult {
  /** Whether the user can request an Oracle interpretation */
  canUseOracle: boolean;
  /** Number of interpretations used today */
  usageCount: number;
  /** Maximum daily limit for free users */
  dailyLimit: number;
  /** Remaining uses for today (null for premium users) */
  remainingUses: number | null;
  /** Whether the user is premium */
  isPremium: boolean;
  /** Increment usage count after successful interpretation */
  incrementUsage: () => Promise<void>;
  /** Loading state */
  isLoading: boolean;
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

export function useOracleUsage(): OracleUsageResult {
  const { isPremium } = usePurchases();
  const [usageCount, setUsageCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Load usage data on mount
  useEffect(() => {
    loadUsage();
  }, []);

  const loadUsage = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: UsageData = JSON.parse(stored);
        const today = getTodayDateString();

        if (data.date === today) {
          // Same day, use stored count
          setUsageCount(data.count);
        } else {
          // New day, reset count
          setUsageCount(0);
          await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ count: 0, date: today })
          );
        }
      } else {
        // No stored data, initialize
        setUsageCount(0);
      }
    } catch (error) {
      logger.error('Error loading Oracle usage:', error);
      setUsageCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  const incrementUsage = useCallback(async () => {
    // Premium users don't need tracking
    if (isPremium) return;

    const newCount = usageCount + 1;
    const today = getTodayDateString();

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ count: newCount, date: today })
      );
      setUsageCount(newCount);
      logger.info(`Oracle usage: ${newCount}/${DAILY_FREE_LIMIT}`);
    } catch (error) {
      logger.error('Error saving Oracle usage:', error);
    }
  }, [usageCount, isPremium]);

  // Premium users always have access
  const canUseOracle = isPremium || usageCount < DAILY_FREE_LIMIT;
  const remainingUses = isPremium ? null : DAILY_FREE_LIMIT - usageCount;

  return {
    canUseOracle,
    usageCount,
    dailyLimit: DAILY_FREE_LIMIT,
    remainingUses,
    isPremium,
    incrementUsage,
    isLoading,
  };
}
