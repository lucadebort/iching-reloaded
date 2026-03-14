import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { ProfileButton } from './ProfileButton';

interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  onInfoPress?: () => void;
  infoAccessibilityLabel?: string;
}

export function ScreenHeader({ title, subtitle, onInfoPress, infoAccessibilityLabel }: ScreenHeaderProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>
        {onInfoPress ? (
          <TouchableOpacity
            style={styles.subtitleRow}
            onPress={onInfoPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={infoAccessibilityLabel}
          >
            <Text style={styles.subtitleText} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{subtitle}</Text>
            <Ionicons
              name="information-circle-outline"
              size={14}
              color={theme.colors.textTertiary}
            />
          </TouchableOpacity>
        ) : (
          <Text style={[styles.subtitleText, styles.subtitleSpacing]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{subtitle}</Text>
        )}
      </View>
      <View style={styles.avatarWrapper}>
        <ProfileButton />
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.relaxed,
      paddingBottom: theme.spacing.compact,
    },
    titleContainer: {
      flex: 1,
      marginRight: theme.spacing.compact,
    },
    avatarWrapper: {
      marginTop: 6,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      color: theme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    subtitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.tight,
      marginTop: theme.spacing.tight,
    },
    subtitleText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
      textTransform: 'uppercase',
    },
    subtitleSpacing: {
      marginTop: theme.spacing.tight,
    },
  });
