/**
 * OnboardingFlow — Sacred Sequence
 * Vuoto → Rito → Soglia
 *
 * Yarrow stalk page indicators. Cross-fade transitions
 * with a moment of pure void between screens.
 */

import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useState, useRef, useCallback } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import OnboardingScreen1 from './OnboardingScreen1';
import OnboardingScreen2 from './OnboardingScreen2';
import OnboardingScreen4 from './OnboardingScreen4';

const TOTAL_SCREENS = 3;

interface OnboardingFlowProps {
  onComplete: () => void;
}

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { theme } = useTheme();
  const [currentScreen, setCurrentScreen] = useState(0);
  const [displayedScreen, setDisplayedScreen] = useState(0);
  const screenOpacity = useRef(new Animated.Value(1)).current;

  // Yarrow stalk indicator animations
  const stalkOpacities = useRef(
    Array.from({ length: TOTAL_SCREENS }, (_, i) => new Animated.Value(i === 0 ? 1 : 0.25))
  ).current;
  const stalkHeights = useRef(
    Array.from({ length: TOTAL_SCREENS }, (_, i) => new Animated.Value(i === 0 ? 20 : 16))
  ).current;

  const animateStalkIndicator = useCallback((toIndex: number) => {
    const animations = stalkOpacities.flatMap((opacity, i) => [
      Animated.timing(opacity, {
        toValue: i === toIndex ? 1 : 0.25,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(stalkHeights[i], {
        toValue: i === toIndex ? 20 : 16,
        duration: 200,
        useNativeDriver: false,
      }),
    ]);
    Animated.parallel(animations).start();
  }, [stalkOpacities, stalkHeights]);

  const goToNextScreen = useCallback(() => {
    if (currentScreen < TOTAL_SCREENS - 1) {
      const nextScreen = currentScreen + 1;
      setCurrentScreen(nextScreen);

      // Cross-fade: fade out → void → fade in
      Animated.sequence([
        // Fade out current
        Animated.timing(screenOpacity, {
          toValue: 0,
          duration: 250,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        // Moment of pure void
        Animated.delay(100),
      ]).start(() => {
        // Switch screen content
        setDisplayedScreen(nextScreen);
        animateStalkIndicator(nextScreen);

        // Fade in new screen
        Animated.timing(screenOpacity, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
      });
    } else {
      onComplete();
    }
  }, [currentScreen, screenOpacity, animateStalkIndicator, onComplete]);

  const renderScreen = () => {
    switch (displayedScreen) {
      case 0:
        return <OnboardingScreen1 onContinue={goToNextScreen} />;
      case 1:
        return <OnboardingScreen2 onContinue={goToNextScreen} />;
      case 2:
        return <OnboardingScreen4 onComplete={goToNextScreen} />;
      default:
        return null;
    }
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Screen content with cross-fade */}
      <Animated.View style={[styles.screenContainer, { opacity: screenOpacity }]}>
        {renderScreen()}
      </Animated.View>

      {/* Yarrow stalk page indicators */}
      <View style={styles.indicatorContainer}>
        {Array.from({ length: TOTAL_SCREENS }).map((_, i) => (
          <Animated.View
            key={i}
            style={[
              styles.stalk,
              {
                opacity: stalkOpacities[i],
                height: stalkHeights[i],
                backgroundColor: theme.colors.goldPrimary,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.void,
    },
    screenContainer: {
      flex: 1,
    },
    indicatorContainer: {
      position: 'absolute',
      bottom: 40,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
    },
    stalk: {
      width: 1.5,
      borderRadius: 0.75,
    },
  });
