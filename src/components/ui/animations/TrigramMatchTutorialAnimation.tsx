/**
 * TrigramMatchTutorialAnimation
 * 4-card grid: two cards flip to reveal a matching pair (symbol ↔ name),
 * briefly pulse green, then reset. Loops indefinitely.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { useTheme } from '../../../contexts/ThemeContext';

export function TrigramMatchTutorialAnimation() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [card0Front, setCard0Front] = useState(false);
  const [card2Front, setCard2Front] = useState(false);
  const [matched, setMatched] = useState(false);

  const card0ScaleX = useSharedValue(1);
  const card2ScaleX = useSharedValue(1);

  useEffect(() => {
    const activeTimeouts: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;

      setCard0Front(false);
      setCard2Front(false);
      setMatched(false);
      card0ScaleX.value = 1;
      card2ScaleX.value = 1;

      // Flip card 0 (☰ Heaven symbol)
      activeTimeouts.push(
        setTimeout(() => {
          if (cancelled) return;
          card0ScaleX.value = withSequence(
            withTiming(0, { duration: 180 }),
            withTiming(1, { duration: 180 }),
          );
          activeTimeouts.push(
            setTimeout(() => {
              if (!cancelled) setCard0Front(true);
            }, 180),
          );
        }, 700),
      );

      // Flip card 2 ("Heaven" text)
      activeTimeouts.push(
        setTimeout(() => {
          if (cancelled) return;
          card2ScaleX.value = withSequence(
            withTiming(0, { duration: 180 }),
            withTiming(1, { duration: 180 }),
          );
          activeTimeouts.push(
            setTimeout(() => {
              if (!cancelled) setCard2Front(true);
            }, 180),
          );
        }, 1450),
      );

      // Match flash
      activeTimeouts.push(
        setTimeout(() => {
          if (!cancelled) setMatched(true);
        }, 2100),
      );

      // Reset and loop
      activeTimeouts.push(setTimeout(runCycle, 3400));
    };

    runCycle();

    return () => {
      cancelled = true;
      activeTimeouts.forEach(clearTimeout);
      cancelAnimation(card0ScaleX);
      cancelAnimation(card2ScaleX);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const card0Style = useAnimatedStyle(() => ({
    transform: [{ scaleX: card0ScaleX.value }],
  }));

  const card2Style = useAnimatedStyle(() => ({
    transform: [{ scaleX: card2ScaleX.value }],
  }));

  const matchedStyle = {
    borderColor: theme.colors.success,
    backgroundColor: 'rgba(16,185,129,0.09)',
  };

  const neutralStyle = {
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceElevated,
  };

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {/* Card 0 — flips to show ☰ Heaven symbol */}
        <Animated.View style={[styles.card, card0Front && matched ? matchedStyle : neutralStyle, card0Style]}>
          {card0Front ? (
            <Text style={[styles.symbol, matched && { color: theme.colors.success }]}>☰</Text>
          ) : (
            <Text style={styles.cardBack}>坤</Text>
          )}
        </Animated.View>

        {/* Card 1 — stays face-down */}
        <View style={[styles.card, neutralStyle]}>
          <Text style={styles.cardBack}>坤</Text>
        </View>

        {/* Card 2 — flips to show "Heaven" */}
        <Animated.View style={[styles.card, card2Front && matched ? matchedStyle : neutralStyle, card2Style]}>
          {card2Front ? (
            <Text style={[styles.element, matched && { color: theme.colors.success }]}>
              Heaven
            </Text>
          ) : (
            <Text style={styles.cardBack}>坤</Text>
          )}
        </Animated.View>

        {/* Card 3 — stays face-down */}
        <View style={[styles.card, neutralStyle]}>
          <Text style={styles.cardBack}>坤</Text>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      width: 192,
      gap: 10,
    },
    card: {
      width: 91,
      height: 72,
      borderRadius: 10,
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    symbol: {
      fontSize: 28,
      color: theme.colors.textPrimary,
    },
    element: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    cardBack: {
      fontSize: 18,
      color: theme.colors.goldDark,
      opacity: 0.35,
    },
  });
