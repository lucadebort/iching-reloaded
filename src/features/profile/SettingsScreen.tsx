/**
 * SettingsScreen - Expanded settings with all configuration options
 * Sections: Account, Appearance, Notifications, Data & Privacy
 */

import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { usePurchases } from '../../contexts/PurchaseContext';
import { withOpacity } from '../../design/theme';
import { haptics, setHapticsEnabled } from '../../design/haptics';
import { getUserPreferences, saveUserPreferences, type UserPreferences } from '../../lib/storage';


export default function SettingsScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme, mode, setTheme } = useTheme();
  const { user, isAuthenticated, signOut, deleteAccount } = useAuth();
  const { isPremium } = usePurchases();
  const { t } = useTranslation();

  const [preferences, setPreferences] = useState<UserPreferences>({
    hapticsEnabled: true,
    theme: 'dark',
    defaultCastMethod: 'coin',
  });
  

  const loadData = useCallback(async () => {
    const prefs = await getUserPreferences();
    setPreferences(prefs);
    setHapticsEnabled(prefs.hapticsEnabled);
    
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleSetting = async (setting: keyof UserPreferences) => {
    haptics.selection();

    let newPreferences = { ...preferences };

    if (setting === 'hapticsEnabled') {
      newPreferences.hapticsEnabled = !preferences.hapticsEnabled;
      setHapticsEnabled(newPreferences.hapticsEnabled);
    }

    setPreferences(newPreferences);
    await saveUserPreferences(newPreferences);
  };

  const handleThemeChange = async (newTheme: 'light' | 'dark' | 'trueBlack' | 'auto') => {
    haptics.selection();
    await setTheme(newTheme);
    const prefs = await getUserPreferences();
    setPreferences(prefs);
  };


  const handleDeleteAccount = () => {
    haptics.heavy();

    Alert.alert(
      t('settings.deleteAlertTitle'),
      t('settings.deleteAlertMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              t('settings.deleteConfirmTitle'),
              t('settings.deleteConfirmMsg'),
              [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('settings.deleteConfirmBtn'),
                  style: 'destructive',
                  onPress: async () => {
                    const success = await deleteAccount();
                    if (success) {
                      navigation.navigate('MainTabs', { screen: 'Cast' });
                    } else {
                      Alert.alert(t('common.error'), t('settings.deleteError'));
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    haptics.selection();
    
    Alert.alert(
      t('settings.signOutAlertTitle'),
      t('settings.signOutAlertMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.signOut'),
          onPress: async () => {
            await signOut();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ══════════════════════════════════════════════════════════════ */}
        {/* ACCOUNT SECTION */}
        {/* ══════════════════════════════════════════════════════════════ */}
        {isAuthenticated && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('settings.sectionAccount')}</Text>

            <View style={styles.accountCard}>
              <View style={styles.accountInfo}>
                <Ionicons name="person-circle" size={40} color={dynamicTheme.colors.goldPrimary} />
                <View style={styles.accountDetails}>
                  <Text style={styles.accountName}>
                    {user?.fullName || t('settings.fallbackName')}
                  </Text>
                  <Text style={styles.accountEmail}>
                    {user?.email || t('settings.fallbackEmail')}
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity
                style={styles.signOutButton}
                onPress={handleSignOut}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('settings.signOutLabel')}
              >
                <Ionicons name="log-out-outline" size={20} color={dynamicTheme.colors.textSecondary} />
                <Text style={styles.signOutText}>{t('common.signOut')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* INTERACTION SECTION */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.sectionInteraction')}</Text>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => handleToggleSetting('hapticsEnabled')}
            activeOpacity={0.7}
            accessibilityRole="switch"
            accessibilityLabel={t('settings.hapticFeedbackA11y')}
            accessibilityState={{ checked: preferences.hapticsEnabled }}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="hand-left-outline" size={22} color={dynamicTheme.colors.goldMuted} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>{t('settings.hapticFeedback')}</Text>
              <Text style={styles.settingDescription}>{t('settings.hapticFeedbackDesc')}</Text>
            </View>
            <Switch
              value={preferences.hapticsEnabled}
              onValueChange={() => handleToggleSetting('hapticsEnabled')}
              trackColor={{ false: dynamicTheme.colors.border, true: dynamicTheme.colors.goldPrimary }}
              thumbColor={preferences.hapticsEnabled ? dynamicTheme.colors.goldLight : dynamicTheme.colors.textSecondary}
              ios_backgroundColor={dynamicTheme.colors.border}
              accessibilityRole="switch"
              accessibilityLabel={t('settings.hapticFeedbackA11y')}
              accessibilityState={{ checked: preferences.hapticsEnabled }}
            />
          </TouchableOpacity>
        </View>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* APPEARANCE SECTION */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.sectionAppearance')}</Text>

          <View style={styles.themeGrid}>
            <TouchableOpacity
              style={[styles.themeCard, mode === 'light' && styles.themeCardActive]}
              onPress={() => handleThemeChange('light')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.themeLightA11y')}
              accessibilityState={{ selected: mode === 'light' }}
            >
              <View style={[styles.themePreview, { backgroundColor: '#FAF8F3' }]}>
                <Ionicons name="sunny" size={24} color="#886A00" />
              </View>
              <Text style={[styles.themeLabel, mode === 'light' && styles.themeLabelActive]}>
                {t('settings.themeLight')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.themeCard, mode === 'dark' && styles.themeCardActive]}
              onPress={() => handleThemeChange('dark')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.themeDarkA11y')}
              accessibilityState={{ selected: mode === 'dark' }}
            >
              <View style={[styles.themePreview, { backgroundColor: '#0A0A0F' }]}>
                <Ionicons name="moon" size={24} color="#D4AF37" />
              </View>
              <Text style={[styles.themeLabel, mode === 'dark' && styles.themeLabelActive]}>
                {t('settings.themeDark')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.themeCard, mode === 'trueBlack' && styles.themeCardActive]}
              onPress={() => handleThemeChange('trueBlack')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.themeOledA11y')}
              accessibilityState={{ selected: mode === 'trueBlack' }}
            >
              <View style={[styles.themePreview, { backgroundColor: '#000000' }]}>
                <Ionicons name="contrast" size={24} color="#D4AF37" />
              </View>
              <Text style={[styles.themeLabel, mode === 'trueBlack' && styles.themeLabelActive]}>
                {t('settings.themeOled')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.themeCard, mode === 'auto' && styles.themeCardActive]}
              onPress={() => handleThemeChange('auto')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.themeAutoA11y')}
              accessibilityState={{ selected: mode === 'auto' }}
            >
              <View style={[styles.themePreview, { backgroundColor: dynamicTheme.colors.surface }]}>
                <Ionicons name="phone-portrait" size={24} color={dynamicTheme.colors.goldMuted} />
              </View>
              <Text style={[styles.themeLabel, mode === 'auto' && styles.themeLabelActive]}>
                {t('settings.themeAuto')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* DATA & PRIVACY SECTION */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.sectionDataPrivacy')}</Text>

          <TouchableOpacity
            style={[styles.settingItem, { marginTop: 8 }]}
            onPress={() => {
              haptics.selection();
              navigation.navigate('PrivacyPolicy');
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('settings.privacyPolicy')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="shield-checkmark-outline" size={22} color={dynamicTheme.colors.goldMuted} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>{t('settings.privacyPolicy')}</Text>
              <Text style={styles.settingDescription}>
                {t('settings.privacyPolicyDesc')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { marginTop: 8 }]}
            onPress={() => {
              haptics.selection();
              navigation.navigate('TermsOfService');
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('settings.termsOfService')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="document-text-outline" size={22} color={dynamicTheme.colors.goldMuted} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>{t('settings.termsOfService')}</Text>
              <Text style={styles.settingDescription}>
                {t('settings.termsOfServiceDesc')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
          </TouchableOpacity>

          {isAuthenticated && (
            <TouchableOpacity
              style={[styles.settingItem, styles.dangerItem, { marginTop: 16 }]}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.deleteAccountA11y')}
            >
              <View style={[styles.settingIcon, styles.dangerIcon]}>
                <Ionicons name="trash-outline" size={22} color={dynamicTheme.colors.error} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { color: dynamicTheme.colors.error }]}>
                  {t('settings.deleteAccount')}
                </Text>
                <Text style={styles.settingDescription}>
                  {t('settings.deleteAccountDesc')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.error} />
            </TouchableOpacity>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t('settings.footerLocal')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      color: theme.colors.goldPrimary,
      letterSpacing: 0.5,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 16,
      paddingBottom: theme.spacing.vast,
    },
    
    // Sections
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 12,
      paddingHorizontal: theme.spacing.tight,
    },

    // Account Card
    accountCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    accountInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    accountDetails: {
      marginLeft: 12,
      flex: 1,
    },
    accountName: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    accountEmail: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
    },
    signOutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    signOutText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      marginLeft: 8,
    },
    
    // Settings Items
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: 8,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    settingIcon: {
      width: 40,
      height: 40,
      borderRadius: 8,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    settingInfo: {
      flex: 1,
    },
    settingLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    settingDescription: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },
    
    // Notification Hint
    notificationHint: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.faint),
      borderRadius: 8,
      padding: 12,
      marginTop: 8,
      gap: 8,
    },
    notificationHintText: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    
    // Theme Grid
    themeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    themeCard: {
      flex: 1,
      minWidth: '40%',
      backgroundColor: theme.colors.surface,
      borderRadius: 8,
      padding: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    themeCardActive: {
      borderColor: theme.colors.goldPrimary,
      borderWidth: 2,
    },
    themePreview: {
      width: 56,
      height: 56,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    themeLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
    },
    themeLabelActive: {
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    
    // Danger styling
    dangerItem: {
      borderColor: withOpacity(theme.colors.error, theme.opacity.muted),
    },
    dangerIcon: {
      backgroundColor: withOpacity(theme.colors.error, theme.opacity.faint),
    },
    
    // Footer
    footer: {
      alignItems: 'center',
      paddingVertical: 24,
    },
    footerText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      textAlign: 'center',
    },
  });
