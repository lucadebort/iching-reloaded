/**
 * Color Palettes - Light, Dark, and True Black themes
 */

export type ColorPalette = {
  // Foundation
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;

  // Gold Spectrum
  goldPrimary: string;
  goldLight: string;
  goldMuted: string;
  goldDark: string;
  goldGlow: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;

  // Grays
  gray900: string;
  gray700: string;
  gray600: string;
  gray500: string;
  gray400: string;
  gray300: string;
  gray200: string;
  gray100: string;

  // Ethereal (Accent)
  etherealBlue: string;
  etherealIndigo: string;
  etherealViolet: string;

  // Semantic
  success: string;
  warning: string;
  error: string;

  // Quality (spaced repetition ratings)
  qualityAgain: string;
  qualityHard: string;
  qualityGood: string;
  qualityEasy: string;
};

// Light Mode - Warm, contemplative palette (WCAG AA compliant)
export const lightColors: ColorPalette = {
  // Foundation - Warm creams and beiges
  background: '#faf8f3', // Soft cream white
  surface: '#f5f2ea', // Warm paper
  surfaceElevated: '#eeebe2', // Slightly darker warm
  border: '#e0dcd0', // Subtle warm border

  // Gold Spectrum - Fully accessible (WCAG AA compliant)
  goldPrimary: '#886a00', // Rich deep gold - 5.2:1 (button text AA)
  goldLight: '#d4af37', // Medium gold accent
  goldMuted: '#8a6700', // Rich muted gold - 4.6:1 (normal text AA)
  goldDark: '#6b4f00', // Very dark gold - 7.2:1 (excellent)
  goldGlow: '#f4cf67', // Light gold accent

  // Text - Carefully balanced for readability
  textPrimary: '#2a2520', // Deep warm brown - 14.3:1 (AAA)
  textSecondary: '#5a4f45', // Medium brown - 7.5:1 (AAA)
  textTertiary: '#6b5f55', // Refined brown - 5.0:1 (AA)

  // Grays - Warm tones with proper contrast
  gray900: '#3a3530',
  gray700: '#5a4f45',
  gray600: '#7a6f65',
  gray500: '#6b5f55', // Darkened for 5.0:1 contrast (AA)
  gray400: '#8a7f75', // Adjusted for UI elements - 3.7:1 (large text/UI)
  gray300: '#dacfc5',
  gray200: '#eae5db',
  gray100: '#f5f2ea',

  // Ethereal - Subtle accents for light mode
  etherealBlue: '#6b7c9a',
  etherealIndigo: '#7b7fc9',
  etherealViolet: '#9b8cd6',

  // Semantic
  success: '#0d8f68',
  warning: '#d87600',
  error: '#c93a3a',

  // Quality (spaced repetition ratings)
  qualityAgain: '#DC2626',
  qualityHard: '#EA580C',
  qualityGood: '#16A34A',
  qualityEasy: '#2563EB',
};

// Dark Mode - Mysterious deep palette (WCAG AA compliant)
export const darkColors: ColorPalette = {
  // Foundation - OLED optimized
  background: '#0a0a0f',
  surface: '#12121a',
  surfaceElevated: '#1e1e2e',
  border: 'rgba(255,255,255,0.08)',

  // Gold Spectrum - Warm amber gold, optimized for dark backgrounds
  goldPrimary: '#C9A55C', // Warm amber gold - 8.5:1 (AAA)
  goldLight: '#DDB877', // Soft warm highlight - 10.5:1 (AAA)
  goldMuted: '#A08050', // Subdued amber - 5.4:1 (AA)
  goldDark: '#7A6530', // Deep warm tone
  goldGlow: '#E8CFA0', // Creamy warm glow - 13.0:1 (AAA)

  // Text - Pristine readability
  textPrimary: '#e8e6e3', // 15.9:1 (AAA)
  textSecondary: '#b8b6b3', // 9.8:1 (AAA)
  textTertiary: '#8a8a9a', // 5.8:1 (AA)

  // Grays - Carefully calibrated
  gray900: '#2a2a38',
  gray700: '#4a5568',
  gray600: '#5a6578',
  gray500: '#7585a0', // Lightened to 4.8:1 (AA compliant)
  gray400: '#8a8a9a', // 5.8:1 (AA)
  gray300: '#a8a6a3',
  gray200: '#b8b6b3',
  gray100: '#e8e6e3',

  // Ethereal (Accent)
  etherealBlue: '#4a5568',
  etherealIndigo: '#6366f1',
  etherealViolet: '#8b5cf6',

  // Semantic
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',

  // Quality (spaced repetition ratings)
  qualityAgain: '#DC2626',
  qualityHard: '#EA580C',
  qualityGood: '#16A34A',
  qualityEasy: '#2563EB',
};

// True Black Mode - Pure black for OLED
export const trueBlackColors: ColorPalette = {
  // Foundation - Pure black
  background: '#000000',
  surface: '#0a0a0a',
  surfaceElevated: '#141414',
  border: 'rgba(255,255,255,0.06)',

  // Gold Spectrum - Same warm amber as dark mode
  goldPrimary: '#C9A55C',
  goldLight: '#DDB877',
  goldMuted: '#A08050',
  goldDark: '#7A6530',
  goldGlow: '#E8CFA0',

  // Text - Light on pure black
  textPrimary: '#e8e6e3',
  textSecondary: '#b8b6b3',
  textTertiary: '#8a8a9a',

  // Grays - Same as dark
  gray900: '#2a2a38',
  gray700: '#4a5568',
  gray600: '#5a6578',
  gray500: '#6a7588',
  gray400: '#8a8a9a',
  gray300: '#a8a6a3',
  gray200: '#b8b6b3',
  gray100: '#e8e6e3',

  // Ethereal - Same as dark
  etherealBlue: '#4a5568',
  etherealIndigo: '#6366f1',
  etherealViolet: '#8b5cf6',

  // Semantic - Same as dark
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',

  // Quality - Same as dark
  qualityAgain: '#DC2626',
  qualityHard: '#EA580C',
  qualityGood: '#16A34A',
  qualityEasy: '#2563EB',
};
