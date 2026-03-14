import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

interface ButtonProps {
  variant: 'primary' | 'secondary' | 'tertiary' | 'danger';
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  adjustsFontSizeToFit?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Button({
  variant,
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  adjustsFontSizeToFit = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const variantContainers = {
    primary: styles.primaryContainer,
    secondary: styles.secondaryContainer,
    tertiary: styles.tertiaryContainer,
    danger: styles.dangerContainer,
  };

  const variantTexts = {
    primary: styles.primaryText,
    secondary: styles.secondaryText,
    tertiary: styles.tertiaryText,
    danger: styles.dangerText,
  };

  const containerStyle = [
    styles.base,
    variantContainers[variant],
    disabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.baseText,
    variantTexts[variant],
  ];

  const iconColor =
    variant === 'primary' ? theme.colors.background
    : variant === 'danger' ? theme.colors.error
    : variant === 'secondary' ? theme.colors.textPrimary
    : theme.colors.textTertiary;

  const loaderColor =
    variant === 'primary' ? theme.colors.background : theme.colors.textTertiary;

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
    >
      {loading ? (
        <ActivityIndicator color={loaderColor} size="small" />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={iconColor} />}
          <Text
            style={textStyle}
            numberOfLines={adjustsFontSizeToFit ? 1 : undefined}
            adjustsFontSizeToFit={adjustsFontSizeToFit}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.tight,
      borderRadius: theme.radius.medium,
      width: '100%',
    },
    baseText: {
      fontFamily: theme.typography.fontFamily.sans,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    disabled: {
      opacity: 0.4,
    },

    // Primary
    primaryContainer: {
      backgroundColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.vast,
      ...theme.shadow.md,
    },
    primaryText: {
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
    },

    // Secondary
    secondaryContainer: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed,
    },
    secondaryText: {
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },

    // Tertiary
    tertiaryContainer: {
      backgroundColor: 'transparent',
      paddingVertical: theme.spacing.default,
    },
    tertiaryText: {
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },

    // Danger
    dangerContainer: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.error,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed,
    },
    dangerText: {
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.error,
    },
  });
