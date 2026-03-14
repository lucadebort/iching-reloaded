/**
 * Accessibility Utilities
 * Provides helper functions for accessibility features
 */

import { Platform } from 'react-native';

/**
 * Get accessibility props for text that should scale with system font size
 */
export function getAccessibleTextProps() {
  return {
    allowFontScaling: true,
    maxFontSizeMultiplier: 1.3, // Prevent text from becoming too large
  };
}

/**
 * Get accessibility props for fixed-size UI elements
 */
export function getAccessibleFixedProps() {
  return {
    allowFontScaling: false, // Keep UI elements at fixed size
  };
}

/**
 * Create accessibility label for hexagram
 */
export function getHexagramAccessibilityLabel(
  number: number,
  name?: string,
  chinese?: string,
  changingLines?: number[]
): string {
  const parts = [`Hexagram ${number}`];
  if (name) parts.push(name);
  if (chinese) parts.push(chinese);
  if (changingLines && changingLines.length > 0) {
    parts.push(`${changingLines.length} changing line${changingLines.length > 1 ? 's' : ''}`);
  }
  return parts.join(', ');
}

/**
 * Check if device supports accessibility features
 */
export function supportsAccessibility(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

