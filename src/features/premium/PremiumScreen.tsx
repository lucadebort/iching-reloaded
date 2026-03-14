/**
 * PremiumScreen - Subscription paywall with premium features
 */

import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { usePurchases } from '../../contexts/PurchaseContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';

const PREMIUM_FEATURE_ICONS = [
  { icon: 'eye-outline', titleKey: 'premium.featureOracle', descKey: 'premium.featureOracleDesc' },
  { icon: 'leaf-outline', titleKey: 'premium.featureYarrow', descKey: 'premium.featureYarrowDesc' },
  { icon: 'infinite-outline', titleKey: 'premium.featureHistory', descKey: 'premium.featureHistoryDesc' },
  { icon: 'analytics-outline', titleKey: 'premium.featureInsights', descKey: 'premium.featureInsightsDesc' },
  { icon: 'color-palette-outline', titleKey: 'premium.featureThemes', descKey: 'premium.featureThemesDesc' },
  { icon: 'heart-outline', titleKey: 'premium.featureSupport', descKey: 'premium.featureSupportDesc' },
] as const;

export default function PremiumScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { theme: dynamicTheme } = useTheme();
  const { isPremium, packages, purchasePremium, restorePurchases, isLoading, error } = usePurchases();
  const [isRestoring, setIsRestoring] = useState(false);

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handlePurchase = async () => {
    haptics.medium();
    
    if (packages.length > 0) {
      const success = await purchasePremium(packages[0]);
      if (success) {
        haptics.success();
        navigation.goBack();
      }
    } else {
      // No packages available
      haptics.warning();
      Alert.alert(
        t('premium.notAvailableTitle'),
        t('premium.notAvailableMsg'),
        [{ text: t('common.ok') }]
      );
    }
  };

  const handleRestore = async () => {
    haptics.selection();
    setIsRestoring(true);
    const restored = await restorePurchases();
    setIsRestoring(false);
    
    if (restored) {
      haptics.success();
      navigation.goBack();
    } else {
      haptics.warning();
    }
  };

  const styles = createStyles(dynamicTheme);

  // If already premium, show thank you screen
  if (isPremium) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('premium.closeA11y')}
          >
            <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.thankYouContent}>
          <Text style={styles.thankYouTitle}>{t('premium.thankYou')}</Text>
          <Text style={styles.thankYouText}>
            {t('premium.thankYouMsg')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Get pricing from package or use placeholder
  const priceString = packages.length > 0 
    ? packages[0].product.priceString
    : '$4.99/year';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('premium.closeA11y')}
        >
          <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <Text style={styles.symbol}>{'\u262F\uFE0E'}</Text>
          <Text style={styles.title}>{t('premium.title')}</Text>
          <Text style={styles.subtitle}>
            {t('premium.subtitle')}
          </Text>
        </View>

        <View style={styles.features}>
          {PREMIUM_FEATURE_ICONS.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIconContainer}>
                <Ionicons
                  name={feature.icon as any}
                  size={24}
                  color={dynamicTheme.colors.goldPrimary}
                />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{t(feature.titleKey)}</Text>
                <Text style={styles.featureDescription}>{t(feature.descKey)}</Text>
              </View>
              <Ionicons 
                name="checkmark-circle" 
                size={20} 
                color={dynamicTheme.colors.goldMuted} 
              />
            </View>
          ))}
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.purchaseSection}>
          <TouchableOpacity
            style={styles.purchaseButton}
            onPress={handlePurchase}
            activeOpacity={0.8}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel={t('premium.unlockA11y', { price: priceString })}
          >
            {isLoading ? (
              <ActivityIndicator color={dynamicTheme.colors.background} />
            ) : (
              <>
                <Text style={styles.purchaseButtonText}>{t('premium.unlockBtn')}</Text>
                <Text style={styles.purchaseButtonPrice}>{priceString}</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
            activeOpacity={0.7}
            disabled={isRestoring}
            accessibilityRole="button"
            accessibilityLabel={t('premium.restorePurchasesA11y')}
          >
            {isRestoring ? (
              <ActivityIndicator color={dynamicTheme.colors.textTertiary} size="small" />
            ) : (
              <Text style={styles.restoreButtonText}>{t('premium.restorePurchases')}</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.legalText}>
          {t('premium.legalText')}
        </Text>

        <View style={styles.legalLinks}>
          <TouchableOpacity onPress={() => Linking.openURL('https://ichingoracle.app/privacy')}>
            <Text style={styles.legalLinkText}>{t('premium.privacyPolicyLink')}</Text>
          </TouchableOpacity>
          <Text style={styles.legalSeparator}>·</Text>
          <TouchableOpacity onPress={() => Linking.openURL('https://ichingoracle.app/terms')}>
            <Text style={styles.legalLinkText}>{t('premium.termsOfServiceLink')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.default,
  },
  backButton: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.vast,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.default,
    paddingTop: theme.spacing.compact,
  },
  symbol: {
    fontSize: 40,
    marginBottom: theme.spacing.compact,
    opacity: 0.6,
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.compact,
    letterSpacing: theme.typography.letterSpacing.wide,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  features: {
    marginBottom: theme.spacing.spacious,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.default,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.subtle),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.default,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.tight,
  },
  featureDescription: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    backgroundColor: withOpacity(theme.colors.error, theme.opacity.light),
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.relaxed,
  },
  errorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.error,
    textAlign: 'center',
  },
  purchaseSection: {
    marginBottom: theme.spacing.spacious,
  },
  purchaseButton: {
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: theme.radius.medium,
    paddingVertical: theme.spacing.relaxed,
    alignItems: 'center',
    marginBottom: theme.spacing.default,
    ...theme.shadow.md,
  },
  purchaseButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  purchaseButtonPrice: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.background,
    opacity: 0.8,
    marginTop: theme.spacing.tight,
  },
  restoreButton: {
    paddingVertical: theme.spacing.default,
    alignItems: 'center',
  },
  restoreButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  legalText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.detailS * 1.5,
  },
  thankYouContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
  },
  thankYouIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.relaxed,
  },
  thankYouTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
  },
  thankYouText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
  legalLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.default,
    gap: theme.spacing.compact,
  },
  legalLinkText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textDecorationLine: 'underline',
  },
  legalSeparator: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
  },
});
