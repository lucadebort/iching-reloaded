/**
 * FriendCard — Profile avatar left, hexagram info right
 */

import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { withOpacity } from '../../design/theme';
import { HexagramVisual } from '../hexagram/HexagramVisual';
import { getHexagramSummary } from '../../lib/hexagram-loader';

interface FriendCardProps {
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  hexagramNumber: number | null;
  hexagramName: string | null;
  hexagramChinese: string | null;
  hexagramSymbol: string | null;
  lastReadingAt: string | null;
  onPress?: () => void;
}

export function FriendCard({
  username,
  displayName,
  avatarUrl,
  hexagramNumber,
  hexagramName,
  hexagramChinese,
  hexagramSymbol,
  lastReadingAt,
  onPress,
}: FriendCardProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const hasReading = hexagramNumber != null;
  const name = displayName || username || '?';

  // Get initials from display name
  const initials = useMemo(() => {
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [name]);

  // Get pinyin from hexagram number
  const pinyin = hexagramNumber
    ? getHexagramSummary(hexagramNumber)?.pinyin
    : null;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
      accessibilityLabel={`${name}, ${hasReading ? hexagramName : t('profile.friendNoReadingYet')}`}
      accessibilityRole="button"
    >
      {/* Left: avatar */}
      <View style={styles.avatar}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.avatarText}>{initials}</Text>
        )}
      </View>

      {/* Center: name + username */}
      <View style={styles.info}>
        <Text style={styles.displayName} numberOfLines={1}>{name}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>@{username || '?'}</Text>
      </View>

      {/* Right: hexagram block */}
      {hasReading ? (
        <View style={styles.hexagramBlock}>
          <View style={styles.hexagramMeta}>
            <Text style={styles.hexagramNumber}>{hexagramNumber}</Text>
            <Text style={styles.hexagramChinese}>{hexagramChinese}</Text>
            {pinyin && <Text style={styles.hexagramPinyin}>{pinyin}</Text>}
          </View>
          <HexagramVisual hexagramNumber={hexagramNumber} size="tiny" />
        </View>
      ) : (
        <Text style={styles.emptyHint}>☯︎</Text>
      )}
    </TouchableOpacity>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.default,
      gap: theme.spacing.default,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.light),
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.medium),
      overflow: 'hidden',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    avatarText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: 16,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    info: {
      flex: 1,
      gap: 2,
    },
    displayName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textPrimary,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },
    hexagramBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    hexagramMeta: {
      alignItems: 'flex-end',
    },
    hexagramNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    hexagramChinese: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldMuted,
      lineHeight: theme.typography.fontSize.bodyM * 1.2,
    },
    hexagramPinyin: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,

    },
    emptyHint: {
      fontSize: 24,
      color: theme.colors.textTertiary,
      opacity: 0.3,
    },
  });
