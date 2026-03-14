/**
 * ActivityCard — Card inside a GateScreen representing a single learning activity.
 * Minimal design with type-specific icon, thin border, and visible star dots.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';
import type { MasteryStars } from '../../lib/storage';

const ACTIVITY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  'two-forces': 'swap-vertical-outline',
  'balance': 'scale-outline',
  'the-lines': 'reorder-four-outline',
  'study-trigrams': 'library-outline',
  'draw-trigram': 'brush-outline',
  'trigram-match': 'git-compare-outline',
  'combinator': 'apps-outline',
  'daily-hexagram': 'sunny-outline',
  'name-hexagram': 'help-circle-outline',
  'hexagram-anatomy': 'body-outline',
  'hexagram-pairs': 'git-merge-outline',
  'reading-text': 'document-text-outline',
  'transformation-game': 'shuffle-outline',
  'line-positions': 'analytics-outline',
  'casting-method': 'dice-outline',
  'art-of-asking': 'chatbubble-ellipses-outline',
  'reading-simulator': 'play-circle-outline',
  'timeline': 'time-outline',
  'sages': 'people-outline',
  'schools-of-thought': 'school-outline',
};

interface ActivityCardProps {
  activityId: string;
  index: number;
  title: string;
  description: string;
  accentColor: string;
  unlocked: boolean;
  stars: MasteryStars;
  onPress: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function ActivityCard({
  activityId,
  index,
  title,
  description,
  accentColor,
  unlocked,
  stars,
  onPress,
}: ActivityCardProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme, accentColor, unlocked);
  const iconName = ACTIVITY_ICONS[activityId] ?? 'book-outline';

  const handlePress = () => {
    if (unlocked) {
      haptics.selection();
      onPress();
    } else {
      haptics.warning();
    }
  };

  const renderDots = () => (
    <View style={styles.dotsRow}>
      {Array.from({ length: 3 }, (_, i) => (
        <View
          key={i}
          style={[styles.dot, i < stars && styles.dotFilled]}
        />
      ))}
    </View>
  );

  return (
    <AnimatedTouchable
      entering={FadeInDown.duration(350).delay(index * 60)}
      style={styles.card}
      onPress={handlePress}
      activeOpacity={unlocked ? 0.7 : 1}
      accessibilityLabel={`${title} - ${unlocked ? t('activityCard.starsLabel', { stars }) : t('activityCard.locked')}`}
      accessibilityRole="button"
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={iconName}
          size={20}
          color={unlocked ? accentColor : theme.colors.textTertiary}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {unlocked ? description : t('activityCard.unlockHint')}
        </Text>
        {unlocked && stars > 0 && renderDots()}
      </View>

      <Ionicons
        name={unlocked ? 'chevron-forward' : 'lock-closed-outline'}
        size={unlocked ? 18 : 16}
        color={theme.colors.textTertiary}
      />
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
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.compact + 4,
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: withOpacity(accentColor, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      flex: 1,
      marginHorizontal: theme.spacing.compact,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: unlocked ? theme.colors.textPrimary : theme.colors.textTertiary,
      marginBottom: 2,
    },
    description: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      lineHeight: 20,
    },
    dotsRow: {
      flexDirection: 'row',
      gap: 4,
      marginTop: theme.spacing.tight,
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
  });
