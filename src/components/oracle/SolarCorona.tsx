/**
 * SolarCorona — Eclipse-like radial glow effect
 *
 * A shining black hole: pitch-dark center with a luminous corona.
 *
 * Performance: SVG renders once, never re-rasterized.
 * All animation is opacity-only (pure GPU compositing, 60fps).
 * Two corona layers cross-fade at different rhythms for breathing.
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Ellipse } from 'react-native-svg';
import { useTheme } from '../../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SolarCoronaProps {
  size?: number;
}

export const SolarCorona = React.memo(({ size: sizeProp }: SolarCoronaProps) => {
  const { theme, actualMode } = useTheme();
  const isDark = actualMode !== 'light';

  // Two cross-fading opacity values — creates breathing without scale
  const glowA = useRef(new Animated.Value(0.8)).current;
  const glowB = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    // Layer A: main corona pulse
    const animA = Animated.loop(
      Animated.sequence([
        Animated.timing(glowA, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowA, {
          toValue: 0.6,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    // Layer B: extended corona — opposite rhythm, offset timing
    const animB = Animated.loop(
      Animated.sequence([
        Animated.timing(glowB, {
          toValue: 0.5,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowB, {
          toValue: 0.1,
          duration: 4800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    animA.start();
    animB.start();

    return () => {
      animA.stop();
      animB.stop();
    };
  }, [glowA, glowB]);

  const SIZE = useMemo(() => sizeProp ?? Math.min(SCREEN_WIDTH * 0.55, 220), [sizeProp]);
  const canvas = SIZE * 3;
  const cx = canvas / 2;
  const cy = canvas / 2;

  // Core edge as fraction of gradient radius
  const ce = (SIZE / 2) / (canvas / 2); // ≈ 0.333

  // Theme colors
  const bgColor = theme.colors.background;
  const white = isDark ? '#F5E8D0' : '#f4cf67';
  const bright = isDark ? '#E8CFA0' : '#d4af37';
  const warm = isDark ? '#DDB877' : '#b8942a';
  const gold = isDark ? '#C9A55C' : '#886a00';
  const muted = isDark ? '#A08050' : '#a08030';
  const wisp = isDark ? '#8b5cf6' : '#7b7fc9';

  return (
    <View
      style={[styles.container, { width: canvas, height: canvas }]}
      pointerEvents="none"
    >
      {/* Layer B: Extended corona (larger, softer) — cross-fades with A */}
      <Animated.View style={[styles.layer, { width: canvas, height: canvas, opacity: glowB }]}>
        <Svg width={canvas} height={canvas} viewBox={`0 0 ${canvas} ${canvas}`}>
          <Defs>
            <RadialGradient id="extCorona" cx="49.5%" cy="50.5%" rx="50%" ry="50%">
              <Stop offset="0" stopColor={warm} stopOpacity="0" />
              <Stop offset={`${ce * 0.9}`} stopColor={warm} stopOpacity="0" />
              <Stop offset={`${ce * 1.0}`} stopColor={warm} stopOpacity={isDark ? '0.6' : '0.35'} />
              <Stop offset={`${ce * 1.1}`} stopColor={gold} stopOpacity={isDark ? '0.35' : '0.20'} />
              <Stop offset={`${ce * 1.4}`} stopColor={muted} stopOpacity={isDark ? '0.15' : '0.08'} />
              <Stop offset={`${ce * 1.8}`} stopColor={muted} stopOpacity={isDark ? '0.06' : '0.03'} />
              <Stop offset={`${ce * 2.4}`} stopColor={wisp} stopOpacity={isDark ? '0.04' : '0.02'} />
              <Stop offset="1" stopColor={wisp} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={cx} cy={cy} rx={canvas * 0.49} ry={canvas * 0.49} fill="url(#extCorona)" />
        </Svg>
      </Animated.View>

      {/* Layer A: Main corona + chromosphere */}
      <Animated.View style={[styles.layer, { width: canvas, height: canvas, opacity: glowA }]}>
        <Svg width={canvas} height={canvas} viewBox={`0 0 ${canvas} ${canvas}`}>
          <Defs>
            {/* Chromosphere — sharp bright ring at the edge */}
            <RadialGradient id="chromosphere" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0" stopColor={bright} stopOpacity="0" />
              <Stop offset={`${ce * 0.92}`} stopColor={bright} stopOpacity="0" />
              <Stop offset={`${ce * 0.97}`} stopColor={white} stopOpacity={isDark ? '0.8' : '0.50'} />
              <Stop offset={`${ce * 1.0}`} stopColor={white} stopOpacity={isDark ? '0.95' : '0.60'} />
              <Stop offset={`${ce * 1.03}`} stopColor={bright} stopOpacity={isDark ? '0.7' : '0.40'} />
              <Stop offset={`${ce * 1.08}`} stopColor={warm} stopOpacity={isDark ? '0.35' : '0.20'} />
              <Stop offset={`${ce * 1.2}`} stopColor={gold} stopOpacity={isDark ? '0.12' : '0.07'} />
              <Stop offset={`${ce * 1.5}`} stopColor={gold} stopOpacity={isDark ? '0.04' : '0.02'} />
              <Stop offset="1" stopColor={gold} stopOpacity="0" />
            </RadialGradient>

            {/* Inner Corona — slightly offset, wider glow */}
            <RadialGradient id="innerCorona" cx="50.5%" cy="49.5%" rx="50%" ry="50%">
              <Stop offset="0" stopColor={warm} stopOpacity="0" />
              <Stop offset={`${ce * 0.95}`} stopColor={warm} stopOpacity="0" />
              <Stop offset={`${ce * 1.05}`} stopColor={warm} stopOpacity={isDark ? '0.45' : '0.25'} />
              <Stop offset={`${ce * 1.25}`} stopColor={gold} stopOpacity={isDark ? '0.20' : '0.10'} />
              <Stop offset={`${ce * 1.6}`} stopColor={muted} stopOpacity={isDark ? '0.08' : '0.04'} />
              <Stop offset="1" stopColor={muted} stopOpacity="0" />
            </RadialGradient>
          </Defs>

          <Ellipse cx={cx} cy={cy} rx={canvas * 0.46} ry={canvas * 0.46} fill="url(#innerCorona)" />
          <Ellipse cx={cx} cy={cy} rx={canvas * 0.40} ry={canvas * 0.40} fill="url(#chromosphere)" />
        </Svg>
      </Animated.View>

      {/* Event Horizon — dark center, always on top */}
      <Svg
        width={canvas}
        height={canvas}
        viewBox={`0 0 ${canvas} ${canvas}`}
        style={styles.layer}
      >
        <Defs>
          <RadialGradient id="horizon" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={bgColor} stopOpacity="1" />
            <Stop offset={`${ce * 0.87}`} stopColor={bgColor} stopOpacity="1" />
            <Stop offset={`${ce * 0.93}`} stopColor={bgColor} stopOpacity="0.85" />
            <Stop offset={`${ce * 0.97}`} stopColor={bgColor} stopOpacity="0.35" />
            <Stop offset={`${ce * 1.0}`} stopColor={bgColor} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={cx} cy={cy} rx={canvas * 0.38} ry={canvas * 0.38} fill="url(#horizon)" />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: {
    position: 'absolute',
  },
});
