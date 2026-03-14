/**
 * OracleBackground - Mystical gradient background for the Oracle experience
 * Theme-aware: dark mode has void→purple, light mode has parchment→shadow
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OracleBackgroundProps {
  children?: React.ReactNode;
}

export function OracleBackground({ children }: OracleBackgroundProps) {
  const { theme, actualMode } = useTheme();
  const isDark = actualMode !== 'light';

  // Dark theme: deep void with subtle purple/gold undertones
  // Light theme: warm parchment with subtle shadow edges
  const gradientColors: [string, string, ...string[]] = isDark
    ? [
        theme.colors.void,           // Near black at top
        '#0a0812',                   // Very dark purple tint
        '#0d0a14',                   // Subtle purple in middle
        theme.colors.void,           // Back to void at bottom
      ]
    : [
        '#f5f0e6',                   // Warm parchment at top
        '#ebe4d4',                   // Slightly darker parchment
        '#e0d6c2',                   // Aged paper tone
        '#d4c9b0',                   // Subtle shadow at bottom
      ];

  // Gold/amber glow in center (more prominent in dark mode)
  const centerGlowColors: [string, string] = isDark
    ? ['rgba(212, 175, 55, 0.08)', 'transparent']  // Subtle gold glow
    : ['rgba(139, 90, 43, 0.06)', 'transparent'];  // Subtle sepia glow

  return (
    <View style={styles.container}>
      {/* Base gradient */}
      <LinearGradient
        colors={gradientColors}
        locations={[0, 0.3, 0.7, 1]}
        style={styles.baseGradient}
      />

      {/* Center radial glow effect (simulated with overlapping linear gradients) */}
      <View style={styles.glowContainer}>
        <LinearGradient
          colors={centerGlowColors}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={styles.glowTop}
        />
        <LinearGradient
          colors={centerGlowColors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.glowBottom}
        />
        <LinearGradient
          colors={centerGlowColors}
          start={{ x: 1, y: 0.5 }}
          end={{ x: 0, y: 0.5 }}
          style={styles.glowLeft}
        />
        <LinearGradient
          colors={centerGlowColors}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.glowRight}
        />
      </View>

      {/* Vignette effect - darkens edges */}
      {isDark && (
        <>
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.3, y: 0.3 }}
            style={styles.vignetteTopLeft}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent']}
            start={{ x: 1, y: 0 }}
            end={{ x: 0.7, y: 0.3 }}
            style={styles.vignetteTopRight}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            start={{ x: 0, y: 1 }}
            end={{ x: 0.3, y: 0.7 }}
            style={styles.vignetteBottomLeft}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            start={{ x: 1, y: 1 }}
            end={{ x: 0.7, y: 0.7 }}
            style={styles.vignetteBottomRight}
          />
        </>
      )}

      {/* Content */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  baseGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  glowContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.5,
  },
  glowBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.5,
  },
  glowLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: SCREEN_WIDTH * 0.5,
  },
  glowRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: SCREEN_WIDTH * 0.5,
  },
  vignetteTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_HEIGHT * 0.4,
  },
  vignetteTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_HEIGHT * 0.4,
  },
  vignetteBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_HEIGHT * 0.4,
  },
  vignetteBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_HEIGHT * 0.4,
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});
