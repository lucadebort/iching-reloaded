/**
 * CoinFlip - Simple animated coin component (fallback without Reanimated)
 */

import { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import { theme } from '../../design/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COIN_SIZE = 120;

interface CoinFlipProps {
  onComplete: (result: 'heads' | 'tails') => void;
  trigger: number; // Increment to trigger new flip
}

export function CoinFlip({ onComplete, trigger }: CoinFlipProps) {
  const translateY = new Animated.Value(0);
  const rotateValue = new Animated.Value(0);

  useEffect(() => {
    if (trigger > 0) {
      performFlip();
    }
  }, [trigger]);

  const performFlip = () => {
    // Random result
    const result = Math.random() > 0.5 ? 'heads' : 'tails';

    // Reset
    translateY.setValue(0);
    rotateValue.setValue(0);

    // Animate
    Animated.parallel([
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -200,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Callback after animation completes
    setTimeout(() => {
      onComplete(result);
    }, 1200);
  };

  const rotate = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.coin,
          {
            transform: [{ translateY }, { rotateX: rotate }],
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

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 60,
    height: 8,
    backgroundColor: theme.colors.void,
    borderRadius: theme.radius.subtle,
  },
});
