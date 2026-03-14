/**
 * AddFriendScreen — Find fellow seekers
 * Username search + share invite link
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import type { RootStackParamList } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { haptics } from '../../design/haptics';
import { UsernameSearch } from '../../components/community/UsernameSearch';
import { Divider } from '../../components/ui/Divider';

export default function AddFriendScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'AddFriend'>>();
  const inviteUsername = route.params?.inviteUsername;
  const { theme } = useTheme();
  const { user, hasUsername } = useAuth();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleShare = useCallback(async () => {
    if (!user?.username) return;
    haptics.selection();

    try {
      await Share.share({
        message: t('profile.friendsShareMessage', { username: user.username }),
      });
    } catch {
      // User cancelled or share failed silently
    }
  }, [user?.username, t]);

  const handleRequestSent = useCallback(() => {
    // Could show a toast — for now haptics handles it in UsernameSearch
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.bottom : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('profile.friendsAddTitle')}</Text>
          <TouchableOpacity
            onPress={() => { haptics.selection(); navigation.goBack(); }}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>{t('profile.friendsDone')}</Text>
          </TouchableOpacity>
        </View>

        {/* Search section */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionLabel}>{t('profile.friendsSearchByUsername')}</Text>
          <UsernameSearch onRequestSent={handleRequestSent} initialQuery={inviteUsername} />
        </View>

        {/* Invite link section — anchored to bottom, above keyboard */}
        {hasUsername && (
          <View style={[styles.inviteSection, { paddingBottom: Math.max(insets.bottom, theme.spacing.spacious) }]}>
            <Divider text={t('profile.friendsOr')} />

            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleShare}
              activeOpacity={0.8}
            >
              <Text style={styles.shareButtonText}>{t('profile.friendsSharePath')}</Text>
            </TouchableOpacity>
            <Text style={styles.shareHint}>
              {t('profile.friendsShareHint')}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    flex: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.compact,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      fontWeight: theme.typography.fontWeight.light,
      color: theme.colors.textPrimary,
      flex: 1,
    },
    closeButton: {
      padding: theme.spacing.compact,
      flexShrink: 0,
    },
    closeText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    searchSection: {
      flex: 1,
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.default,
    },
    sectionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      letterSpacing: theme.typography.letterSpacing.wide,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    inviteSection: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.relaxed,
    },
    shareButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.default,
      borderRadius: theme.radius.medium,
      alignItems: 'center',
    },
    shareButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    shareHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.compact,
      marginBottom: theme.spacing.default,
    },
  });
