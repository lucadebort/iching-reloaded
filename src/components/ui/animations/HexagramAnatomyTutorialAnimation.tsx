/**
 * HexagramAnatomyTutorialAnimation
 * Shows a 6-line hexagram with sections highlighted in sequence:
 * upper (4-6) → lower (1-3) → nuclear-upper (3-5) → nuclear-lower (2-4)
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

type Phase = 'idle' | 'upper' | 'lower' | 'nuclearUpper' | 'nuclearLower';

// Fixed example hexagram lines (bottom→top): yin, yang, yin, yang, yang, yin
const EXAMPLE_LINES = [false, true, false, true, true, false];

function LineView({ isYang, active, dimmed, color, dimColor }: {
  isYang: boolean;
  active: boolean;
  dimmed: boolean;
  color: string;
  dimColor: string;
}) {
  const lineColor = dimmed ? dimColor : color;
  const opacity = dimmed ? 0.25 : 1;
  const width = 72;
  const height = 5;
  const radius = 2.5;

  if (isYang) {
    return <View style={{ width, height, backgroundColor: lineColor, borderRadius: radius, opacity }} />;
  }
  const seg = (width - 10) / 2;
  return (
    <View style={{ flexDirection: 'row', width, opacity }}>
      <View style={{ width: seg, height, backgroundColor: lineColor, borderRadius: radius }} />
      <View style={{ width: 10 }} />
      <View style={{ width: seg, height, backgroundColor: lineColor, borderRadius: radius }} />
    </View>
  );
}

export function HexagramAnatomyTutorialAnimation() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      setPhase('idle');
      timers.push(setTimeout(() => { if (!cancelled) setPhase('upper'); }, 500));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('lower'); }, 1600));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('nuclearUpper'); }, 2700));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('nuclearLower'); }, 3800));
      timers.push(setTimeout(run, 5200));
    };

    run();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);

  const getLineState = (lineIndex: number): { active: boolean; dimmed: boolean } => {
    if (phase === 'idle') return { active: false, dimmed: false };
    switch (phase) {
      case 'upper':        return { active: lineIndex >= 3, dimmed: lineIndex < 3 };
      case 'lower':        return { active: lineIndex < 3, dimmed: lineIndex >= 3 };
      case 'nuclearUpper': return { active: lineIndex >= 2 && lineIndex <= 4, dimmed: lineIndex < 2 || lineIndex > 4 };
      case 'nuclearLower': return { active: lineIndex >= 1 && lineIndex <= 3, dimmed: lineIndex < 1 || lineIndex > 3 };
      default:             return { active: false, dimmed: false };
    }
  };

  const label =
    phase === 'upper' ? 'Upper'
    : phase === 'lower' ? 'Lower'
    : phase === 'nuclearUpper' ? 'Nuclear Upper'
    : phase === 'nuclearLower' ? 'Nuclear Lower'
    : '';

  return (
    <View style={styles.container}>
      {/* Lines (top = index 5, bottom = index 0) */}
      <View style={styles.linesContainer}>
        {[...EXAMPLE_LINES].reverse().map((isYang, reverseIndex) => {
          const lineIndex = EXAMPLE_LINES.length - 1 - reverseIndex;
          const { active, dimmed } = getLineState(lineIndex);
          return (
            <LineView
              key={lineIndex}
              isYang={isYang}
              active={active}
              dimmed={dimmed}
              color={theme.colors.goldPrimary}
              dimColor={theme.colors.goldMuted}
            />
          );
        })}
      </View>

      {/* Label */}
      <View style={styles.labelContainer}>
        <Text style={[styles.label, !label && styles.labelHidden]}>
          {label || 'Upper'}
        </Text>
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
      justifyContent: 'center',
      gap: 24,
    },
    linesContainer: {
      gap: 9,
      alignItems: 'center',
    },
    labelContainer: {
      width: 88,
    },
    label: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    labelHidden: {
      opacity: 0,
    },
  });
