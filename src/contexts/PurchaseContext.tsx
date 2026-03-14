/**
 * PurchaseContext - In-App Purchase state management with RevenueCat
 * Handles subscriptions, premium status, and purchase flow
 */

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import Purchases, { 
  PurchasesPackage, 
  CustomerInfo,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import { logger } from '../utils/logger';
import i18n from '../i18n';

// RevenueCat API keys — set via EAS Secrets with EXPO_PUBLIC_ prefix
const REVENUECAT_API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS ?? '';
const REVENUECAT_API_KEY_ANDROID = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID ?? '';

// Premium entitlement identifier (configured in RevenueCat dashboard)
const PREMIUM_ENTITLEMENT_ID = 'premium';

export interface PurchaseContextValue {
  isPremium: boolean;
  isLoading: boolean;
  packages: PurchasesPackage[];
  customerInfo: CustomerInfo | null;
  purchasePremium: (pkg: PurchasesPackage) => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  error: string | null;
}

const PurchaseContext = createContext<PurchaseContextValue | undefined>(undefined);

export const usePurchases = () => {
  const context = useContext(PurchaseContext);
  if (!context) {
    throw new Error('usePurchases must be used within PurchaseProvider');
  }
  return context;
};

export const PurchaseProvider = ({ children }: { children: ReactNode }) => {
  const [isPremium, setIsPremium] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);

  // Initialize RevenueCat on mount
  useEffect(() => {
    const initPurchases = async () => {
      try {
        // Skip initialization if API keys are not set
        const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
        
        if (!apiKey || apiKey.includes('your_') || apiKey.includes('_here')) {
          logger.info('RevenueCat API key not configured - running in demo mode');
          setIsLoading(false);
          return;
        }

        Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
        await Purchases.configure({ apiKey });
        setIsConfigured(true);

        // Get initial customer info
        const info = await Purchases.getCustomerInfo();
        updatePremiumStatus(info);
        setCustomerInfo(info);

        // Load available packages
        await loadPackages();

        logger.success('RevenueCat initialized');
      } catch (err) {
        logger.error('Failed to initialize RevenueCat:', err);
        setError(i18n.t('errors.purchaseInitFailed'));
      } finally {
        setIsLoading(false);
      }
    };

    initPurchases();

    // Listen for customer info updates
    const customerInfoListener = (info: CustomerInfo) => {
      updatePremiumStatus(info);
      setCustomerInfo(info);
    };

    Purchases.addCustomerInfoUpdateListener(customerInfoListener);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(customerInfoListener);
    };
  }, []);

  const updatePremiumStatus = (info: CustomerInfo) => {
    const premium = typeof info.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
    setIsPremium(premium);
    logger.info('Premium status:', premium ? 'active' : 'inactive');
  };

  const loadPackages = async () => {
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current && offerings.current.availablePackages.length > 0) {
        setPackages(offerings.current.availablePackages);
        logger.info('Loaded packages:', offerings.current.availablePackages.length);
      }
    } catch (err) {
      logger.error('Failed to load packages:', err);
    }
  };

  const purchasePremium = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    if (!isConfigured) {
      logger.info('Purchases not configured');
      setError(i18n.t('errors.purchasesNotAvailable'));
      return false;
    }

    setError(null);
    setIsLoading(true);

    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updatePremiumStatus(customerInfo);
      setCustomerInfo(customerInfo);
      
      if (customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID]) {
        logger.success('Purchase successful');
        return true;
      }
      return false;
    } catch (err: unknown) {
      const purchaseErr = err as { userCancelled?: boolean; message?: string };
      if (purchaseErr.userCancelled) {
        logger.info('Purchase cancelled by user');
      } else {
        logger.error('Purchase failed:', err);
        setError(purchaseErr.message ?? i18n.t('errors.purchaseFailed'));
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    if (!isConfigured) {
      logger.info('Purchases not configured - cannot restore');
      return false;
    }

    setError(null);
    setIsLoading(true);

    try {
      const customerInfo = await Purchases.restorePurchases();
      updatePremiumStatus(customerInfo);
      setCustomerInfo(customerInfo);

      const restored = !!customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID];
      logger.info('Restore result:', restored ? 'found purchases' : 'no purchases found');
      return restored;
    } catch (err: unknown) {
      logger.error('Restore failed:', err);
      const restoreErr = err as { message?: string };
      setError(restoreErr.message ?? i18n.t('errors.restoreFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const contextValue = useMemo(() => ({
    isPremium,
    isLoading,
    packages,
    customerInfo,
    purchasePremium,
    restorePurchases,
    error,
  }), [isPremium, isLoading, packages, customerInfo, purchasePremium, restorePurchases, error]);

  return (
    <PurchaseContext.Provider value={contextValue}>
      {children}
    </PurchaseContext.Provider>
  );
};
