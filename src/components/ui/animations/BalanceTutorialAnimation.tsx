/**
 * BalanceTutorialAnimation
 * Looping card that slides left (Yin / indigo) then right (Yang / gold),
 * with side labels that fade in as the card moves.
 */

import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  interpolate,
  interpolateColor,
  Extrapolation,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../../contexts/ThemeContext';

const SLIDE = 58;
const EASE = Easing.inOut(Easing.sin);

export function BalanceTutorialAnimation() {
  const { theme } = useTheme();
  const translateX = useSharedValue(0);
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Colors captured from theme — will update on re-render if theme changes
  const yinColor = theme.colors.etherealIndigo;
  const yangColor = theme.colors.goldPrimary;
  const neutralColor = theme.colors.goldMuted;

  useEffect(() => {
    translateX.value = withRepeat(
      withSequence(
        // initial pause
        withDelay(700, withTiming(0, { duration: 1 })),
        // slide left (yin)
        withTiming(-SLIDE, { duration: 620, easing: EASE }),
        // pause at left
        withDelay(480, withTiming(-SLIDE, { duration: 1 })),
        // return to center
        withTiming(0, { duration: 420, easing: EASE }),
        // short pause
        withDelay(300, withTiming(0, { duration: 1 })),
        // slide right (yang)
        withTiming(SLIDE, { duration: 620, easing: EASE }),
        // pause at right
        withDelay(480, withTiming(SLIDE, { duration: 1 })),
        // return to center
        withTiming(0, { duration: 420, easing: EASE }),
        // rest pause before next cycle
        withDelay(500, withTiming(0, { duration: 1 })),
      ),
      -1,
      false,
    );
    return () => {
      cancelAnimation(translateX);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      {
        rotate: `${interpolate(
          translateX.value,
          [-SLIDE, 0, SLIDE],
          [-5, 0, 5],
          Extrapolation.CLAMP,
        )}deg`,
      },
    ],
    borderColor: interpolateColor(
      translateX.value,
      [-SLIDE, 0, SLIDE],
      [yinColor, neutralColor, yangColor],
    ),
    backgroundColor: interpolateColor(
      translateX.value,
      [-SLIDE, 0, SLIDE],
      ['rgba(99,102,241,0.12)', 'rgba(160,128,80,0.04)', 'rgba(201,165,92,0.12)'],
    ),
  }));

  const yinLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-12, -SLIDE * 0.7], [0, 1], Extrapolation.CLAMP),
  }));

  const yangLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [12, SLIDE * 0.7], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.container}>
      {/* YIN side label */}
      <Animated.View style={[styles.sideLabel, yinLabelStyle]}>
        <Text style={[styles.sideLabelText, { color: yinColor }]}>YIN</Text>
        <View style={styles.yinLineRow}>
          <View style={[styles.lineSegment, { backgroundColor: yinColor }]} />
          <View style={styles.lineGap} />
          <View style={[styles.lineSegment, { backgroundColor: yinColor }]} />
        </View>
      </Animated.View>

      {/* Card placeholder */}
      <Animated.View style={[styles.card, cardStyle]}>
        <Text style={styles.cardGlyph}>☯</Text>
      </Animated.View>

      {/* YANG side label */}
      <Animated.View style={[styles.sideLabel, yangLabelStyle]}>
        <Text style={[styles.sideLabelText, { color: yangColor }]}>YANG</Text>
        <View style={[styles.yangLine, { backgroundColor: yangColor }]} />
      </Animated.View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
      gap: 16,
    },
    sideLabel: {
      width: 52,
      alignItems: 'center',
      gap: 7,
    },
    sideLabelText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.semibold,
      letterSpacing: theme.typography.letterSpacing.widest,
    },
    yinLineRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    lineSegment: {
      width: 14,
      height: 2.5,
      borderRadius: 1.5,
    },
    lineGap: {
      width: 5,
    },
    yangLine: {
      width: 33,
      height: 2.5,
      borderRadius: 1.5,
    },
    card: {
      width: 108,
      height: 76,
      borderRadius: 14,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 3,
    },
    cardGlyph: {
      fontSize: 30,
      color: theme.colors.textTertiary,
      opacity: 0.55,
    },
  });
