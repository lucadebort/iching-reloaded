/**
 * "The Balance" — Gate I, Activity 2
 * Swipe classification game: swipe left for Yin, right for Yang.
 * Concepts appear as cards; the user classifies them by feel.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { BalanceTutorialAnimation } from '../../../components/ui/animations/BalanceTutorialAnimation';

// ────────────────────────────────
// Concept Data
// ────────────────────────────────

interface ConceptDef {
  id: string;
  key: string;
  answer: 'yin' | 'yang';
  hasHint?: boolean;
}

interface Concept {
  id: string;
  key: string;
  text: string;
  answer: 'yin' | 'yang';
  hint?: string;
}

const CONCEPT_DEFS: ConceptDef[] = [
  { id: '1', key: 'sun', answer: 'yang' },
  { id: '2', key: 'moon', answer: 'yin' },
  { id: '3', key: 'mountain', answer: 'yang', hasHint: true },
  { id: '4', key: 'valley', answer: 'yin', hasHint: true },
  { id: '5', key: 'fire', answer: 'yang' },
  { id: '6', key: 'water', answer: 'yin' },
  { id: '7', key: 'summer', answer: 'yang' },
  { id: '8', key: 'winter', answer: 'yin' },
  { id: '9', key: 'day', answer: 'yang' },
  { id: '10', key: 'night', answer: 'yin' },
  { id: '11', key: 'breathIn', answer: 'yang', hasHint: true },
  { id: '12', key: 'breathOut', answer: 'yin', hasHint: true },
  { id: '13', key: 'thunder', answer: 'yang', hasHint: true },
  { id: '14', key: 'earth', answer: 'yin', hasHint: true },
  { id: '15', key: 'heaven', answer: 'yang', hasHint: true },
  { id: '16', key: 'lake', answer: 'yin', hasHint: true },
  { id: '17', key: 'rising', answer: 'yang' },
  { id: '18', key: 'descending', answer: 'yin' },
  { id: '19', key: 'dragon', answer: 'yang', hasHint: true },
  { id: '20', key: 'tiger', answer: 'yin', hasHint: true },
  { id: '21', key: 'seed', answer: 'yin', hasHint: true },
  { id: '22', key: 'flower', answer: 'yang', hasHint: true },
  { id: '23', key: 'stone', answer: 'yang', hasHint: true },
  { id: '24', key: 'cloud', answer: 'yin', hasHint: true },
];

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const ROUND_SIZE = 12;

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function BalanceGameScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('balance').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('balance');
    setShowTutorial(false);
  }, []);

  const [conceptDefs] = useState(() => shuffleArray(CONCEPT_DEFS).slice(0, ROUND_SIZE));
  const concepts: Concept[] = useMemo(() => conceptDefs.map(def => ({
    id: def.id,
    key: def.key,
    text: t(`balance.concepts.${def.key}` as any),
    answer: def.answer,
    hint: def.hasHint ? t(`balance.hints.${def.key}` as any) : undefined,
  })), [conceptDefs, t]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const translateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);

  const styles = useMemo(() => createStyles(theme, screenWidth), [theme, screenWidth]);

  const current = concepts[currentIndex];

  const advanceCard = useCallback((answer: 'yin' | 'yang') => {
    if (!current) return;

    const correct = answer === current.answer;
    setLastResult(correct ? 'correct' : 'wrong');

    if (correct) {
      haptics.success();
      setScore(s => s + 1);
      setStreak(s => s + 1);
    } else {
      haptics.warning();
      setStreak(0);
    }

    // Brief pause to let user read the result
    setTimeout(() => {
      setLastResult(null);
      if (currentIndex + 1 >= concepts.length) {
        setIsFinished(true);
      } else {
        setCurrentIndex(i => i + 1);
        translateX.value = 0;
        cardOpacity.value = 1;
      }
    }, 1000);
  }, [current, currentIndex, concepts.length, translateX, cardOpacity]);

  const SWIPE_THRESHOLD = screenWidth * 0.25;

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_THRESHOLD) {
        // Swipe left → Yin
        translateX.value = withTiming(-screenWidth, { duration: 250 });
        cardOpacity.value = withTiming(0, { duration: 250 });
        runOnJS(advanceCard)('yin');
      } else if (e.translationX > SWIPE_THRESHOLD) {
        // Swipe right → Yang
        translateX.value = withTiming(screenWidth, { duration: 250 });
        cardOpacity.value = withTiming(0, { duration: 250 });
        runOnJS(advanceCard)('yang');
      } else {
        // Snap back
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(
      translateX.value,
      [-screenWidth * 0.5, 0, screenWidth * 0.5],
      [-12, 0, 12],
      Extrapolation.CLAMP,
    );
    return {
      transform: [
        { translateX: translateX.value },
        { rotate: `${rotation}deg` },
      ],
      opacity: cardOpacity.value,
    };
  });

  const yinIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  const yangIndicatorStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const scorePercent = Math.round((score / concepts.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 1, 'balance', scorePercent);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [score, concepts.length, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  // ── Result Screen ──
  if (isFinished) {
    const scorePercent = Math.round((score / concepts.length) * 100);
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;
    const message =
      stars === 3
        ? t('balance.resultMessage3Stars')
        : stars === 2
          ? t('balance.resultMessage2Stars')
          : t('balance.resultMessage1Star');

    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.resultContainer}>
          <Animated.View entering={FadeInUp.duration(500)}>
            <Text style={styles.resultStars}>
              {Array.from({ length: 3 }, (_, i) =>
                i < stars ? '\u2605' : '\u2606'
              ).join(' ')}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(500).delay(150)}>
            <Text style={styles.resultScore}>
              {score} / {concepts.length}
            </Text>
            <Text style={styles.resultLabel}>{t('balance.correct')}</Text>
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(400)}>
            <Text style={styles.resultMessage}>{message}</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(400).delay(600)}>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
              activeOpacity={0.8}
            >
              <Text style={styles.completeButtonText}>{t('common.continue')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScreenContainer>
    );
  }

  // ── Game Screen ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <GameTutorialSheet
        isOpen={showTutorial}
        onClose={handleTutorialClose}
        gameTitle={t('learning.balanceTitle')}
        animation={<BalanceTutorialAnimation />}
        instructions={[
          t('tutorial.balance.instruction1'),
          t('tutorial.balance.instruction2'),
          t('tutorial.balance.instruction3'),
        ]}
      />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>

        <View style={styles.scoreRow}>
          <Text style={styles.scoreText}>
            {currentIndex + 1} / {concepts.length}
          </Text>
          {streak >= 3 && (
            <Text style={styles.streakText}>{t('balance.streak', { count: streak })}</Text>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setShowTutorial(true)}
          style={styles.helpButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.helpButtonText}>?</Text>
        </TouchableOpacity>
      </View>

      {/* Instructions */}
      <View style={styles.instructionBar}>
        <Text style={styles.instructionText}>
          {t('balance.instruction')}
        </Text>
      </View>

      {/* Direction indicators */}
      <View style={styles.directionHints}>
        <Animated.View style={[styles.directionHint, yinIndicatorStyle]}>
          <Text style={styles.directionHintYin}>{t('common.yin')}</Text>
          <View style={styles.yinLineSmall}>
            <View style={styles.yinSegmentSmall} />
            <View style={{ width: 6 }} />
            <View style={styles.yinSegmentSmall} />
          </View>
        </Animated.View>
        <Animated.View style={[styles.directionHint, styles.directionHintRight, yangIndicatorStyle]}>
          <Text style={styles.directionHintYang}>{t('common.yang')}</Text>
          <View style={[styles.yangLineSmall, { backgroundColor: theme.colors.goldPrimary }]} />
        </Animated.View>
      </View>

      {/* Card area */}
      <View style={styles.cardArea}>
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.card, cardAnimatedStyle]}>
            <Text style={styles.cardText}>{current?.text}</Text>
            {current?.hint && (
              <Text style={styles.cardHint}>{current.hint}</Text>
            )}
          </Animated.View>
        </GestureDetector>

        {/* Result feedback */}
        {lastResult && (
          <Animated.View
            entering={FadeIn.duration(250)}
            style={[
              styles.resultFeedback,
              lastResult === 'correct' ? styles.resultCorrect : styles.resultWrong,
            ]}
          >
            <Text style={[
              styles.resultFeedbackTitle,
              lastResult === 'correct' ? styles.resultFeedbackTitleCorrect : styles.resultFeedbackTitleWrong,
            ]}>
              {lastResult === 'correct' ? t('balance.correct') : t('balance.notQuite')}
            </Text>
            <Text style={styles.resultFeedbackAnswer}>
              {current?.answer === 'yin' ? t('balance.isYin', { text: current?.text }) : t('balance.isYang', { text: current?.text })}
            </Text>
          </Animated.View>
        )}
      </View>

      {/* Bottom labels */}
      <View style={styles.bottomLabels}>
        <Text style={styles.swipeLabel}>{t('balance.swipeLabelYin')}</Text>
        <Text style={styles.swipeLabel}>{t('balance.swipeLabelYang')}</Text>
      </View>
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  screenWidth: number,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: {
      padding: theme.spacing.tight,
    },
    backArrow: {
      fontSize: 24,
      color: theme.colors.goldPrimary,
    },
    scoreRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    helpButton: {
      padding: theme.spacing.tight,
    },
    helpButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldMuted,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    scoreText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    streakText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },

    // Instructions
    instructionBar: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.default,
    },
    instructionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      textAlign: 'center',
    },

    // Direction indicators
    directionHints: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.relaxed,
      marginTop: theme.spacing.compact,
    },
    directionHint: {
      alignItems: 'center',
      gap: 6,
    },
    directionHintRight: {
      alignItems: 'center',
    },
    directionHintYin: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
    },
    directionHintYang: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
    },
    yinLineSmall: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    yinSegmentSmall: {
      width: 16,
      height: 2,
      backgroundColor: theme.colors.textTertiary,
      borderRadius: 1,
    },
    yangLineSmall: {
      width: 38,
      height: 2,
      borderRadius: 1,
    },

    // Card
    cardArea: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    card: {
      width: screenWidth - 80,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.large,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: theme.spacing.spacious + theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    cardHint: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.default,
    },

    // Result feedback
    resultFeedback: {
      position: 'absolute',
      bottom: theme.spacing.spacious,
      width: screenWidth - 80,
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingVertical: theme.spacing.default,
      borderRadius: theme.radius.medium,
    },
    resultCorrect: {
      backgroundColor: 'rgba(16, 185, 129, 0.12)',
    },
    resultWrong: {
      backgroundColor: 'rgba(239, 68, 68, 0.10)',
    },
    resultFeedbackTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    resultFeedbackTitleCorrect: {
      color: theme.colors.success,
    },
    resultFeedbackTitleWrong: {
      color: theme.colors.error,
    },
    resultFeedbackAnswer: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      marginTop: 4,
    },

    // Bottom labels
    bottomLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.spacious,
      paddingBottom: theme.spacing.relaxed + theme.spacing.compact,
    },
    swipeLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.wide,
    },

    // ── Result Screen ──
    resultContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
    },
    resultStars: {
      fontSize: 32,
      color: theme.colors.goldPrimary,
      letterSpacing: 8,
      marginBottom: theme.spacing.relaxed,
    },
    resultScore: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    resultLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
      marginTop: 4,
      marginBottom: theme.spacing.relaxed,
    },
    resultMessage: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 26,
      marginBottom: theme.spacing.spacious,
      paddingHorizontal: theme.spacing.default,
    },
    completeButton: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 200,
      alignItems: 'center',
    },
    completeButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
    },
  });
