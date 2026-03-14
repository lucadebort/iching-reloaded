import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Animated,
  StyleSheet,
  type ViewStyle,
  type LayoutChangeEvent,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

export interface TabItem {
  /** Tab key/value */
  key: string;
  /** Tab label */
  label: string;
  /** Tab icon */
  icon?: React.ReactNode;
  /** Badge count */
  badge?: number;
  /** Disabled state */
  disabled?: boolean;
}

export interface TabsProps {
  /** Tab items */
  tabs: TabItem[];
  /** Currently selected tab key */
  value: string;
  /** Change handler */
  onValueChange: (value: string) => void;
  /** Scrollable tabs */
  scrollable?: boolean;
  /** Full width tabs */
  fullWidth?: boolean;
  /** Custom style overrides */
  style?: ViewStyle;
  /** Accessibility label */
  accessibilityLabel?: string;
}

/**
 * Tabs - Horizontal tab navigation
 */
export function Tabs({
  tabs,
  value,
  onValueChange,
  scrollable = false,
  fullWidth = false,
  style,
  accessibilityLabel = 'Tabs',
}: TabsProps) {
  const { theme } = useTheme();
  const indicatorPosition = useRef(new Animated.Value(0)).current;
  const indicatorWidth = useRef(new Animated.Value(0)).current;
  const [tabLayouts, setTabLayouts] = useState<{ [key: string]: { x: number; width: number } }>({});

  useEffect(() => {
    const layout = tabLayouts[value];
    if (layout) {
      Animated.parallel([
        Animated.timing(indicatorPosition, {
          toValue: layout.x,
          useNativeDriver: false,
          duration: 200,
        }),
        Animated.timing(indicatorWidth, {
          toValue: layout.width,
          useNativeDriver: false,
          duration: 200,
        }),
      ]).start();
    }
  }, [value, tabLayouts, indicatorPosition, indicatorWidth]);

  const handleTabLayout = (key: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setTabLayouts((prev) => ({
      ...prev,
      [key]: { x, width },
    }));
  };

  const styles = createStyles(theme);

  const TabContent = (
    <View style={[styles.container, fullWidth && styles.containerFullWidth]}>
      {tabs.map((tab) => {
        const isSelected = value === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => !tab.disabled && onValueChange(tab.key)}
            onLayout={handleTabLayout(tab.key)}
            style={[
              styles.tab,
              fullWidth && styles.tabFullWidth,
              tab.disabled && styles.tabDisabled,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected, disabled: tab.disabled }}
            accessibilityLabel={tab.label}
          >
            <View style={styles.tabContent}>
              {tab.icon && <View style={styles.iconContainer}>{tab.icon}</View>}
              <Text
                style={[
                  styles.label,
                  isSelected && styles.labelSelected,
                  tab.disabled && styles.labelDisabled,
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                {tab.label}
              </Text>
              {tab.badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText} maxFontSizeMultiplier={1}>
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      
      {/* Animated Indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            width: indicatorWidth,
            transform: [{ translateX: indicatorPosition }]
          },
        ]}
      />
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContainer, style]}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="tablist"
      >
        {TabContent}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.root, style]} accessibilityLabel={accessibilityLabel} accessibilityRole="tablist">
      {TabContent}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    root: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    scrollContainer: {
      paddingHorizontal: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    containerFullWidth: {
      width: '100%',
    },
    tab: {
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.default,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 60,
    },
    tabFullWidth: {
      flex: 1,
    },
    tabDisabled: {
      opacity: 0.5,
    },
    tabContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
    },
    iconContainer: {
      marginRight: theme.spacing.compact,
    },
    label: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textSecondary,
    },
    labelSelected: {
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    labelDisabled: {
      color: theme.colors.textTertiary,
    },
    badge: {
      backgroundColor: theme.colors.error,
      borderRadius: theme.radius.round,
      paddingHorizontal: 6,
      paddingVertical: 2,
      marginLeft: theme.spacing.compact,
    },
    badgeText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.bold,
    },
    indicator: {
      position: 'absolute',
      bottom: 0,
      height: 2,
      backgroundColor: theme.colors.goldPrimary,
      borderTopLeftRadius: 2,
      borderTopRightRadius: 2,
    },
  });
