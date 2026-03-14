import React from 'react';
import { View, Text, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface DividerProps {
  text?: string;
  textStyle?: TextStyle;
  style?: ViewStyle;
}

export function Divider({ text, textStyle, style }: DividerProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  if (!text) {
    return <View style={[styles.line, style]} />;
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.line} />
      <Text style={[styles.text, textStyle]}>{text}</Text>
      <View style={styles.line} />
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: theme.spacing.default,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
    text: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      marginHorizontal: theme.spacing.default,
    },
  });
