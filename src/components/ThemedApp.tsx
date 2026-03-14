/**
 * Themed App Wrapper - Provides dynamic status bar and navigation theme
 */

import { ReactNode, useEffect } from 'react';
import { Appearance } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { NavigationContainer, DefaultTheme, LinkingOptions } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';

interface ThemedAppProps {
  children: ReactNode;
  linking?: LinkingOptions<any>;
}

export const ThemedApp = ({ children, linking }: ThemedAppProps) => {
  const { theme, actualMode, mode } = useTheme();

  // Sync iOS trait collection with app theme to prevent anti-aliasing
  // fringe on rounded corners when system theme differs from app theme.
  // In 'auto' mode, reset to null so useColorScheme() stays reactive to OS changes.
  useEffect(() => {
    if (mode === 'auto') {
      Appearance.setColorScheme(null);
    } else {
      Appearance.setColorScheme(actualMode === 'light' ? 'light' : 'dark');
    }
    SystemUI.setBackgroundColorAsync(theme.colors.background);
  }, [actualMode, mode, theme.colors.background]);

  // Dynamic navigation theme based on current colors
  const navigationTheme = {
    ...DefaultTheme,
    dark: actualMode !== 'light',
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.goldPrimary,
      background: theme.colors.background,
      card: theme.colors.surfaceElevated,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
      notification: theme.colors.goldLight,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme} linking={linking}>
      <StatusBar style={actualMode === 'light' ? 'dark' : 'light'} />
      {children}
    </NavigationContainer>
  );
};
