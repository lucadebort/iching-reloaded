/**
 * ReadingSimulatorTutorialAnimation
 * Shows step dots, a question block, and 4 options.
 * An option highlights, confirms (green), step dot advances. Loops.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

type Phase =
  | 'idle'
  | 'option1Highlight'
  | 'option1Correct'
  | 'step2'
  | 'option2Highlight'
  | 'option2Correct';

export function ReadingSimulatorTutorialAnimation() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      setPhase('idle');
      timers.push(setTimeout(() => { if (!cancelled) setPhase('option1Highlight'); }, 500));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('option1Correct'); }, 1200));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('step2'); }, 2000));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('option2Highlight'); }, 2600));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('option2Correct'); }, 3300));
      timers.push(setTimeout(run, 4600));
    };

    run();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);

  const dot1Done = phase === 'option1Correct' || phase === 'step2' || phase === 'option2Highlight' || phase === 'option2Correct';
  const dot2Active = phase === 'step2' || phase === 'option2Highlight' || phase === 'option2Correct';
  const dot2Done = phase === 'option2Correct';

  const opt1Gold = phase === 'option1Highlight';
  const opt1Green = phase === 'option1Correct' || phase === 'step2' || phase === 'option2Highlight' || phase === 'option2Correct';
  const opt2Gold = phase === 'option2Highlight';
  const opt2Green = phase === 'option2Correct';

  return (
    <View style={styles.container}>
      {/* Step dots */}
      <View style={styles.stepDots}>
        {[0, 1, 2].map(i => (
          <View
            key={i}
            style={[
              styles.dot,
              i === 0 && dot1Done && styles.dotDone,
              i === 1 && dot2Active && !dot2Done && styles.dotActive,
              i === 1 && dot2Done && styles.dotDone,
            ]}
          />
        ))}
      </View>

      {/* Question block */}
      <View style={styles.questionBlock}>
        <View style={styles.questionLine} />
        <View style={[styles.questionLine, { width: '70%' }]} />
      </View>

      {/* Options */}
      <View style={styles.options}>
        <View style={[styles.option, opt1Gold && styles.optionGold, opt1Green && styles.optionGreen]}>
          <View style={[styles.optionLine, opt1Green && styles.optionLineGreen]} />
        </View>
        <View style={[styles.option, opt2Gold && styles.optionGold, opt2Green && styles.optionGreen]}>
          <View style={[styles.optionLine, opt2Green && styles.optionLineGreen]} />
        </View>
        <View style={styles.option}>
          <View style={styles.optionLine} />
        </View>
        <View style={styles.option}>
          <View style={styles.optionLine} />
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
    },
    stepDots: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.border,
    },
    dotActive: {
      backgroundColor: theme.colors.goldPrimary,
      width: 24,
    },
    dotDone: {
      backgroundColor: theme.colors.goldDark,
    },
    questionBlock: {
      width: 200,
      gap: 6,
    },
    questionLine: {
      width: '100%',
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.border,
      opacity: 0.5,
    },
    options: {
      width: 200,
      gap: 8,
    },
    option: {
      borderRadius: theme.radius.small,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    optionGold: {
      borderColor: theme.colors.goldPrimary,
      backgroundColor: 'rgba(201,165,92,0.12)',
    },
    optionGreen: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(16, 185, 129, 0.10)',
    },
    optionLine: {
      height: 4,
      width: '60%',
      borderRadius: 2,
      backgroundColor: theme.colors.border,
      opacity: 0.6,
    },
    optionLineGreen: {
      backgroundColor: theme.colors.success,
      opacity: 0.8,
    },
  });
