import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme, withOpacity } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';

// Base tab bar height without safe area
const TAB_BAR_HEIGHT = 64;

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { theme: dynamicTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabCount = state.routes.length;

  const styles = useMemo(() => createStyles(dynamicTheme, tabCount), [dynamicTheme, tabCount]);

  // Use a consistent bottom padding - fallback to theme.spacing.compact if no insets
  // On iOS with Face ID, insets.bottom is typically ~34
  const bottomPadding = insets.bottom > 0 ? insets.bottom : theme.spacing.compact;

  // Memoize press handler factory
  const createOnPress = useCallback((routeName: string, routeKey: string, isFocused: boolean) => {
    return () => {
      haptics.selection();

      const event = navigation.emit({
        type: 'tabPress',
        target: routeKey,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(routeName);
      }
    };
  }, [navigation]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: bottomPadding,
          height: TAB_BAR_HEIGHT + bottomPadding,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.title || route.name;
        const isFocused = state.index === index;

        const onPress = createOnPress(route.name, route.key, isFocused);

        return (
          <TouchableOpacity
            key={route.key}
            activeOpacity={1} // Disable opacity change to prevent "heartbeat" jitter
            onPress={onPress}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isFocused }}
          >
            <View
              style={[
                styles.indicator,
                isFocused && styles.indicatorActive,
              ]}
            />
            <Text
              style={[
                styles.label,
                isFocused && styles.labelActive,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={1.2}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme, tabCount: number) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: withOpacity(theme.colors.surface, 0.95),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: theme.spacing.compact,
  },
  indicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginBottom: theme.spacing.tight,
  },
  indicatorActive: {
    backgroundColor: theme.colors.goldPrimary,
  },
  label: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: tabCount >= 5 ? theme.typography.fontSize.detailS : theme.typography.fontSize.detailM,
    letterSpacing: tabCount >= 5 ? theme.typography.letterSpacing.normal : theme.typography.letterSpacing.wide,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    textAlign: 'center',
    fontWeight: theme.typography.fontWeight.regular,
  },
  labelActive: {
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.regular,
  },
});
