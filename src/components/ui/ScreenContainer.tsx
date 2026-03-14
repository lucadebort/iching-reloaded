/**
 * ScreenContainer - Consistent screen wrapper with pre-calculated safe areas
 * 
 * Uses initialWindowMetrics to immediately apply correct safe area padding
 * without waiting for async measurement, preventing layout shifts on first render.
 */

import { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets, initialWindowMetrics } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';

interface ScreenContainerProps {
  children: ReactNode;
  style?: ViewStyle;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

// Use initial metrics for immediate rendering, then live insets once measured
const getInitialTopInset = () => {
  return initialWindowMetrics?.insets.top ?? 0;
};

export function ScreenContainer({ 
  children, 
  style,
  edges = ['top'] 
}: ScreenContainerProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  
  // Use live insets if available, otherwise fall back to initial metrics
  // This prevents the "jump" on first render
  const topInset = insets.top > 0 ? insets.top : getInitialTopInset();
  const bottomInset = insets.bottom > 0 ? insets.bottom : (initialWindowMetrics?.insets.bottom ?? 0);
  const leftInset = insets.left > 0 ? insets.left : (initialWindowMetrics?.insets.left ?? 0);
  const rightInset = insets.right > 0 ? insets.right : (initialWindowMetrics?.insets.right ?? 0);
  
  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: theme.colors.background,
    ...(edges.includes('top') && { paddingTop: topInset }),
    ...(edges.includes('bottom') && { paddingBottom: bottomInset }),
    ...(edges.includes('left') && { paddingLeft: leftInset }),
    ...(edges.includes('right') && { paddingRight: rightInset }),
  };

  return (
    <View style={[containerStyle, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
