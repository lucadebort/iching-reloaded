import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface StatsRowProps {
  items: Array<{ value: string | number; label: string }>;
}

export function StatsRow({ items }: StatsRowProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {index > 0 && <View style={styles.divider} />}
            <View style={styles.item}>
              <Text style={styles.value}>{item.value}</Text>
              <Text style={styles.label}>{item.label}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.default,
    },
    row: {
      flexDirection: 'row',
    },
    item: {
      flex: 1,
      alignItems: 'center',
    },
    value: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.tight,
    },
    label: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
    },
    divider: {
      width: 1,
      backgroundColor: theme.colors.border,
    },
  });
