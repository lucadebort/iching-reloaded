/**
 * TheLinesTutorialAnimation
 * Shows Yang/Yin buttons. One button pulses, then the matching line
 * fills the slot above it. Alternates Yang → Yin, loops indefinitely.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

type Phase = 'idle' | 'yangHighlight' | 'yangFilled' | 'yinHighlight' | 'yinFilled';

export function TheLinesTutorialAnimation() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      setPhase('idle');
      timers.push(setTimeout(() => { if (!cancelled) setPhase('yangHighlight'); }, 600));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('yangFilled'); }, 1300));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('yinHighlight'); }, 2400));
      timers.push(setTimeout(() => { if (!cancelled) setPhase('yinFilled'); }, 3100));
      timers.push(setTimeout(run, 4400));
    };

    run();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);

  const yangHighlighted = phase === 'yangHighlight';
  const yangFilled = phase === 'yangFilled' || phase === 'yinHighlight' || phase === 'yinFilled';
  const yinHighlighted = phase === 'yinHighlight';
  const yinFilled = phase === 'yinFilled';

  return (
    <View style={styles.container}>
      {/* Slots — built bottom to top */}
      <View style={styles.slotsArea}>
        {/* top slot (second line) */}
        <View style={styles.lineSlot}>
          {yinFilled ? (
            <View style={styles.yinLine}>
              <View style={styles.yinSegment} />
              <View style={styles.gap} />
              <View style={styles.yinSegment} />
            </View>
          ) : <View style={styles.emptySlot} />}
        </View>
        {/* bottom slot (first line) */}
        <View style={styles.lineSlot}>
          {yangFilled ? (
            <View style={styles.yangLine} />
          ) : <View style={styles.emptySlot} />}
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <View style={[styles.button, yangHighlighted && styles.buttonHighlighted]}>
          <View style={styles.previewYang} />
          <Text style={[styles.buttonLabel, yangHighlighted && styles.buttonLabelHighlighted]}>Yang</Text>
        </View>
        <View style={[styles.button, yinHighlighted && styles.buttonHighlighted]}>
          <View style={styles.previewYin}>
            <View style={styles.previewYinSeg} />
            <View style={{ width: 5 }} />
            <View style={styles.previewYinSeg} />
          </View>
          <Text style={[styles.buttonLabel, yinHighlighted && styles.buttonLabelHighlighted]}>Yin</Text>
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
      gap: 24,
    },
    slotsArea: {
      gap: 12,
      alignItems: 'center',
    },
    lineSlot: {
      width: 120,
      height: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptySlot: {
      width: 120,
      height: 5,
      borderRadius: 2.5,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.colors.gray700,
      opacity: 0.4,
    },
    yangLine: {
      width: 120,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: theme.colors.goldPrimary,
    },
    yinLine: {
      flexDirection: 'row',
      width: 120,
      alignItems: 'center',
    },
    yinSegment: {
      flex: 1,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: theme.colors.goldPrimary,
    },
    gap: {
      width: 14,
    },
    buttons: {
      flexDirection: 'row',
      gap: 16,
    },
    button: {
      width: 80,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
      gap: 6,
    },
    buttonHighlighted: {
      borderColor: theme.colors.goldPrimary,
      backgroundColor: 'rgba(201,165,92,0.12)',
    },
    previewYang: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.colors.goldMuted,
    },
    previewYin: {
      flexDirection: 'row',
      width: 36,
      alignItems: 'center',
    },
    previewYinSeg: {
      flex: 1,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.colors.goldMuted,
    },
    buttonLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    buttonLabelHighlighted: {
      color: theme.colors.goldPrimary,
    },
  });
