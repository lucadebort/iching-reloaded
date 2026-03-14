/**
 * ProfileScreen - "You" hub
 * Two tabs: You (account/premium), Settings (prefs + about)
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Switch,
  Linking,
  Alert,
  TextInput,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { usePurchases } from '../../contexts/PurchaseContext';
import { useFriends } from '../../contexts/FriendsContext';
import { withOpacity } from '../../design/theme';
import { haptics, setHapticsEnabled } from '../../design/haptics';
import { getReadings, getUserPreferences, saveUserPreferences, type UserPreferences, getLastSyncedAt } from '../../lib/storage';
import { SyncService, type SyncStatus } from '../../services/SyncService';
import { getWelcomeMessage, getLastReadingSubtitle } from '../../lib/welcome-messages';
import { ProfileScreenSkeleton } from '../../components/ui/Skeleton';
import { ProfileAvatar } from '../../components/profile/ProfileAvatar';
import { validateUsername } from '../../utils/validation';
import { ProfileService } from '../../services/ProfileService';
import { Tabs } from '../../components/ui/Tabs';

type TabKey = 'you' | 'settings';
const TAB_KEYS: TabKey[] = ['you', 'settings'];

import React from 'react';
import { useTranslation } from 'react-i18next';

function ProfileScreen() {
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme, mode, setTheme } = useTheme();
  const { user, isAuthenticated, isCloudSyncEnabled, hasUsername, signOut, updateProfile, setUsername: saveUsername, deleteAccount } = useAuth();
  const { isPremium } = usePurchases();
  const { friends } = useFriends();
  const [isLoading, setIsLoading] = useState(true);
  const [lastHexagram, setLastHexagram] = useState<number | null>(null);
  const [readingCount, setReadingCount] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('you');
  const scrollViewRef = useRef<ScrollView>(null);
  const activeTabRef = useRef<TabKey>(activeTab);
  const isLoadedRef = useRef(false);
  const isProgrammaticScroll = useRef(false);

  // Sync state
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSynced, setLastSynced] = useState<number | null>(null);

  // Settings state
  const [preferences, setPreferences] = useState<UserPreferences>({
    hapticsEnabled: true,
    theme: 'dark',
    defaultCastMethod: 'coin',
  });

  // Inline profile editing
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'unchanged'>('idle');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const usernameDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editingRef = useRef({ isEditing: false, editedName: '', newUsername: '', originalName: '', originalUsername: '' });

  // Auto-dismiss editing when keyboard hides and nothing changed
  useEffect(() => {
    editingRef.current = {
      isEditing,
      editedName,
      newUsername,
      originalName: user?.fullName || '',
      originalUsername: user?.username || '',
    };
  }, [isEditing, editedName, newUsername, user?.fullName, user?.username]);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidHide', () => {
      const { isEditing: editing, editedName: name, newUsername: uname, originalName, originalUsername } = editingRef.current;
      if (editing && name.trim() === originalName && uname === originalUsername) {
        setIsEditing(false);
        setUsernameError(null);
      }
    });
    return () => sub.remove();
  }, []);

  // Keep ref in sync with state
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  // Clear cached data when user signs out
  useEffect(() => {
    if (!isAuthenticated) {
      setLastHexagram(null);
      isLoadedRef.current = false;
    }
  }, [isAuthenticated]);

  // Register sync status callback
  useEffect(() => {
    const unsubscribe = SyncService.onStatusChange((status) => {
      setSyncStatus(status);
      if (status === 'success') {
        setLastSynced(Date.now());
      }
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async () => {
    if (!isLoadedRef.current) setIsLoading(true);
    try {
      // Load last hexagram for header + reading count for You tab
      const allReadings = await getReadings();
      setReadingCount(allReadings.length);
      if (allReadings.length > 0) {
        setLastHexagram(allReadings[0].hexagramNumber);
      }

      const prefs = await getUserPreferences();
      setPreferences(prefs);
      setHapticsEnabled(prefs.hapticsEnabled);

      const syncedAt = await getLastSyncedAt();
      if (syncedAt) setLastSynced(syncedAt);

      isLoadedRef.current = true;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Settings Handlers
  const handleToggleSetting = async (setting: keyof UserPreferences) => {
    haptics.selection();
    const newPreferences = { ...preferences };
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

  const handleSync = async () => {
    if (syncStatus === 'syncing' || !user?.supabaseId) return;
    haptics.selection();
    try {
      await SyncService.syncReadings(user.supabaseId);
    } catch {
      // Error is handled by the status callback
    }
  };

  const formatLastSynced = (timestamp: number | null): string => {
    if (!timestamp) return t('profile.never');
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return t('profile.justNow');
    if (minutes < 60) return t('profile.minutesAgo', { minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t('profile.hoursAgo', { hours });
    const days = Math.floor(hours / 24);
    return t('profile.daysAgo', { days });
  };

  // Tab & Scroll Logic
  const handleTabChange = (key: string) => {
    haptics.selection();
    Keyboard.dismiss();
    if (isEditing) { handleCancelEdit(); }
    isProgrammaticScroll.current = true;
    setActiveTab(key as TabKey);
    const index = TAB_KEYS.indexOf(key as TabKey);
    scrollViewRef.current?.scrollTo({ x: index * screenWidth, animated: true });
    setTimeout(() => { isProgrammaticScroll.current = false; }, 500);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScroll.current) return;
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / screenWidth);
    if (activeTab !== TAB_KEYS[index]) {
      Keyboard.dismiss();
      if (isEditing) { handleCancelEdit(); }
      setActiveTab(TAB_KEYS[index]);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
      const currentTab = activeTabRef.current;
      const index = TAB_KEYS.indexOf(currentTab);
      if (index >= 0) {
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({ x: index * screenWidth, animated: false });
        }, 100);
      }
    }, [loadData, screenWidth])
  );

  // Header data
  const welcomeMessage = getWelcomeMessage(user, isAuthenticated, lastHexagram);
  const subtitleInfo = isAuthenticated && lastHexagram
    ? getLastReadingSubtitle(lastHexagram)
    : { text: t('profile.subtitle') };

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  // ── Inline editing ──
  const handleStartEdit = useCallback(() => {
    haptics.selection();
    setEditedName(user?.fullName || '');
    setNewUsername(user?.username || '');
    setUsernameStatus('idle');
    setUsernameError(null);
    setIsEditing(true);
  }, [user?.fullName, user?.username]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setUsernameError(null);
  }, []);

  const checkUsernameAvailability = useCallback(async (value: string) => {
    if (value.toLowerCase() === user?.username?.toLowerCase()) {
      setUsernameStatus('unchanged');
      setUsernameError(null);
      return;
    }
    const validation = validateUsername(value);
    if (!validation.isValid) {
      setUsernameStatus('invalid');
      setUsernameError(validation.error || null);
      return;
    }
    setUsernameError(null);
    setUsernameStatus('checking');
    const isAvailable = await ProfileService.checkUsernameAvailability(value);
    setNewUsername(prev => {
      if (prev === value) setUsernameStatus(isAvailable ? 'available' : 'taken');
      return prev;
    });
  }, [user?.username]);

  const handleUsernameChange = useCallback((text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9_]/g, '');
    setNewUsername(cleaned);
    if (!cleaned) { setUsernameStatus('idle'); setUsernameError(null); return; }
    if (usernameDebounceRef.current) clearTimeout(usernameDebounceRef.current);
    usernameDebounceRef.current = setTimeout(() => checkUsernameAvailability(cleaned), 500);
  }, [checkUsernameAvailability]);

  const nameChanged = isEditing && editedName.trim() !== (user?.fullName || '');
  const usernameChanged = isEditing && newUsername !== (user?.username || '') && usernameStatus === 'available';
  const canSave = (nameChanged && editedName.trim()) || usernameChanged;

  const handleSaveProfile = useCallback(async () => {
    if (!canSave || isSaving) return;
    haptics.selection();
    setIsSaving(true);
    let success = true;
    if (nameChanged && editedName.trim()) {
      const r = await updateProfile({ fullName: editedName.trim() });
      if (!r) success = false;
    }
    if (usernameChanged) {
      const r = await saveUsername(newUsername);
      if (!r.success) { success = false; setUsernameError(r.error || t('account.unexpectedError')); }
    }
    setIsSaving(false);
    if (success) { haptics.success(); setIsEditing(false); } else { haptics.error(); }
  }, [canSave, isSaving, nameChanged, editedName, usernameChanged, newUsername, updateProfile, saveUsername, t]);

  const styles = createStyles(dynamicTheme);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ProfileAvatar size="custom40" editable={false} />
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>{t('profile.you')}</Text>
              <Text style={styles.subtitle}>{t('profile.subtitle')}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleBack}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
          >
            <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
          </TouchableOpacity>
        </View>
        <ProfileScreenSkeleton />
      </SafeAreaView>
    );
  }

  const handleDeleteAccount = () => {
    haptics.heavy();
    Alert.alert(t('settings.deleteAlertTitle'), t('settings.deleteAlertMsg'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          Alert.alert(t('settings.deleteConfirmTitle'), t('settings.deleteConfirmMsg'), [
            { text: t('common.cancel'), style: 'cancel' },
            {
              text: t('settings.deleteConfirmBtn'),
              style: 'destructive',
              onPress: async () => {
                const success = await deleteAccount();
                if (success) {
                  navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
                } else {
                  Alert.alert(t('common.error'), t('settings.deleteError'));
                }
              },
            },
          ]);
        },
      },
    ]);
  };

  // ═══════════════════════════════════════════════════════════════════
  // Tab 1: "You" — Centered profile card
  // ═══════════════════════════════════════════════════════════════════
  const renderYouTab = () => (
    <ScrollView style={styles.tabScrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      {/* Premium Active Badge (top, only when premium) */}
      {isPremium && (
        <View style={[styles.premiumCard, styles.premiumCardActive]}>
          <View style={styles.premiumHeader}>
            <Ionicons name="checkmark-circle" size={20} color={dynamicTheme.colors.success} />
            <Text style={[styles.premiumTitle, { color: dynamicTheme.colors.success }]}>
              {t('profile.premiumActive')}
            </Text>
          </View>
          <Text style={styles.premiumCardDesc}>{t('profile.premiumActiveDesc')}</Text>
        </View>
      )}

      {isAuthenticated ? (
        <>
          {/* Centered profile */}
          <View style={styles.profileCenter}>
            <ProfileAvatar size="large" editable />

            {isEditing ? (
              <>
                <TextInput
                  style={styles.profileNameInput}
                  value={editedName}
                  onChangeText={setEditedName}
                  placeholder={t('account.namePlaceholder')}
                  placeholderTextColor={dynamicTheme.colors.textTertiary}
                  textAlign="center"
                  returnKeyType="next"
                  autoFocus
                />
                <View style={styles.usernameInputRow}>
                  <Text style={styles.usernameAtInline}>@</Text>
                  <TextInput
                    style={styles.usernameInput}
                    value={newUsername}
                    onChangeText={handleUsernameChange}
                    placeholder={t('account.usernamePlaceholder')}
                    placeholderTextColor={dynamicTheme.colors.textTertiary}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={20}
                    returnKeyType="done"
                  />
                  {usernameStatus === 'checking' ? (
                    <ActivityIndicator size="small" color={dynamicTheme.colors.goldMuted} />
                  ) : usernameStatus === 'available' ? (
                    <Text style={{ color: dynamicTheme.colors.goldPrimary, fontWeight: '700' }}>✓</Text>
                  ) : (usernameStatus === 'taken' || usernameStatus === 'invalid') ? (
                    <Text style={{ color: dynamicTheme.colors.error, fontWeight: '700' }}>✗</Text>
                  ) : null}
                </View>
                {usernameError && (
                  <Text style={[styles.usernameStatusMsg, { color: dynamicTheme.colors.error }]}>{usernameError}</Text>
                )}
                {usernameStatus === 'available' && (
                  <Text style={[styles.usernameStatusMsg, { color: dynamicTheme.colors.goldPrimary }]}>{t('profile.usernameAvailable')}</Text>
                )}
                {usernameStatus === 'taken' && !usernameError && (
                  <Text style={[styles.usernameStatusMsg, { color: dynamicTheme.colors.error }]}>{t('profile.usernameTaken')}</Text>
                )}
                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
                    onPress={handleSaveProfile}
                    activeOpacity={0.8}
                    disabled={!canSave || isSaving}
                  >
                    {isSaving ? (
                      <ActivityIndicator size="small" color={dynamicTheme.colors.background} />
                    ) : (
                      <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleCancelEdit} activeOpacity={0.7} style={styles.cancelButton}>
                    <Text style={styles.cancelText}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.profileName}>
                  {user?.fullName || t('settings.fallbackName')}
                </Text>

                <Text style={styles.profileUsername}>
                  {hasUsername ? `@${user?.username}` : t('profile.chooseYourName')}
                </Text>

                <View style={styles.providerBadge}>
                  <Ionicons
                    name={user?.provider === 'apple' ? 'logo-apple' : 'mail'}
                    size={13}
                    color={dynamicTheme.colors.textTertiary}
                  />
                  <Text style={styles.providerBadgeText}>
                    {t('profile.signedInWith')} {user?.provider === 'apple' ? t('profile.providerApple') : t('profile.providerEmail')}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.editButton}
                  onPress={handleStartEdit}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t('profile.editProfile')}
                >
                  <Text style={styles.editButtonText}>{t('profile.editProfile')}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Connecting text */}
          <Text style={styles.journeyIntro}>{t('profile.journeyIntro')}</Text>

          {/* Journey stats */}
          <View style={styles.journeySection}>
            <View style={styles.journeyStat}>
              <Text style={styles.journeyValue}>
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString(t('profile.locale'), { month: 'long', year: 'numeric' })
                  : '—'}
              </Text>
              <Text style={styles.journeyLabel}>{t('profile.memberSince')}</Text>
            </View>
            <View style={styles.journeyDivider} />
            <View style={styles.journeyStat}>
              <Text style={styles.journeyValue}>{readingCount}</Text>
              <Text style={styles.journeyLabel}>{t('profile.consultations')}</Text>
            </View>
            <View style={styles.journeyDivider} />
            <View style={styles.journeyStat}>
              <Text style={styles.journeyValue}>{friends.length}</Text>
              <Text style={styles.journeyLabel}>{t('profile.soulFriends')}</Text>
            </View>
          </View>

          {/* Premium card */}
          {!isPremium && (
            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => { haptics.selection(); navigation.navigate('Premium'); }}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={t('profile.premiumTitle')}
            >
              <Text style={styles.premiumEyebrow}>✦  {t('profile.premiumTitle').toUpperCase()}  ✦</Text>
              <Text style={styles.premiumCardDesc}>{t('profile.premiumDesc')}</Text>
              <View style={styles.premiumCta}>
                <Text style={styles.premiumCtaText}>{t('profile.explorePremium')}</Text>
                <Ionicons name="chevron-forward" size={14} color={dynamicTheme.colors.background} />
              </View>
            </TouchableOpacity>
          )}

          {/* Farewell microcopy */}
          <Text style={styles.farewellText}>{t('profile.farewellHint')}</Text>

          {/* Tertiary buttons — Sign Out & Delete */}
          <View style={styles.tertiaryRow}>
            <TouchableOpacity
              style={styles.tertiaryButton}
              onPress={() => {
                haptics.selection();
                Alert.alert(t('settings.signOutAlertTitle'), t('settings.signOutAlertMsg'), [
                  { text: t('common.cancel'), style: 'cancel' },
                  { text: t('common.signOut'), style: 'destructive', onPress: async () => { await signOut(); } },
                ]);
              }}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('profile.signOut')}
            >
              <Text style={styles.tertiaryText}>{t('profile.signOut')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tertiaryButtonGhost}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('profile.deleteAccount')}
            >
              <Text style={[styles.tertiaryText, styles.tertiaryDanger]}>{t('profile.deleteAccount')}</Text>
            </TouchableOpacity>
          </View>

        </>
      ) : (
        <View style={styles.sectionContainer}>
          <TouchableOpacity
            style={styles.navCard}
            onPress={() => { haptics.selection(); navigation.navigate('SignIn'); }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('common.signIn')}
          >
            <View style={styles.navCardIcon}>
              <Ionicons name="person-outline" size={22} color={dynamicTheme.colors.goldMuted} />
            </View>
            <View style={styles.navCardContent}>
              <Text style={styles.navCardTitle}>{t('profile.signInTitle')}</Text>
              <Text style={styles.navCardSubtitle}>{t('profile.signInSubtitle')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.footer} />
    </ScrollView>
  );

  // ═══════════════════════════════════════════════════════════════════
  // Tab 2: "Settings" — Preferences + About (merged)
  // ═══════════════════════════════════════════════════════════════════
  const renderSettingsTab = () => (
    <ScrollView style={styles.tabScrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Appearance */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionHeader}>{t('settings.sectionAppearance')}</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>{t('profile.theme')}</Text>
            <Text style={styles.settingDescription}>
              {mode === 'auto' ? t('profile.themeSystem') : mode === 'light' ? t('profile.themeLight') : mode === 'dark' ? t('profile.themeDark') : t('profile.themeTrueblack')}
            </Text>
          </View>
          <View style={styles.themeSelector}>
            {(['light', 'dark', 'trueBlack', 'auto'] as const).map((themeKey) => (
              <TouchableOpacity
                key={themeKey}
                style={[styles.themeOption, mode === themeKey && styles.themeOptionActive]}
                onPress={() => handleThemeChange(themeKey)}
                accessibilityRole="button"
                accessibilityLabel={themeKey === 'light' ? t('settings.themeLightA11y') : themeKey === 'dark' ? t('settings.themeDarkA11y') : themeKey === 'trueBlack' ? t('settings.themeOledA11y') : t('settings.themeAutoA11y')}
                accessibilityState={{ selected: mode === themeKey }}
              >
                <Ionicons
                  name={themeKey === 'light' ? 'sunny' : themeKey === 'dark' ? 'moon' : themeKey === 'trueBlack' ? 'contrast' : 'phone-portrait'}
                  size={16}
                  color={mode === themeKey ? dynamicTheme.colors.background : dynamicTheme.colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Preferences */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionHeader}>{t('profile.preferences')}</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>{t('profile.hapticFeedback')}</Text>
            <Text style={styles.settingDescription}>{t('profile.hapticFeedbackDesc')}</Text>
          </View>
          <Switch
            value={preferences.hapticsEnabled}
            onValueChange={() => handleToggleSetting('hapticsEnabled')}
            trackColor={{ false: dynamicTheme.colors.border, true: dynamicTheme.colors.goldPrimary }}
            thumbColor={dynamicTheme.colors.surface}
            accessibilityRole="switch"
            accessibilityLabel={t('settings.hapticFeedbackA11y')}
            accessibilityState={{ checked: preferences.hapticsEnabled }}
          />
        </View>
      </View>

      {/* Cloud Sync */}
      {isCloudSyncEnabled && (
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>{t('profile.cloudSync')}</Text>
          <View style={styles.syncRow}>
            <View style={styles.syncInfo}>
              <View style={styles.syncStatusRow}>
                <View style={[
                  styles.syncDot,
                  { backgroundColor: syncStatus === 'syncing'
                    ? dynamicTheme.colors.goldPrimary
                    : syncStatus === 'error'
                      ? dynamicTheme.colors.error
                      : dynamicTheme.colors.success || '#4CAF50'
                  }
                ]} />
                <Text style={styles.settingTitle}>
                  {syncStatus === 'syncing' ? t('profile.syncing')
                    : syncStatus === 'error' ? t('profile.syncFailed')
                    : t('profile.synced')}
                </Text>
              </View>
              <Text style={styles.settingDescription}>
                {t('profile.lastSynced', { time: formatLastSynced(lastSynced) })}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleSync}
              disabled={syncStatus === 'syncing'}
              style={[styles.syncButton, syncStatus === 'syncing' && { opacity: 0.5 }]}
              accessibilityRole="button"
              accessibilityLabel={t('profile.syncNow')}
            >
              <Ionicons name="sync-outline" size={20} color={dynamicTheme.colors.goldPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Data & Privacy */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionHeader}>{t('profile.sectionDataPrivacy')}</Text>
        <TouchableOpacity style={styles.actionRow} onPress={() => Linking.openURL('mailto:support@ichingoracle.app')} accessibilityRole="button" accessibilityLabel={t('profile.contactSupport')}>
          <Text style={styles.actionText}>{t('profile.contactSupport')}</Text>
          <Ionicons name="mail-outline" size={20} color={dynamicTheme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* About */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionHeader}>{t('profile.sectionAbout')}</Text>
        <TouchableOpacity
          style={styles.navCard}
          onPress={() => { haptics.selection(); navigation.navigate('About'); }}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('profile.aboutApp')}
        >
          <View style={styles.navCardContent}>
            <Text style={styles.navCardTitle}>{t('profile.philosophy')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
        </TouchableOpacity>
      </View>

      {/* Legal */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionHeader}>{t('profile.sectionLegal')}</Text>
        <TouchableOpacity
          style={styles.navCard}
          onPress={() => { haptics.selection(); navigation.navigate('PrivacyPolicy'); }}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('profile.privacyPolicy')}
        >
          <View style={styles.navCardContent}>
            <Text style={styles.navCardTitle}>{t('profile.privacyPolicy')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navCard}
          onPress={() => { haptics.selection(); navigation.navigate('TermsOfService'); }}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('profile.termsOfService')}
        >
          <View style={styles.navCardContent}>
            <Text style={styles.navCardTitle}>{t('profile.termsOfService')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textTertiary} />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.aboutFooter}>
        <Text style={styles.footerText}>{t('profile.footer')}</Text>
        <Text style={styles.version}>{t('profile.version', { version: '1.0.0' })}</Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Avatar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ProfileAvatar size="custom40" editable={false} />
          <View style={styles.headerTextContainer}>
            <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
              {welcomeMessage.greeting}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitleInfo.text}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        >
          <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
        </TouchableOpacity>
      </View>

      {/* Sticky Tabs */}
      <Tabs
        tabs={[
          { key: 'you', label: t('profile.you') },
          { key: 'settings', label: t('profile.settingsTab') },
        ]}
        value={activeTab}
        onValueChange={handleTabChange}
        fullWidth
      />

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        onScrollAnimationEnd={() => {
          isProgrammaticScroll.current = false;
        }}
      >
        <View style={{ width: screenWidth, flex: 1 }}>
          {renderYouTab()}
        </View>
        <View style={{ width: screenWidth, flex: 1 }}>
          {renderSettingsTab()}
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

export default React.memo(ProfileScreen);

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    // Header
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.compact,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginRight: theme.spacing.default,
    },
    headerTextContainer: {
      marginLeft: theme.spacing.default,
      flex: 1,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.goldPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textSecondary,
    },
    closeButton: {
      width: theme.touchTarget.min,
      height: theme.touchTarget.min,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // Scroll
    scrollView: {
      flex: 1,
    },
    tabScrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.relaxed,
      paddingBottom: theme.spacing.relaxed,
    },

    // Settings
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    settingInfo: {
      flex: 1,
      marginRight: theme.spacing.default,
    },
    settingTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    settingDescription: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    themeSelector: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.round,
      padding: theme.spacing.tight,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    themeOption: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.round,
      alignItems: 'center',
      justifyContent: 'center',
    },
    themeOptionActive: {
      backgroundColor: theme.colors.textPrimary,
    },

    // Sync
    syncRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    syncInfo: {
      flex: 1,
    },
    syncStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    syncDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    syncButton: {
      width: theme.touchTarget.min,
      height: theme.touchTarget.min,
      alignItems: 'center',
      justifyContent: 'center',
    },

    actionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    actionText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
    },

    // Section
    sectionContainer: {
      marginBottom: theme.spacing.spacious,
    },
    sectionHeader: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.goldMuted,
      letterSpacing: theme.typography.letterSpacing.wide,
      textTransform: 'uppercase',
      marginBottom: theme.spacing.default,
    },
    // About footer
    aboutFooter: {
      alignItems: 'center',
      paddingVertical: theme.spacing.relaxed,
    },
    footerText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    version: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      opacity: 0.7,
    },

    // Premium card
    premiumCard: {
      borderWidth: 1,
      borderColor: theme.colors.goldMuted,
      borderRadius: theme.radius.large,
      paddingVertical: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.relaxed,
      marginTop: theme.spacing.spacious,
      marginBottom: theme.spacing.relaxed,
      alignItems: 'center',
      ...theme.shadow.md,
    },
    premiumCardActive: {
      borderLeftColor: theme.colors.success,
    },
    premiumHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.tight,
      marginBottom: theme.spacing.tight,
    },
    premiumTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    premiumEyebrow: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: theme.spacing.default,
    },
    premiumCardDesc: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyM * 1.6,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
    },
    premiumCta: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: theme.spacing.compact,
      paddingHorizontal: theme.spacing.default,
      gap: theme.spacing.tight,
    },
    premiumCtaText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
    },

    // Centered profile card
    profileCenter: {
      alignItems: 'center',
      marginBottom: theme.spacing.compact,
    },
    profileName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      marginTop: theme.spacing.compact,
    },
    profileUsername: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.tight,
    },
    providerBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.tight,
      marginTop: theme.spacing.tight,
    },
    providerBadgeText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
    profileNameInput: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      marginTop: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.compact,
      minWidth: 180,
    },
    usernameInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.default,
    },
    usernameAtInline: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldMuted,
      marginRight: 2,
    },
    usernameInput: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.compact,
      padding: 0,
      minWidth: 140,
    },
    usernameStatusMsg: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      marginTop: theme.spacing.tight,
    },
    editActions: {
      alignItems: 'center',
      marginTop: theme.spacing.relaxed,
      gap: theme.spacing.compact,
    },
    saveButton: {
      backgroundColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.spacious,
      borderRadius: theme.radius.medium,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 140,
    },
    saveButtonDisabled: {
      opacity: 0.4,
    },
    saveButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    cancelButton: {
      paddingVertical: theme.spacing.compact,
      paddingHorizontal: theme.spacing.default,
    },
    cancelText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textTertiary,
    },
    editButton: {
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed,
      marginTop: theme.spacing.default,
    },
    editButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldMuted,
    },

    // Connecting text
    journeyIntro: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyS * 1.6,
      marginBottom: theme.spacing.default,
    },

    // Journey stats
    journeySection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.large,
      paddingVertical: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.default,
      marginTop: theme.spacing.default,
    },
    journeyStat: {
      alignItems: 'center',
      flex: 1,
    },
    journeyValue: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    journeyLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    journeyDivider: {
      width: StyleSheet.hairlineWidth,
      height: 28,
      backgroundColor: theme.colors.border,
    },


    // Farewell hint
    farewellText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.spacious,
      marginBottom: theme.spacing.compact,
    },

    // Tertiary buttons
    tertiaryRow: {
      gap: theme.spacing.compact,
      paddingBottom: theme.spacing.relaxed,
    },
    tertiaryButton: {
      paddingVertical: theme.spacing.default,
      minHeight: theme.touchTarget.min,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
    },
    tertiaryButtonGhost: {
      paddingVertical: theme.spacing.default,
      minHeight: theme.touchTarget.min,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tertiaryText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },
    tertiaryDanger: {
      color: theme.colors.error,
    },
    premiumCardBottom: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.muted),
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.large,
      padding: theme.spacing.relaxed,
      marginTop: theme.spacing.default,
      marginBottom: theme.spacing.spacious,
    },

    // Nav Cards
    navCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.compact,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    navCardHighlight: {
      backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.faint),
      borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.muted),
    },
    navCardIcon: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.medium,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.default,
    },
    navCardContent: {
      flex: 1,
    },
    navCardTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    navCardSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textSecondary,
    },

    // Friends tab
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.relaxed,
    },
    friendsHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      marginTop: theme.spacing.compact,
      marginBottom: theme.spacing.tight,
    },
    friendsHeaderTitle: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },
    searchToggleButton: {
      padding: theme.spacing.compact,
    },
    searchBarAnimated: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      height: 36,
      overflow: 'hidden',
    },
    searchIconInline: {
      marginRight: theme.spacing.tight,
    },
    searchInput: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      padding: 0,
    },
    friendsSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.tight,
      gap: theme.spacing.compact,
    },
    friendsSectionHeaderText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
    },
    friendsSectionLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
    listContent: {
      paddingHorizontal: theme.spacing.compact,
      paddingBottom: 100,
    },
    requestsSection: {
      marginBottom: theme.spacing.default,
      paddingHorizontal: theme.spacing.compact,
      gap: 8,
    },
    emptySearchContainer: {
      paddingVertical: theme.spacing.spacious,
      alignItems: 'center',
    },
    emptySearchText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },
    fab: {
      position: 'absolute',
      bottom: theme.spacing.relaxed,
      right: theme.spacing.relaxed,
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.colors.goldPrimary,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadow.md,
    },
    fabIcon: {
      fontSize: 28,
      color: theme.colors.background,
      lineHeight: 32,
      fontFamily: theme.typography.fontFamily.sans,
    },

    // Footer
    footer: {
      height: theme.spacing.spacious,
    },
  });
