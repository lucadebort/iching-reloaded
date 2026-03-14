/**
 * Theme Context - Dynamic theme switching with auto-detection
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { getUserPreferences, saveUserPreferences, UserPreferences } from '../lib/storage';
import { lightColors, darkColors, trueBlackColors, ColorPalette } from '../design/colors';
import { createTheme, type Theme } from '../design/theme';
import { logger } from '../utils/logger';

type ThemeMode = 'light' | 'dark' | 'trueBlack' | 'auto';

interface ThemeContextValue {
  colors: ColorPalette;
  theme: Theme; // Full theme object with all tokens
  mode: ThemeMode;
  actualMode: 'light' | 'dark' | 'trueBlack'; // The actual resolved mode
  setTheme: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

const getColorPalette = (mode: 'light' | 'dark' | 'trueBlack'): ColorPalette => {
  switch (mode) {
    case 'light':
      return lightColors;
    case 'dark':
      return darkColors;
    case 'trueBlack':
      return trueBlackColors;
    default:
      return darkColors;
  }
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme(); // 'light' | 'dark' | null
  const [mode, setMode] = useState<ThemeMode>('auto');
  const [isLoading, setIsLoading] = useState(true);

  // Resolve the actual mode based on user preference and system setting
  const resolveActualMode = (userMode: ThemeMode): 'light' | 'dark' | 'trueBlack' => {
    if (userMode === 'auto') {
      // Follow system preference
      return systemColorScheme === 'light' ? 'light' : 'dark';
    }
    return userMode;
  };

  const actualMode = resolveActualMode(mode);
  const colors = getColorPalette(actualMode);
  const themeObject = createTheme(colors);

  // Load user preference on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const prefs = await getUserPreferences();
        setMode(prefs.theme);
      } catch (error) {
        logger.error('Failed to load theme preference:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, []);


  const setTheme = async (newMode: ThemeMode) => {
    try {
      const prefs = await getUserPreferences();
      await saveUserPreferences({ ...prefs, theme: newMode });
      setMode(newMode);
    } catch (error) {
      logger.error('Failed to save theme preference:', error);
      throw error;
    }
  };

  // Don't render children until preferences are loaded
  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ colors, theme: themeObject, mode, actualMode, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
