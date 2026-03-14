/**
 * TransformationTutorialAnimation
 * Shows a hexagram with a changing line (gold dot), an arrow →,
 * and the resulting transformed hexagram.
 * Below: 4 option boxes, one selects then turns green. Loops.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

// Example: hexagram 1 (all yang) with top line (line 6) changing
// Before: lines [7,7,7,7,7,9] bottom→top (9 = old yang / changing)
// After:  line 6 changes to yin → [7,7,7,7,7,8] → hexagram 44 天風姤 (Gou)

// We'll represent lines top-to-bottom for visual display
// Lines (bottom to top): 7,7,7,7,7,9
// Display (top to bottom): 9,7,7,7,7,7

type LineValue = 7 | 8 | 9 | 6;

const BEFORE_LINES: LineValue[] = [9, 7, 7, 7, 7, 7]; // top to bottom
const AFTER_LINES: LineValue[] = [8, 7, 7, 7, 7, 7];  // top changing: yang → yin

const OPTIONS = ['姤 Gou', '夬 Guài', '同人 Tóng', '乾 Qián'];
const CORRECT_INDEX = 0;

type Phase = 'idle' | 'highlighted' | 'correct';

function HexLine({ value, theme }: {
  value: LineValue;
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'];
}) {
  const isYang = value === 7 || value === 9;
  const isChanging = value === 9 || value === 6;
  const color = isChanging ? theme.colors.goldPrimary : theme.colors.goldMuted;
  const segmentW = 32;
  const gap = 6;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 9 }}>
      {isYang ? (
        <View style={{ width: segmentW * 2 + gap, height: 4, backgroundColor: color, borderRadius: 2 }} />
      ) : (
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: segmentW, height: 4, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ width: gap }} />
          <View style={{ width: segmentW, height: 4, backgroundColor: color, borderRadius: 2 }} />
        </View>
      )}
      {/* Changing line dot */}
      <View style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        marginLeft: 4,
        backgroundColor: isChanging ? theme.colors.goldPrimary : 'transparent',
      }} />
    </View>
  );
}

export function TransformationTutorialAnimation() {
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
        }, 1400),
      );

      activeTimeouts.push(setTimeout(runCycle, 2700));
    };

    runCycle();

    return () => {
      cancelled = true;
      activeTimeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Before hexagram */}
      <View style={styles.hexagram}>
        {BEFORE_LINES.map((v, i) => (
          <HexLine key={i} value={v} theme={theme} />
        ))}
      </View>

      {/* Arrow */}
      <Text style={styles.arrow}>→</Text>

      {/* After hexagram */}
      <View style={styles.hexagram}>
        {AFTER_LINES.map((v, i) => (
          <HexLine key={i} value={v} theme={theme} />
        ))}
      </View>

      {/* Divider */}
      <View style={styles.vertDivider} />

      {/* Options */}
      <View style={styles.options}>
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
      paddingHorizontal: 16,
      gap: 10,
    },
    hexagram: {
      gap: 5,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    arrow: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: 18,
      color: theme.colors.goldMuted,
      opacity: 0.7,
    },
    vertDivider: {
      width: StyleSheet.hairlineWidth,
      height: 60,
      backgroundColor: theme.colors.border,
      marginHorizontal: 2,
    },
    options: {
      flex: 1,
      gap: 6,
    },
    option: {
      borderRadius: 7,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      paddingVertical: 7,
      paddingHorizontal: 8,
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
