/**
 * YarrowStalks - Animated yarrow stalk division visualization
 * Shows the contemplative process of dividing and counting stalks
 */

import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Easing, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

const STALK_COUNT = 49;
const STALK_HEIGHT = 80;
const STALK_WIDTH = 2;

interface YarrowStalksProps {
  onComplete: (lineValue: 6 | 7 | 8 | 9) => void;
  trigger: number;
}

// Simulate yarrow stalk division with proper probabilities
const simulateYarrowDivision = (): 6 | 7 | 8 | 9 => {
  // Traditional yarrow stalk probabilities:
  // 6 (old yin): 1/16
  // 7 (young yang): 5/16
  // 8 (young yin): 7/16
  // 9 (old yang): 3/16
  const random = Math.random();
  
  if (random < 1/16) return 6;       // Old yin
  if (random < 6/16) return 7;       // Young yang
  if (random < 13/16) return 8;      // Young yin
  return 9;                          // Old yang
};

export function YarrowStalks({ onComplete, trigger }: YarrowStalksProps) {
  const { theme: dynamicTheme } = useTheme();
  const [phase, setPhase] = useState<'ready' | 'dividing' | 'counting' | 'complete'>('ready');
  const [displayText, setDisplayText] = useState('');
  
  // Animation values
  const bundleOpacity = useRef(new Animated.Value(1)).current;
  const leftPileX = useRef(new Animated.Value(0)).current;
  const rightPileX = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  
  // Generate stalk positions for visual effect
  const stalksLeft = useRef(
    Array.from({ length: 24 }, (_, i) => ({
      rotation: (Math.random() - 0.5) * 15,
      offset: (Math.random() - 0.5) * 8,
    }))
  ).current;
  
  const stalksRight = useRef(
    Array.from({ length: 25 }, (_, i) => ({
      rotation: (Math.random() - 0.5) * 15,
      offset: (Math.random() - 0.5) * 8,
    }))
  ).current;

  useEffect(() => {
    if (trigger > 0) {
      performDivision();
    }
  }, [trigger]);

  const performDivision = async () => {
    // Reset animations
    bundleOpacity.setValue(1);
    leftPileX.setValue(0);
    rightPileX.setValue(0);
    glowAnim.setValue(0);
    setPhase('ready');
    setDisplayText('');
    
    // Phase 1: Divide the bundle
    setPhase('dividing');
    setDisplayText('Dividing the stalks...');
    
    await new Promise(resolve => {
      Animated.parallel([
        Animated.timing(leftPileX, {
          toValue: -50,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(rightPileX, {
          toValue: 50,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(resolve);
    });
    
    // Phase 2: Count and set aside
    setPhase('counting');
    setDisplayText('Counting by fours...');
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Phase 3: Complete - calculate result
    const lineValue = simulateYarrowDivision();
    setPhase('complete');
    
    const lineNames: Record<number, string> = {
      6: 'Old Yin ⚋',
      7: 'Young Yang ⚊',
      8: 'Young Yin ⚋',
      9: 'Old Yang ⚊',
    };
    setDisplayText(lineNames[lineValue]);
    
    // Glow effect
    Animated.sequence([
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Delay before callback
    await new Promise(resolve => setTimeout(resolve, 600));
    onComplete(lineValue);
  };

  const styles = createStyles(dynamicTheme);

  return (
    <View style={styles.container}>
      <View style={styles.stalksArea}>
        {/* Left pile */}
        <Animated.View
          style={[
            styles.stalkPile,
            { transform: [{ translateX: leftPileX }] },
          ]}
        >
          {stalksLeft.map((stalk, i) => (
            <View
              key={`left-${i}`}
              style={[
                styles.stalk,
                {
                  transform: [
                    { rotate: `${stalk.rotation}deg` },
                    { translateX: stalk.offset },
                  ],
                  left: i * 1.5,
                },
              ]}
            />
          ))}
        </Animated.View>

        {/* Right pile */}
        <Animated.View
          style={[
            styles.stalkPile,
            { transform: [{ translateX: rightPileX }] },
          ]}
        >
          {stalksRight.map((stalk, i) => (
            <View
              key={`right-${i}`}
              style={[
                styles.stalk,
                {
                  transform: [
                    { rotate: `${stalk.rotation}deg` },
                    { translateX: stalk.offset },
                  ],
                  left: i * 1.5,
                },
              ]}
            />
          ))}
        </Animated.View>
      </View>

      {displayText && (
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: glowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              }),
            },
          ]}
        >
          <Text style={styles.phaseText}>{displayText}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
  },
  stalksArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: STALK_HEIGHT + 40,
  },
  stalkPile: {
    width: 60,
    height: STALK_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  stalk: {
    position: 'absolute',
    width: STALK_WIDTH,
    height: STALK_HEIGHT,
    backgroundColor: theme.colors.goldMuted,
    borderRadius: 1,
  },
  textContainer: {
    marginTop: theme.spacing.relaxed,
    alignItems: 'center',
  },
  phaseText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldLight,

  },
});
