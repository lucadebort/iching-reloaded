/**
 * Theme Configuration - Native Optimized
 * Design tokens adapted for React Native with OLED optimization
 */

import { Platform } from 'react-native';
import { darkColors, type ColorPalette } from './colors';

// Create theme with custom colors (for dynamic theming)
export const createTheme = (colors: ColorPalette) => ({
  colors: {
    // Foundation - from color palette
    background: colors.background,
    surface: colors.surface,
    surfaceElevated: colors.surfaceElevated,
    border: colors.border,

    // Backwards compatibility
    void: colors.background, // Alias for background

    // Gold Spectrum
    goldPrimary: colors.goldPrimary,
    goldLight: colors.goldLight,
    goldMuted: colors.goldMuted,
    goldDark: colors.goldDark,
    goldGlow: colors.goldGlow,

    // Text
    textPrimary: colors.textPrimary,
    textSecondary: colors.textSecondary,
    textTertiary: colors.textTertiary,

    // Grays
    gray900: colors.gray900,
    gray700: colors.gray700,
    gray600: colors.gray600,
    gray500: colors.gray500,
    gray400: colors.gray400,
    gray300: colors.gray300,
    gray200: colors.gray200,
    gray100: colors.gray100,

    // Ethereal (Accent)
    etherealBlue: colors.etherealBlue,
    etherealIndigo: colors.etherealIndigo,
    etherealViolet: colors.etherealViolet,

    // Semantic
    success: colors.success,
    warning: colors.warning,
    error: colors.error,

    // Quality (spaced repetition ratings)
    qualityAgain: colors.qualityAgain,
    qualityHard: colors.qualityHard,
    qualityGood: colors.qualityGood,
    qualityEasy: colors.qualityEasy,
  },

  // Opacity scale for consistent alpha values
  opacity: {
    none: 0,          // Fully transparent
    faint: 0.04,      // Barely visible tint
    subtle: 0.08,     // Subtle overlay / border
    light: 0.12,      // Light background tint
    muted: 0.19,      // Muted border / accent
    medium: 0.25,     // Medium emphasis
    moderate: 0.31,   // Moderate emphasis
    strong: 0.50,     // Strong overlay
    prominent: 0.80,  // Prominent overlay
    intense: 0.90,    // Near-opaque
    full: 1,          // Fully opaque
  },

  // Native Typography - Platform-specific
  typography: {
    fontFamily: {
      // iOS native fonts
      iosSerif: 'New York',
      iosSans: 'SF Pro Text',
      iosDisplay: 'SF Pro Display',

      // Android native fonts
      androidSerif: 'Inter',
      androidSans: 'Inter',

      // Fallback for both
      serif: Platform.select({
        ios: 'New York',
        android: 'Inter',
        default: 'Georgia',
      }) as string,
      sans: Platform.select({
        ios: 'SF Pro Text',
        android: 'Inter',
        default: 'System',
      }) as string,
      display: Platform.select({
        ios: 'SF Pro Display',
        android: 'Inter',
        default: 'System',
      }) as string,
    },

    fontSize: {
      // Display
      displayXXL: 96,
      displayXL: 72,

      // Headline
      headlineL: 48,
      headlineM: 32,
      headlineS: 24,

      // Body
      bodyL: 18,
      bodyM: 16,
      bodyS: 14,

      // Detail
      detailM: 12,
      detailS: 10,
    },

    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.625,
      loose: 1.8,
    },

    letterSpacing: {
      tight: -0.5,
      normal: 0,
      wide: 0.5,
      wider: 1,
      widest: 2,
      ultra: 4,
      extreme: 6,
      ritual: 8,
    },

    fontWeight: {
      light: '300' as const,
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '900' as const,
    },
  },

  spacing: {
    tight: 4,
    compact: 8,
    default: 16,
    relaxed: 24,
    loose: 32,
    spacious: 48,
    vast: 64,
  },

  // Touch targets - Platform guidelines
  touchTarget: {
    min: Platform.select({
      ios: 44, // iOS HIG minimum
      android: 48, // Material Design minimum
      default: 44,
    }) as number,
  },

  radius: {
    none: 0,
    subtle: 2,
    small: 4,
    medium: 8,
    large: 16,
    xl: 24,
    round: 9999,
  },

  // Native Animation Durations (in milliseconds)
  duration: {
    instant: 150,
    fast: 300,
    moderate: 500,
    slow: 800,
    ritual: 1200,
    breathIn: 3600,
    breathHold: 1200,
    breathOut: 4800,
  },

  // Easing curves for Reanimated
  easing: {
    ui: [0.4, 0, 0.2, 1] as const,
    mystical: [0.16, 1, 0.3, 1] as const,
    spring: { damping: 15, stiffness: 150 },
  },

  // Shadows - Minimal for performance
  shadow: {
    none: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: colors.goldPrimary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: colors.goldPrimary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: colors.goldPrimary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
  },

  // Elevation via borders (better performance than shadows)
  elevation: {
    level1: {
      borderColor: colors.border,
      borderWidth: 1,
    },
    level2: {
      borderColor: 'rgba(255,255,255,0.12)',
      borderWidth: 1,
    },
    level3: {
      borderColor: 'rgba(255,255,255,0.16)',
      borderWidth: 1,
    },
  },

  zIndex: {
    base: 0,
    dropdown: 10,
    sticky: 20,
    overlay: 30,
    modal: 40,
    toast: 50,
  },
});

// Default theme (dark mode) for backwards compatibility
export const theme = createTheme(darkColors);

// Type exports
export type Theme = typeof theme;
export type Colors = typeof theme.colors;
export type Spacing = typeof theme.spacing;
export type Opacity = typeof theme.opacity;
export type Duration = typeof theme.duration;

// Utility: Add opacity to hex color
export const withOpacity = (color: string, opacity: number): string => {
  const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0');
  return `${color}${alpha}`;
};

// Utility: Convert ms to seconds for animation libraries
export const toSeconds = (ms: number): number => ms / 1000;
