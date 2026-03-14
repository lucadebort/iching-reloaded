/**
 * CoinFlip - Animated coin component with physics-based flip
 * Uses React Native's built-in Animated API for Expo Go compatibility
 */

import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COIN_SIZE = 120;

interface CoinFlipProps {
  onComplete: (result: 'heads' | 'tails') => void;
  trigger: number; // Increment to trigger new flip
}

export function CoinFlip({ onComplete, trigger }: CoinFlipProps) {
  const { theme: dynamicTheme } = useTheme();
  const rotateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [isHeadsVisible, setIsHeadsVisible] = useState(true);

  useEffect(() => {
    if (trigger > 0) {
      performFlip();
    }
  }, [trigger]);

  const performFlip = () => {
    // Random result
    const result = Math.random() > 0.5 ? 'heads' : 'tails';
    const targetRotation = result === 'heads' ? 0 : 180;

    // Random spin variations for natural feel
    const spins = 3 + Math.floor(Math.random() * 3); // 3-5 full rotations

    // Reset
    rotateX.setValue(0);
    translateY.setValue(0);
    scale.setValue(1);
    setIsHeadsVisible(true);

    // Listen to rotation to toggle face visibility
    const listenerId = rotateX.addListener(({ value }) => {
      const normalizedRotation = value % 360;
      const shouldShowHeads = normalizedRotation < 90 || normalizedRotation > 270;
      setIsHeadsVisible(shouldShowHeads);
    });

    // Animate translateY (toss up and fall)
    Animated.sequence([
      Animated.timing(translateY, {
        toValue: -200,
        duration: 600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        damping: 12,
        stiffness: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate rotateX (flip)
    Animated.sequence([
      Animated.timing(rotateX, {
        toValue: spins * 360 + targetRotation,
        duration: 1000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(rotateX, {
        toValue: spins * 360 + targetRotation,
        damping: 15,
        stiffness: 80,
        useNativeDriver: true,
      }),
    ]).start();

    // Scale pulse on landing
    Animated.sequence([
      Animated.delay(600),
      Animated.spring(scale, {
        toValue: 1.1,
        damping: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 12,
        useNativeDriver: true,
      }),
    ]).start();

    // Callback after animation completes
    setTimeout(() => {
      rotateX.removeListener(listenerId);
      onComplete(result);
    }, 1200);
  };

  const rotateXInterpolation = rotateX.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const styles = createStyles(dynamicTheme);

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.coin, 
          {
            transform: [
              { translateY },
              { perspective: 1000 },
              { rotateX: rotateXInterpolation },
              { scale },
            ],
          }
        ]}
      >
        {/* Heads Side */}
        <Animated.View 
          style={[
            styles.coinFace, 
            styles.heads, 
            { opacity: isHeadsVisible ? 1 : 0 }
          ]}
        >
          <View style={styles.yangSymbol}>
            <View style={styles.yangLine} />
          </View>
        </Animated.View>

        {/* Tails Side */}
        <Animated.View 
          style={[
            styles.coinFace, 
            styles.tails, 
            { opacity: isHeadsVisible ? 0 : 1 }
          ]}
        >
          <View style={styles.yinSymbol}>
            <View style={styles.yinLineSegment} />
            <View style={styles.yinLineSegment} />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coin: {
    width: COIN_SIZE,
    height: COIN_SIZE,
    position: 'relative',
  },
  coinFace: {
    position: 'absolute',
    width: COIN_SIZE,
    height: COIN_SIZE,
    borderRadius: COIN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: theme.colors.goldPrimary,
  },
  heads: {
    backgroundColor: theme.colors.goldLight,
  },
  tails: {
    backgroundColor: theme.colors.goldMuted,
    transform: [{ rotateX: '180deg' }],
  },
  yangSymbol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  yangLine: {
    width: 60,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.subtle,
  },
  yinSymbol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  yinLineSegment: {
    width: 22,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.subtle,
  },
});
