import React from 'react';
import { View, Text, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface TextProps {
  children: React.ReactNode;
  style?: TextStyle;
}

interface ViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function InfoParagraph({ children, style }: TextProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return <Text style={[styles.paragraph, style]}>{children}</Text>;
}

export function InfoSubheading({ children, style }: TextProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return <Text style={[styles.subheading, style]}>{children}</Text>;
}

export function InfoLabel({ children, style }: TextProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function InfoBulletList({ children, style }: ViewProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return <View style={[styles.bulletList, style]}>{children}</View>;
}

export function InfoBullet({ prefix, children, style }: TextProps & { prefix: string }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return (
    <Text style={[styles.bullet, style]}>
      {'·  '}<Text style={styles.bulletBold}>{prefix}</Text>{' — '}{children}
    </Text>
  );
}

export function IllustrationContainer({ children, style }: ViewProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  return <View style={[styles.illustration, style]}>{children}</View>;
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    paragraph: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
      marginBottom: theme.spacing.default,
    },
    subheading: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldPrimary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wide,
      marginTop: theme.spacing.compact,
      marginBottom: theme.spacing.compact,
    },
    label: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,

      marginBottom: theme.spacing.compact,
    },
    bulletList: {
      marginBottom: theme.spacing.default,
      gap: theme.spacing.tight,
    },
    bullet: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
      paddingLeft: theme.spacing.compact,
    },
    bulletBold: {
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textPrimary,
    },
    illustration: {
      alignItems: 'center',
      marginBottom: theme.spacing.relaxed,
    },
  });
