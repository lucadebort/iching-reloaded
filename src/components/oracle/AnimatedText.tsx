/**
 * AnimatedText - Ink revelation text animation
 * Word-by-word fade in for smoother, more readable reveal effect
 * Uses React Native's built-in Animated API for Expo Go compatibility
 *
 * Motion principles applied:
 * - 150-200ms per word fade (quick, purposeful)
 * - Natural easing (ease-out for entering elements)
 * - Consistent staggering creates reading flow
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, StyleSheet, TextStyle, StyleProp, Animated, Easing } from 'react-native';

interface AnimatedTextProps {
  text: string;
  onComplete?: () => void;
  style?: StyleProp<TextStyle>;
  wordDelay?: number;     // ms between each word start (default: 80)
  fadeDuration?: number;  // ms for each word to fade in (default: 200)
  startDelay?: number;    // ms delay before animation starts (default: 0)
  instant?: boolean;      // Skip animation, show text immediately
}

/**
 * AnimatedText - Word-by-word reveal for natural reading flow
 * Avoids character-by-character glitches with proper text wrapping
 */
export function AnimatedText({
  text,
  onComplete,
  style,
  wordDelay = 80,
  fadeDuration = 200,
  startDelay = 0,
  instant = false,
}: AnimatedTextProps) {
  const [visibleWords, setVisibleWords] = useState(0);
  const opacity = useRef(new Animated.Value(instant ? 1 : 0)).current;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Split text into words while preserving spaces and newlines
  const words = useMemo(() => {
    // Split on word boundaries but keep the delimiters
    return text.split(/(\s+)/).filter(w => w.length > 0);
  }, [text]);

  // Animation effect - must be called unconditionally (React hooks rule)
  useEffect(() => {
    // Skip animation logic if instant mode
    if (instant) {
      // Still call onComplete immediately for instant mode
      if (onComplete) {
        onComplete();
      }
      return;
    }

    // Reset on text change
    setVisibleWords(0);
    opacity.setValue(0);

    // Initial fade in
    const initialTimer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: fadeDuration,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    }, startDelay);

    // Progressive word reveal
    let wordIndex = 0;
    const revealNextWord = () => {
      if (wordIndex < words.length) {
        setVisibleWords(wordIndex + 1);
        wordIndex++;
        timerRef.current = setTimeout(revealNextWord, wordDelay);
      } else {
        // Animation complete
        if (onComplete) {
          setTimeout(onComplete, fadeDuration);
        }
      }
    };

    // Start revealing after initial delay
    const startTimer = setTimeout(() => {
      revealNextWord();
    }, startDelay);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(startTimer);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [text, startDelay, wordDelay, fadeDuration, words.length, instant, onComplete]);

  // Instant mode - just render plain text
  if (instant) {
    return <Text style={style}>{text}</Text>;
  }

  // Build visible text from revealed words
  const visibleText = words.slice(0, visibleWords).join('');

  return (
    <Animated.Text style={[style, { opacity }]}>
      {visibleText}
      {/* Invisible placeholder to maintain layout */}
      <Text style={styles.hidden}>
        {words.slice(visibleWords).join('')}
      </Text>
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
});
