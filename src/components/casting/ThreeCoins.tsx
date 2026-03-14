/**
 * ThreeCoins - Shows 3 coins flipping simultaneously
 */

import { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';

const COIN_SIZE = 80;

interface ThreeCoinsProps {
  onComplete: (results: ['heads' | 'tails', 'heads' | 'tails', 'heads' | 'tails']) => void;
  trigger: number; // Increment to trigger new flip
}

export function ThreeCoins({ onComplete, trigger }: ThreeCoinsProps) {
  const { theme: dynamicTheme } = useTheme();
  // Animation values for each coin - use useRef to persist across renders
  const coin1Y = useRef(new Animated.Value(0)).current;
  const coin2Y = useRef(new Animated.Value(0)).current;
  const coin3Y = useRef(new Animated.Value(0)).current;
  const coin1Rotate = useRef(new Animated.Value(0)).current;
  const coin2Rotate = useRef(new Animated.Value(0)).current;
  const coin3Rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (trigger > 0) {
      performFlip();
    }
  }, [trigger]);

  const performFlip = () => {
    // Random results for each coin
    const result1 = Math.random() > 0.5 ? 'heads' : 'tails';
    const result2 = Math.random() > 0.5 ? 'heads' : 'tails';
    const result3 = Math.random() > 0.5 ? 'heads' : 'tails';

    // Reset all animations
    coin1Y.setValue(0);
    coin2Y.setValue(0);
    coin3Y.setValue(0);
    coin1Rotate.setValue(0);
    coin2Rotate.setValue(0);
    coin3Rotate.setValue(0);

    // Animate with quick, snappy timing (Animation Director: 200-300ms for medium transitions)
    Animated.parallel([
      // Coin 1 - slightly delayed start for stagger
      Animated.sequence([
        Animated.delay(0),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(coin1Y, {
              toValue: -120,
              duration: 200,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(coin1Y, {
              toValue: 0,
              duration: 180,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(coin1Rotate, {
            toValue: 1,
            duration: 380,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]),
      // Coin 2 - middle timing
      Animated.sequence([
        Animated.delay(50),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(coin2Y, {
              toValue: -140,
              duration: 220,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(coin2Y, {
              toValue: 0,
              duration: 200,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(coin2Rotate, {
            toValue: 1,
            duration: 420,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]),
      // Coin 3 - last to start
      Animated.sequence([
        Animated.delay(100),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(coin3Y, {
              toValue: -130,
              duration: 210,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(coin3Y, {
              toValue: 0,
              duration: 190,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(coin3Rotate, {
            toValue: 1,
            duration: 400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();

    // Callback after animation completes - much faster!
    setTimeout(() => {
      onComplete([result1, result2, result3]);
    }, 550);
  };

  const rotate1 = coin1Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '540deg'], // 1.5 rotations - cleaner
  });

  const rotate2 = coin2Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'], // 2 rotations
  });

  const rotate3 = coin3Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '630deg'], // 1.75 rotations
  });

  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  return (
    <View style={styles.container}>
      {/* Coin 1 */}
      <Animated.View
        style={[
          styles.coin,
          {
            transform: [{ translateY: coin1Y }, { rotateX: rotate1 }],
          },
        ]}
      >
        <View style={styles.coinFace}>
          <View style={styles.yangSymbol}>
            <View style={styles.yangLine} />
          </View>
        </View>
      </Animated.View>

      {/* Coin 2 */}
      <Animated.View
        style={[
          styles.coin,
          {
            transform: [{ translateY: coin2Y }, { rotateX: rotate2 }],
          },
        ]}
      >
        <View style={styles.coinFace}>
          <View style={styles.yangSymbol}>
            <View style={styles.yangLine} />
          </View>
        </View>
      </Animated.View>

      {/* Coin 3 */}
      <Animated.View
        style={[
          styles.coin,
          {
            transform: [{ translateY: coin3Y }, { rotateX: rotate3 }],
          },
        ]}
      >
        <View style={styles.coinFace}>
          <View style={styles.yangSymbol}>
            <View style={styles.yangLine} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.default,
    height: 300,
    paddingVertical: theme.spacing.vast,
  },
  coin: {
    width: COIN_SIZE,
    height: COIN_SIZE,
    borderRadius: COIN_SIZE / 2,
    backgroundColor: theme.colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: theme.colors.goldPrimary,
  },
  coinFace: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  yangSymbol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  yangLine: {
    width: 40,
    height: 6,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.subtle,
  },
});
