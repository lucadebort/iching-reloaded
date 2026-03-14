/**
 * AccountScreen - User account management
 * Handles profile updates, email/password management, and sync status
 */

import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';
import { ProfileAvatar } from '../../components/profile/ProfileAvatar';
import { validateUsername } from '../../utils/validation';
import { ProfileService } from '../../services/ProfileService';
import { useTranslation } from 'react-i18next';

export default function AccountScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const { user, isCloudSyncEnabled, hasUsername, updateProfile, setUsername: saveUsername, signOut, deleteAccount } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Username editing
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'unchanged'>('idle');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const usernameDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const usernameInputRef = useRef<TextInput>(null);

  const checkUsernameAvailability = useCallback(async (value: string) => {
    // If same as current username, no need to check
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
      if (prev === value) {
        setUsernameStatus(isAvailable ? 'available' : 'taken');
      }
      return prev;
    });
  }, [user?.username]);

  const handleUsernameChange = useCallback((text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9_]/g, '');
    setNewUsername(cleaned);

    if (!cleaned) {
      setUsernameStatus('idle');
      setUsernameError(null);
      return;
    }

    if (usernameDebounceRef.current) clearTimeout(usernameDebounceRef.current);
    usernameDebounceRef.current = setTimeout(() => checkUsernameAvailability(cleaned), 500);
  }, [checkUsernameAvailability]);

  const handleSaveUsername = async () => {
    if (usernameStatus !== 'available' || isSavingUsername) return;

    haptics.selection();
    setIsSavingUsername(true);

    const result = await saveUsername(newUsername);

    if (result.success) {
      haptics.success();
      setIsEditingUsername(false);
    } else {
      haptics.error();
      setUsernameError(result.error || t('errors.failedToSave'));
    }
    setIsSavingUsername(false);
  };

  const handleStartEditUsername = () => {
    haptics.selection();
    setNewUsername(user?.username || '');
    setUsernameStatus('idle');
    setUsernameError(null);
    setIsEditingUsername(true);
    setTimeout(() => usernameInputRef.current?.focus(), 100);
  };

  const handleCancelEditUsername = () => {
    setIsEditingUsername(false);
    setNewUsername('');
    setUsernameStatus('idle');
    setUsernameError(null);
  };

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert(t('common.error'), t('account.nameEmptyError'));
      return;
    }

    setIsLoading(true);
    haptics.selection();

    try {
      const success = await updateProfile({ fullName: fullName.trim() });
      if (success) {
        setIsEditing(false);
        haptics.success();
      } else {
        Alert.alert(t('common.error'), t('account.updateError'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('account.unexpectedError'));
    } finally {
      setIsLoading(false);
    }
  };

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
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'MainTabs' }],
                  });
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

  const handleSignOut = () => {
    haptics.selection();
    Alert.alert(
      t('settings.signOutAlertTitle'),
      t('settings.signOutAlertMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.signOut'),
          style: 'destructive',
          onPress: async () => {
            await signOut();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('account.title')}</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <ProfileAvatar size="large" editable={true} />
            
            {isEditing ? (
              <View style={styles.editNameContainer}>
                <TextInput
                  style={styles.nameInput}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t('account.namePlaceholder')}
                  placeholderTextColor={dynamicTheme.colors.textTertiary}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleSaveProfile}
                />
                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setFullName(user?.fullName || '');
                      setIsEditing(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.cancel')}
                  >
                    <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSaveProfile}
                    disabled={isLoading}
                    accessibilityRole="button"
                    accessibilityLabel={isLoading ? t('common.saving') : t('common.save')}
                  >
                    <Text style={styles.saveButtonText}>
                      {isLoading ? t('common.saving') : t('common.save')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.nameContainer}>
                <Text style={styles.name}>{user?.fullName || t('settings.fallbackName')}</Text>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    haptics.selection();
                    setIsEditing(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('profile.editName')}
                >
                  <Text style={styles.editButtonText}>{t('common.edit')}</Text>
                </TouchableOpacity>
              </View>
            )}
            
            {hasUsername ? (
              isEditingUsername ? (
                <View style={styles.editUsernameContainer}>
                  <View style={[
                    styles.usernameInputContainer,
                    usernameStatus === 'available' && { borderColor: dynamicTheme.colors.goldPrimary },
                    (usernameStatus === 'taken' || usernameStatus === 'invalid') && { borderColor: dynamicTheme.colors.error },
                  ]}>
                    <Text style={styles.usernameAtSign}>@</Text>
                    <TextInput
                      ref={usernameInputRef}
                      style={styles.usernameInput}
                      value={newUsername}
                      onChangeText={handleUsernameChange}
                      placeholder={t('account.usernamePlaceholder')}
                      placeholderTextColor={dynamicTheme.colors.textTertiary}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="off"
                      maxLength={20}
                      returnKeyType="done"
                      onSubmitEditing={handleSaveUsername}
                    />
                    {usernameStatus === 'checking' ? (
                      <ActivityIndicator size="small" color={dynamicTheme.colors.goldMuted} />
                    ) : usernameStatus === 'available' ? (
                      <Text style={[styles.usernameStatusIcon, { color: dynamicTheme.colors.goldPrimary }]}>✓</Text>
                    ) : (usernameStatus === 'taken' || usernameStatus === 'invalid') ? (
                      <Text style={[styles.usernameStatusIcon, { color: dynamicTheme.colors.error }]}>✗</Text>
                    ) : null}
                  </View>
                  {usernameError && (
                    <Text style={[styles.usernameStatusMessage, { color: dynamicTheme.colors.error }]}>
                      {usernameError}
                    </Text>
                  )}
                  {usernameStatus === 'available' && (
                    <Text style={[styles.usernameStatusMessage, { color: dynamicTheme.colors.goldPrimary }]}>
                      {t('profile.usernameAvailable')}
                    </Text>
                  )}
                  {usernameStatus === 'taken' && !usernameError && (
                    <Text style={[styles.usernameStatusMessage, { color: dynamicTheme.colors.error }]}>
                      {t('profile.usernameTaken')}
                    </Text>
                  )}
                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={handleCancelEditUsername}
                      accessibilityRole="button"
                      accessibilityLabel={t('common.cancel')}
                    >
                      <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveButton, usernameStatus !== 'available' && { opacity: 0.4 }]}
                      onPress={handleSaveUsername}
                      disabled={usernameStatus !== 'available' || isSavingUsername}
                      accessibilityRole="button"
                      accessibilityLabel={isSavingUsername ? t('account.savingUsername') : t('account.saveUsername')}
                    >
                      {isSavingUsername ? (
                        <ActivityIndicator size="small" color={dynamicTheme.colors.background} />
                      ) : (
                        <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity onPress={handleStartEditUsername} style={styles.usernameRow}>
                  <Text style={styles.username}>@{user?.username}</Text>
                  <Text style={styles.editButtonText}>{t('common.edit')}</Text>
                </TouchableOpacity>
              )
            ) : (
              <TouchableOpacity
                style={styles.usernameButton}
                onPress={() => {
                  haptics.selection();
                  navigation.navigate('UsernameSetup');
                }}
                accessibilityRole="button"
                accessibilityLabel={t('profile.chooseYourName')}
              >
                <Text style={styles.usernameButtonText}>{t('profile.chooseYourName')}</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.email}>{user?.email || t('account.noEmailLinked')}</Text>
            
            <View style={styles.providerBadge}>
              <Ionicons 
                name={user?.provider === 'apple' ? 'logo-apple' : 'mail'} 
                size={12} 
                color={dynamicTheme.colors.textSecondary} 
              />
              <Text style={styles.providerText}>
                {t('account.signedInWith', { provider: user?.provider === 'apple' ? t('account.providerApple') : t('account.providerEmail') })}
              </Text>
            </View>
          </View>

          {/* Data Storage */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('account.sectionDataStorage')}</Text>
            <View style={styles.card}>
              <View style={styles.syncRow}>
                <View style={styles.syncIconContainer}>
                  <Ionicons
                    name={isCloudSyncEnabled ? "cloud-done-outline" : "phone-portrait-outline"}
                    size={24}
                    color={isCloudSyncEnabled ? dynamicTheme.colors.goldPrimary : dynamicTheme.colors.textTertiary}
                  />
                </View>
                <View style={styles.syncInfo}>
                  <Text style={styles.syncStatus}>
                    {isCloudSyncEnabled ? t('account.cloudSync') : t('account.localStorage')}
                  </Text>
                  <Text style={styles.syncDetail}>
                    {isCloudSyncEnabled
                      ? t('account.cloudSyncDetail')
                      : t('account.localStorageDetail')}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Account Actions */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleSignOut}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('common.signOut')}
            >
              <Ionicons name="log-out-outline" size={20} color={dynamicTheme.colors.textSecondary} />
              <Text style={styles.actionButtonText}>{t('common.signOut')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('settings.deleteAccountA11y')}
            >
              <Ionicons name="trash-outline" size={20} color={dynamicTheme.colors.error} />
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>{t('settings.deleteAccount')}</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.footer}>
            <Text style={styles.userId}>{t('account.userId', { id: user?.id?.slice(0, 8) })}</Text>
            <Text style={styles.joinedDate}>
              {t('account.joined', { date: new Date(user?.createdAt || Date.now()).toLocaleDateString() })}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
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
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.relaxed,
      paddingBottom: theme.spacing.vast,
    },
    
    // Profile Header
    profileHeader: {
      alignItems: 'center',
      marginBottom: theme.spacing.spacious,
    },
    nameContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.default,
      marginBottom: 4,
    },
    name: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      marginRight: theme.spacing.compact,
    },
    editButton: {
      paddingHorizontal: 8,
      paddingVertical: theme.spacing.tight,
    },
    editButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    username: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldMuted,
    },
    usernameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 4,
      gap: 8,
    },
    editUsernameContainer: {
      width: '100%',
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 4,
    },
    usernameInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      height: 44,
      width: '80%',
    },
    usernameAtSign: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldMuted,
      marginRight: 4,
    },
    usernameInput: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      padding: 0,
    },
    usernameStatusIcon: {
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.bold,
      marginLeft: 8,
    },
    usernameStatusMessage: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      marginTop: 4,
    },
    usernameButton: {
      marginTop: 4,
      marginBottom: 4,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: theme.radius.round,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldMuted, theme.opacity.medium),
    },
    usernameButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
    },
    email: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.default,
    },
    providerBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 10,
      paddingVertical: theme.spacing.tight,
      borderRadius: theme.radius.round,
      gap: 6,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    providerText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textSecondary,
    },
    
    // Edit Mode
    editNameContainer: {
      width: '100%',
      alignItems: 'center',
      marginTop: theme.spacing.default,
    },
    nameInput: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.tight,
      paddingHorizontal: 8,
      minWidth: 200,
      textAlign: 'center',
      marginBottom: theme.spacing.default,
    },
    editActions: {
      flexDirection: 'row',
      gap: theme.spacing.default,
    },
    cancelButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    cancelButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
    },
    saveButton: {
      backgroundColor: theme.colors.goldPrimary,
      paddingHorizontal: 20,
      paddingVertical: 8,
      borderRadius: theme.radius.round,
    },
    saveButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.background,
      fontWeight: theme.typography.fontWeight.bold,
    },
    
    // Sections
    section: {
      marginBottom: theme.spacing.relaxed,
    },
    sectionTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: theme.spacing.compact,
      paddingHorizontal: theme.spacing.tight,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    
    // Sync Status
    syncRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    syncIconContainer: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.round,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.default,
    },
    syncInfo: {
      flex: 1,
    },
    syncStatus: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    syncDetail: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textSecondary,
    },
    
    // Actions
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    actionButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      marginLeft: 8,
    },
    deleteButton: {
      marginTop: theme.spacing.compact,
      borderColor: withOpacity(theme.colors.error, theme.opacity.muted),
    },
    deleteButtonText: {
      color: theme.colors.error,
    },
    
    // Footer
    footer: {
      alignItems: 'center',
      marginTop: theme.spacing.spacious,
    },
    userId: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: 4,
    },
    joinedDate: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
  });
