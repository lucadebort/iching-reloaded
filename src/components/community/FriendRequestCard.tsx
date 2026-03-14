/**
 * FriendRequestCard — "A seeker wishes to walk with you"
 */

import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';

interface FriendRequestCardProps {
  requestId: string;
  username: string | null;
  displayName: string | null;
  onAccept: (requestId: string) => Promise<void>;
  onDecline: (requestId: string) => Promise<void>;
}

export function FriendRequestCard({
  requestId,
  username,
  displayName,
  onAccept,
  onDecline,
}: FriendRequestCardProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAccept = async () => {
    haptics.success();
    setIsLoading(true);
    await onAccept(requestId);
  };

  const handleDecline = async () => {
    haptics.selection();
    setIsLoading(true);
    await onDecline(requestId);
  };

  return (
    <View style={styles.container}>
      <View style={styles.textSection}>
        <Text style={styles.message}>{t('profile.friendRequestMessage')}</Text>
        <Text style={styles.username}>@{username || '?'}</Text>
      </View>
      {isLoading ? (
        <ActivityIndicator size="small" color={theme.colors.goldMuted} />
      ) : (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleAccept}
            activeOpacity={0.7}
          >
            <Text style={styles.acceptText}>{t('profile.friendRequestAccept')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.declineButton}
            onPress={handleDecline}
            activeOpacity={0.7}
          >
            <Text style={styles.declineText}>{t('profile.friendRequestDecline')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldMuted, theme.opacity.muted),
      padding: theme.spacing.default,
    },
    textSection: {
      flex: 1,
    },
    message: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      marginBottom: 2,
    },
    username: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
    actions: {
      flexDirection: 'row',
      gap: theme.spacing.compact,
    },
    acceptButton: {
      backgroundColor: theme.colors.goldPrimary,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: theme.radius.round,
    },
    acceptText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
    },
    declineButton: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: theme.radius.round,
    },
    declineText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
  });
