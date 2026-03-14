/**
 * InitiationAnimation - Animated rotating mandala using Reanimated
 * Creates a mesmerizing 3D-like rotation effect
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SIZE = Math.min(SCREEN_WIDTH - 60, 300);

interface InitiationAnimationProps {
  isVisible: boolean;
}

export function InitiationAnimation({ isVisible }: InitiationAnimationProps) {
  const { theme } = useTheme();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isVisible) {
      rotation.value = withRepeat(
        withTiming(360, {
          duration: 8000,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    }
  }, [isVisible, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rotation.value}deg` }],
  }));

  return (
    <View style={[styles.container, { width: SIZE, height: SIZE }]}>
      <Animated.View style={[styles.mandala, animatedStyle]}>
        {/* Outer ring */}
        <View style={[styles.ring, { borderColor: theme.colors.goldPrimary }]} />
        
        {/* Middle ring */}
        <View style={[styles.ring, styles.middleRing, { borderColor: theme.colors.goldLight }]} />
        
        {/* Inner circle with symbol */}
        <View style={[styles.innerCircle, { backgroundColor: 'rgba(212, 175, 55, 0.1)' }]}>
          <View style={[styles.centerDot, { backgroundColor: theme.colors.goldPrimary }]} />
          
          {/* 8 petals */}
          {[...Array(8)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.petal,
                {
                  transform: [{ rotate: `${(i * 45)}deg` }],
                  borderColor: theme.colors.goldMuted,
                },
              ]}
            />
          ))}
        </View>
      </Animated.View>

      {/* Glow effect */}
      <View style={[styles.glow, { borderColor: `${theme.colors.goldPrimary}20` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mandala: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 9999,
    opacity: 0.8,
  },
  middleRing: {
    width: '70%',
    height: '70%',
  },
  innerCircle: {
    width: '50%',
    height: '50%',
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerDot: {
    width: '15%',
    height: '15%',
    borderRadius: 9999,
    position: 'absolute',
    zIndex: 10,
  },
  petal: {
    position: 'absolute',
    width: 3,
    height: '35%',
    borderLeftWidth: 2,
    opacity: 0.6,
  },
  glow: {
    position: 'absolute',
    width: '110%',
    height: '110%',
    borderRadius: 9999,
    borderWidth: 1,
  },
});
