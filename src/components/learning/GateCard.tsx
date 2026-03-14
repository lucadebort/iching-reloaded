/**
 * GateCard — Main card on the LearnScreen representing a learning gate.
 * Elegant, dark, gold-accented. Supports locked/unlocked states.
 * Features a subtle decorative watermark symbol per gate.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import type { MasteryStars } from '../../lib/storage';

// Ethereal symbols for each gate — displayed as subtle watermark
const GATE_SYMBOLS: Record<string, string> = {
  'I': '\u262F\uFE0E', // yin-yang (text variant, not emoji)
  'II': '\u2630',    // trigram heaven
  'III': '\u4DC0',   // hexagram (first hexagram unicode)
  'IV': '\u9053',    // dao (道)
  'V': '\u6613',     // yi (易) — the Book of Changes
};

interface GateCardProps {
  index: number;
  numeral: string;
  title: string;
  subtitle: string;
  tagline: string;
  accentColor: string;
  unlocked: boolean;
  completedActivities: number;
  totalActivities: number;
  stars: { earned: number; total: number };
  onPress: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function GateCard({
  index,
  numeral,
  title,
  subtitle,
  tagline,
  accentColor,
  unlocked,
  completedActivities,
  totalActivities,
  stars,
  onPress,
}: GateCardProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme, accentColor, unlocked);
  const symbol = GATE_SYMBOLS[numeral] ?? '';

  const handlePress = () => {
    if (unlocked) {
      haptics.selection();
      onPress();
    } else {
      haptics.warning();
    }
  };

  const renderDots = () => {
    const maxDots = 3;
    const filledDots = Math.min(maxDots, Math.floor(stars.earned / Math.max(1, totalActivities)));
    return (
      <View style={styles.dotsRow}>
        {Array.from({ length: maxDots }, (_, i) => (
          <View
            key={i}
            style={[styles.dot, i < filledDots && styles.dotFilled]}
          />
        ))}
      </View>
    );
  };

  return (
    <AnimatedTouchable
      entering={FadeInDown.duration(400).delay(150 + index * 100)}
      style={styles.card}
      onPress={handlePress}
      activeOpacity={unlocked ? 0.7 : 1}
      accessibilityLabel={`${title} - ${unlocked ? t('gateCard.completeLabel', { completed: completedActivities, total: totalActivities }) : t('gateCard.locked')}`}
      accessibilityRole="button"
    >
      {/* Watermark symbol */}
      {symbol !== '' && (
        <Text style={styles.watermark}>{symbol}</Text>
      )}

      <Text style={styles.numeral}>{numeral}</Text>

      <View style={styles.titleRow}>
        <Text style={styles.title}>{title}</Text>
        {!unlocked && <Text style={styles.lockIcon}>{'\u{1F512}'}</Text>}
      </View>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={styles.bottomRow}>
        <Text style={styles.tagline}>
          {unlocked ? tagline : t('gateCard.unlockHint')}
        </Text>
      </View>
    </AnimatedTouchable>
  );
}

const createStyles = (
  theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme'],
  accentColor: string,
  unlocked: boolean,
) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.default,
      marginBottom: 14,
      opacity: 1,
      overflow: 'hidden',
    },
    watermark: {
      position: 'absolute',
      right: 12,
      top: 8,
      fontSize: 56,
      color: accentColor,
      opacity: 0.06,
    },
    numeral: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
    },
    dotsRow: {
      flexDirection: 'row',
      gap: 5,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.gray700,
      opacity: 0.4,
    },
    dotFilled: {
      backgroundColor: accentColor,
      opacity: 1,
    },
    lockIcon: {
      fontSize: 13,
      color: theme.colors.goldDark,
      marginLeft: 6,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldMuted,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: theme.spacing.compact,
    },
    bottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    tagline: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      flex: 1,
    },
  });
