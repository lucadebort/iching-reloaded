/**
 * EmptyState Component
 * Reusable empty state component for consistent UX across the app
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon = '☯\uFE0E',
  title,
  subtitle,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  compact = false,
}: EmptyStateProps) {
  const { theme: dynamicTheme } = useTheme();
  const styles = createStyles(dynamicTheme, compact, !!actionLabel);

  return (
    <View style={styles.container} accessibilityRole="text">
      <Text style={styles.icon} accessibilityLabel={icon}>
        {icon}
      </Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle && (
        <Text style={styles.subtitle} accessibilityRole="text">
          {subtitle}
        </Text>
      )}
      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onAction}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionButtonText} numberOfLines={1} adjustsFontSizeToFit>{actionLabel}</Text>
        </TouchableOpacity>
      )}
      {secondaryActionLabel && onSecondaryAction && (
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onSecondaryAction}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={secondaryActionLabel}
        >
          <Text style={styles.secondaryButtonText}>{secondaryActionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme, compact: boolean, hasAction: boolean) =>
  StyleSheet.create({
    container: {
      flex: compact ? 0 : 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.vast,
      paddingVertical: compact ? theme.spacing.relaxed : theme.spacing.vast,
    },
    icon: {
      fontSize: compact ? 48 : 64,
      marginBottom: theme.spacing.default,
      color: theme.colors.goldMuted,
      opacity: 0.3,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: compact ? theme.typography.fontSize.bodyL : theme.typography.fontSize.headlineS,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.tight,
      textAlign: 'center',
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
      marginBottom: hasAction ? theme.spacing.relaxed : 0,
    },
    actionButton: {
      backgroundColor: theme.colors.goldPrimary,
      paddingHorizontal: theme.spacing.relaxed,
      paddingVertical: theme.spacing.default,
      borderRadius: theme.radius.medium,
      marginTop: theme.spacing.default,
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    actionButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.background,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    secondaryButton: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingVertical: theme.spacing.compact,
      marginTop: theme.spacing.tight,
    },
    secondaryButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      textDecorationLine: 'underline',
    },
  });

