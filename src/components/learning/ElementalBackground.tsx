/**
 * Elemental Background
 * Visual manifestation of the eight primal forces during trigram drawing
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface ElementalBackgroundProps {
  /** The trigram being drawn (binary format like "111" for Heaven) */
  trigram: string | null;
  /** Drawing progress (0-1, where 0.33 = 1 line, 0.66 = 2 lines, 1 = complete) */
  progress: number;
}

/**
 * Map trigram binaries to their elemental essences
 */
const TRIGRAM_ELEMENTS = {
  '111': 'heaven',  // ☰ Ch'ien - The Father
  '000': 'earth',   // ☷ K'un - The Mother
  '010': 'water',   // ☵ K'an - The Abyssal
  '101': 'fire',    // ☲ Li - The Clinging
  '001': 'thunder', // ☳ Chên - The Arousing
  '011': 'wind',    // ☴ Sun - The Gentle
  '100': 'mountain',// ☶ Kên - Keeping Still
  '110': 'lake',    // ☱ Tui - The Joyous
} as const;

/**
 * Elemental color palettes
 */
const ELEMENT_COLORS = {
  heaven: {
    gradient: ['rgba(255, 215, 0, 0.15)', 'rgba(255, 215, 0, 0.05)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(255, 215, 0, 0.4)',
  },
  earth: {
    gradient: ['rgba(101, 67, 33, 0.2)', 'rgba(61, 43, 31, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(101, 67, 33, 0.3)',
  },
  water: {
    gradient: ['rgba(25, 55, 109, 0.25)', 'rgba(15, 76, 129, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(65, 105, 225, 0.4)',
  },
  fire: {
    gradient: ['rgba(255, 69, 0, 0.2)', 'rgba(255, 140, 0, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(255, 99, 71, 0.5)',
  },
  thunder: {
    gradient: ['rgba(75, 0, 130, 0.2)', 'rgba(25, 25, 112, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(138, 43, 226, 0.4)',
  },
  wind: {
    gradient: ['rgba(34, 139, 34, 0.15)', 'rgba(46, 125, 50, 0.1)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(144, 238, 144, 0.3)',
  },
  mountain: {
    gradient: ['rgba(105, 105, 105, 0.2)', 'rgba(128, 128, 128, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(169, 169, 169, 0.3)',
  },
  lake: {
    gradient: ['rgba(135, 206, 250, 0.2)', 'rgba(176, 224, 230, 0.15)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(173, 216, 230, 0.4)',
  },
  neutral: {
    gradient: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'] as const,
    glow: 'rgba(0, 0, 0, 0)',
  },
};

export const ElementalBackground: React.FC<ElementalBackgroundProps> = ({
  trigram,
  progress,
}) => {
  const { theme } = useTheme();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  // Get element type from trigram
  const element = trigram
    ? TRIGRAM_ELEMENTS[trigram as keyof typeof TRIGRAM_ELEMENTS] || 'neutral'
    : 'neutral';

  const colors = ELEMENT_COLORS[element];

  // Fade in when element appears
  useEffect(() => {
    if (element !== 'neutral') {
      Animated.timing(fadeAnim, {
        toValue: progress,
        duration: 600,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [element, progress, fadeAnim]);

  // Gentle pulse animation
  useEffect(() => {
    if (element !== 'neutral' && progress > 0) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [element, progress, pulseAnim]);

  if (element === 'neutral') {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: pulseAnim }],
        },
      ]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={colors.gradient}
        style={styles.gradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Central glow effect */}
      <View
        style={[
          styles.glow,
          {
            backgroundColor: colors.glow,
            opacity: progress * 0.6,
          },
        ]}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  glow: {
    width: 200,
    height: 200,
    borderRadius: 100,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 40,
  },
});
