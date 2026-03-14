/**
 * NameHexagramTutorialAnimation
 * Shows a hexagram symbol above 4 option buttons.
 * One option highlights (gold) then confirms (green), then resets.
 * Loops indefinitely.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

// Hardcoded example: Hexagram 1 乾 / The Creative — all yang lines
const EXAMPLE_SYMBOL = '\u4DC0'; // ䷀
const OPTIONS = ['The Creative', 'The Receptive', 'Difficulty', 'Youthful Folly'];
const CORRECT_INDEX = 0;

type Phase = 'idle' | 'highlighted' | 'correct';

export function NameHexagramTutorialAnimation() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const activeTimeouts: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;

      setPhase('idle');

      activeTimeouts.push(
        setTimeout(() => {
          if (!cancelled) setPhase('highlighted');
        }, 700),
      );

      activeTimeouts.push(
        setTimeout(() => {
          if (!cancelled) setPhase('correct');
        }, 1350),
      );

      activeTimeouts.push(setTimeout(runCycle, 2600));
    };

    runCycle();

    return () => {
      cancelled = true;
      activeTimeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Hexagram symbol */}
      <View style={styles.hexagramArea}>
        <Text style={styles.hexSymbol}>{EXAMPLE_SYMBOL}</Text>
      </View>

      {/* 4 options */}
      <View style={styles.optionsGrid}>
        {OPTIONS.map((name, index) => {
          const isTarget = index === CORRECT_INDEX;
          const isHighlighted = isTarget && phase === 'highlighted';
          const isCorrect = isTarget && phase === 'correct';

          return (
            <View
              key={index}
              style={[
                styles.option,
                isHighlighted && styles.optionHighlighted,
                isCorrect && styles.optionCorrect,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  isHighlighted && styles.optionTextHighlighted,
                  isCorrect && styles.optionTextCorrect,
                ]}
                numberOfLines={1}
              >
                {name}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      gap: 18,
    },
    hexagramArea: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 56,
    },
    hexSymbol: {
      fontSize: 48,
      color: theme.colors.goldPrimary,
      lineHeight: 56,
    },
    optionsGrid: {
      flex: 1,
      gap: 7,
    },
    option: {
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      paddingVertical: 8,
      paddingHorizontal: 10,
      justifyContent: 'center',
    },
    optionHighlighted: {
      borderColor: theme.colors.goldPrimary,
      backgroundColor: 'rgba(201,165,92,0.12)',
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(16,185,129,0.09)',
    },
    optionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textSecondary,
    },
    optionTextHighlighted: {
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    optionTextCorrect: {
      color: theme.colors.success,
      fontWeight: theme.typography.fontWeight.medium,
    },
  });
