/**
 * "The Lines" — Gate I, Activity 3
 * Interactive practice building yin and yang lines.
 * Progressive phases: single lines → bigrams → trigrams (bridge to Gate II).
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { TheLinesTutorialAnimation } from '../../../components/ui/animations/TheLinesTutorialAnimation';

// ────────────────────────────────
// Types & Data
// ────────────────────────────────

type LineType = 'yang' | 'yin';

interface ChallengeDef {
  id: string;
  key: string;
  answer: LineType[];
  phase: number;
  hasExplanation?: boolean;
}

interface Challenge extends ChallengeDef {
  prompt: string;
  explanation?: string;
}

// ── Challenge Pools (per phase) ──
// Each session picks a random subset, so the user sees fresh questions.
// Prompts and explanations are resolved from i18n at render time.

const PHASE_1_POOL: ChallengeDef[] = [
  { id: 'p1-1', key: 'p1_1', answer: ['yang'], phase: 1 },
  { id: 'p1-2', key: 'p1_2', answer: ['yin'], phase: 1 },
  { id: 'p1-3', key: 'p1_3', answer: ['yang'], phase: 1 },
  { id: 'p1-4', key: 'p1_4', answer: ['yin'], phase: 1 },
  { id: 'p1-5', key: 'p1_5', answer: ['yang'], phase: 1 },
  { id: 'p1-6', key: 'p1_6', answer: ['yin'], phase: 1 },
  { id: 'p1-7', key: 'p1_7', answer: ['yin'], phase: 1 },
  { id: 'p1-8', key: 'p1_8', answer: ['yang'], phase: 1 },
  { id: 'p1-9', key: 'p1_9', answer: ['yang'], phase: 1 },
  { id: 'p1-10', key: 'p1_10', answer: ['yin'], phase: 1 },
];

const PHASE_2_POOL: ChallengeDef[] = [
  { id: 'p2-1', key: 'p2_1', answer: ['yang', 'yang'], phase: 2, hasExplanation: true },
  { id: 'p2-2', key: 'p2_2', answer: ['yin', 'yin'], phase: 2, hasExplanation: true },
  { id: 'p2-3', key: 'p2_3', answer: ['yin', 'yang'], phase: 2, hasExplanation: true },
  { id: 'p2-4', key: 'p2_4', answer: ['yang', 'yin'], phase: 2, hasExplanation: true },
  { id: 'p2-5', key: 'p2_5', answer: ['yin', 'yang'], phase: 2, hasExplanation: true },
  { id: 'p2-6', key: 'p2_6', answer: ['yang', 'yin'], phase: 2, hasExplanation: true },
  { id: 'p2-7', key: 'p2_7', answer: ['yang', 'yang'], phase: 2, hasExplanation: true },
  { id: 'p2-8', key: 'p2_8', answer: ['yin', 'yin'], phase: 2, hasExplanation: true },
];

const PHASE_3_POOL: ChallengeDef[] = [
  { id: 'p3-1', key: 'p3_1', answer: ['yang', 'yang', 'yang'], phase: 3, hasExplanation: true },
  { id: 'p3-2', key: 'p3_2', answer: ['yin', 'yin', 'yin'], phase: 3, hasExplanation: true },
  { id: 'p3-3', key: 'p3_3', answer: ['yin', 'yang', 'yin'], phase: 3, hasExplanation: true },
  { id: 'p3-4', key: 'p3_4', answer: ['yang', 'yin', 'yang'], phase: 3, hasExplanation: true },
  { id: 'p3-5', key: 'p3_5', answer: ['yang', 'yin', 'yin'], phase: 3, hasExplanation: true },
  { id: 'p3-6', key: 'p3_6', answer: ['yin', 'yang', 'yang'], phase: 3, hasExplanation: true },
  { id: 'p3-7', key: 'p3_7', answer: ['yin', 'yin', 'yang'], phase: 3, hasExplanation: true },
  { id: 'p3-8', key: 'p3_8', answer: ['yang', 'yang', 'yin'], phase: 3, hasExplanation: true },
];

// How many challenges per phase in a session
const PHASE_1_COUNT = 4;
const PHASE_2_COUNT = 4;
const PHASE_3_COUNT = 4;

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function buildSessionDefs(): ChallengeDef[] {
  const p1 = shuffleArray(PHASE_1_POOL).slice(0, PHASE_1_COUNT);
  const p2 = shuffleArray(PHASE_2_POOL).slice(0, PHASE_2_COUNT);
  const p3 = shuffleArray(PHASE_3_POOL).slice(0, PHASE_3_COUNT);
  return [...p1, ...p2, ...p3];
}

// Phase titles/subtitles are now sourced from i18n inside the component

// ────────────────────────────────
// Line Display Components
// ────────────────────────────────

function DisplayLine({ type, color, width = 120 }: { type: LineType; color: string; width?: number }) {
  if (type === 'yang') {
    return (
      <Animated.View
        entering={FadeInDown.duration(300)}
        style={{ width, height: 5, backgroundColor: color, borderRadius: 2.5 }}
      />
    );
  }
  const segment = (width - 14) / 2;
  return (
    <Animated.View entering={FadeInDown.duration(300)} style={{ flexDirection: 'row', width }}>
      <View style={{ width: segment, height: 5, backgroundColor: color, borderRadius: 2.5 }} />
      <View style={{ width: 14 }} />
      <View style={{ width: segment, height: 5, backgroundColor: color, borderRadius: 2.5 }} />
    </Animated.View>
  );
}

function EmptySlot({ width = 120, theme }: { width?: number; theme: ReturnType<typeof import('../../../design/theme').createTheme> }) {
  return (
    <View
      style={{
        width,
        height: 5,
        borderRadius: 2.5,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.gray700,
        opacity: 0.4,
      }}
    />
  );
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function TheLinesScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('the_lines').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('the_lines');
    setShowTutorial(false);
  }, []);

  const [challengeDefs] = useState(() => buildSessionDefs());
  const challenges: Challenge[] = useMemo(() => challengeDefs.map(def => ({
    ...def,
    prompt: t(`theLines.challenges.${def.key}.prompt` as any),
    explanation: def.hasExplanation ? t(`theLines.challenges.${def.key}.explanation` as any) : undefined,
  })), [challengeDefs, t]);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [builtLines, setBuiltLines] = useState<LineType[]>([]);
  const [showResult, setShowResult] = useState<'correct' | 'wrong' | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(1);

  const styles = useMemo(() => createStyles(theme, screenWidth), [theme, screenWidth]);
  const challenge = challenges[challengeIndex];

  const neededLines = challenge?.answer.length ?? 0;
  const nextLineIndex = builtLines.length;

  const addLine = useCallback((type: LineType) => {
    if (!challenge || showResult) return;

    const newLines = [...builtLines, type];
    setBuiltLines(newLines);

    if (type === 'yang') {
      haptics.yangLine();
    } else {
      haptics.yinLine();
    }

    // Check if complete
    if (newLines.length === challenge.answer.length) {
      const isCorrect = newLines.every((l, i) => l === challenge.answer[i]);
      setShowResult(isCorrect ? 'correct' : 'wrong');

      if (isCorrect) {
        setCorrect(c => c + 1);
        haptics.success();
        if (challenge.explanation) {
          setShowExplanation(true);
        } else {
          // Auto-advance after short delay
          setTimeout(() => advance(), 1000);
        }
      } else {
        haptics.warning();
        // Reset after showing wrong
        setTimeout(() => {
          setBuiltLines([]);
          setShowResult(null);
        }, 800);
      }
    }
  }, [builtLines, challenge, showResult]);

  const advance = useCallback(() => {
    const nextIndex = challengeIndex + 1;
    if (nextIndex >= challenges.length) {
      setIsFinished(true);
      return;
    }

    const nextChallenge = challenges[nextIndex];
    if (nextChallenge.phase !== currentPhase) {
      setCurrentPhase(nextChallenge.phase);
    }

    setChallengeIndex(nextIndex);
    setBuiltLines([]);
    setShowResult(null);
    setShowExplanation(false);
  }, [challengeIndex, currentPhase]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const scorePercent = Math.round((correct / challenges.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 1, 'the-lines', scorePercent);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [correct, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  // ── Finished Screen ──
  if (isFinished) {
    const scorePercent = Math.round((correct / challenges.length) * 100);
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;

    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.goBack')}
          >
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.finishContainer}>
          <Animated.View entering={FadeInUp.duration(500)}>
            <Text style={styles.finishStars}>
              {Array.from({ length: 3 }, (_, i) =>
                i < stars ? '\u2605' : '\u2606'
              ).join(' ')}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(500).delay(150)}>
            <Text style={styles.finishScore}>
              {correct} / {challenges.length}
            </Text>
            <Text style={styles.finishLabel}>{t('theLines.linesBuiltCorrectly')}</Text>
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(400)}>
            <Text style={styles.finishMessage}>
              {t('theLines.finishMessage')}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(400).delay(600)}>
            <TouchableOpacity
              style={styles.finishButton}
              onPress={handleComplete}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.completeActivity')}
            >
              <Text style={styles.finishButtonText}>{t('theLines.complete')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScreenContainer>
    );
  }

  // ── Challenge Screen ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <GameTutorialSheet
        isOpen={showTutorial}
        onClose={handleTutorialClose}
        gameTitle={t('learning.theLinesTitle')}
        animation={<TheLinesTutorialAnimation />}
        instructions={[
          t('tutorial.theLines.instruction1'),
          t('tutorial.theLines.instruction2'),
          t('tutorial.theLines.instruction3'),
        ]}
      />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.goBack')}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.counter}>
            {challengeIndex + 1} / {challenges.length}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowTutorial(true)}
          style={styles.helpButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.helpButtonText}>?</Text>
        </TouchableOpacity>
      </View>

      {/* Phase header */}
      <Animated.View key={`phase-${currentPhase}`} entering={FadeIn.duration(400)} style={styles.phaseHeader}>
        <Text style={styles.phaseTitle}>{t(`theLines.phaseTitles.${currentPhase}` as any)}</Text>
        <Text style={styles.phaseSubtitle}>{t(`theLines.phaseSubtitles.${currentPhase}` as any)}</Text>
      </Animated.View>

      {/* Challenge area */}
      <View style={styles.challengeArea}>
        {/* Prompt */}
        <Animated.View key={challenge.id} entering={FadeIn.duration(400)}>
          <Text style={styles.promptText}>{challenge.prompt}</Text>
        </Animated.View>

        {/* Line construction area */}
        <View style={styles.constructionArea}>
          {/* Lines are built from bottom (index 0) to top */}
          {Array.from({ length: neededLines }).reverse().map((_, reverseIndex) => {
            const lineIndex = neededLines - 1 - reverseIndex;
            const line = builtLines[lineIndex];
            return (
              <View key={lineIndex} style={styles.lineSlot}>
                {line ? (
                  <DisplayLine
                    type={line}
                    color={
                      showResult === 'wrong' && line !== challenge.answer[lineIndex]
                        ? theme.colors.error
                        : theme.colors.goldPrimary
                    }
                    width={140}
                  />
                ) : (
                  <EmptySlot width={140} theme={theme} />
                )}
              </View>
            );
          })}
        </View>

        {/* Explanation overlay */}
        {showExplanation && challenge.explanation && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.explanationBox}>
            <Text style={styles.explanationText}>{challenge.explanation}</Text>
            <TouchableOpacity
              style={styles.nextButton}
              onPress={advance}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={challengeIndex + 1 >= challenges.length ? t('theLines.finishA11y') : t('theLines.nextChallengeA11y')}
            >
              <Text style={styles.nextButtonText}>
                {challengeIndex + 1 >= challenges.length ? t('theLines.finish') : t('theLines.next')}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Success without explanation — brief auto-advance message */}
        {showResult === 'correct' && !showExplanation && (
          <Animated.View entering={FadeIn.duration(200)} style={styles.correctBadge}>
            <Text style={styles.correctBadgeText}>{t('theLines.correct')}</Text>
          </Animated.View>
        )}
      </View>

      {/* Line buttons */}
      {!showExplanation && !showResult && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.lineButtons}>
          <TouchableOpacity
            style={styles.lineButton}
            onPress={() => addLine('yang')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.addYangLine')}
          >
            <View style={styles.yangPreview}>
              <View style={[styles.yangPreviewLine, { backgroundColor: theme.colors.goldPrimary }]} />
            </View>
            <Text style={styles.lineButtonLabel}>{t('common.yang')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.lineButton}
            onPress={() => addLine('yin')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.addYinLine')}
          >
            <View style={styles.yinPreview}>
              <View style={[styles.yinPreviewSegment, { backgroundColor: theme.colors.goldPrimary }]} />
              <View style={{ width: 8 }} />
              <View style={[styles.yinPreviewSegment, { backgroundColor: theme.colors.goldPrimary }]} />
            </View>
            <Text style={styles.lineButtonLabel}>{t('common.yin')}</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Position hint */}
      {!showExplanation && !showResult && neededLines > 1 && (
        <Text style={styles.positionHint}>
          {t('theLines.buildingLine', { current: nextLineIndex + 1, total: neededLines })} {nextLineIndex === 0 ? t('theLines.bottom') : nextLineIndex === neededLines - 1 ? t('theLines.top') : ''}
        </Text>
      )}
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  _screenWidth: number,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: {
      width: 40,
      padding: theme.spacing.tight,
    },
    backArrow: {
      fontSize: 24,
      color: theme.colors.goldPrimary,
    },
    topBarCenter: {
      flex: 1,
      alignItems: 'center',
    },
    counter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    helpButton: {
      width: 40,
      padding: theme.spacing.tight,
      alignItems: 'center',
    },
    helpButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldMuted,
      fontWeight: theme.typography.fontWeight.semibold,
    },

    // Phase header
    phaseHeader: {
      alignItems: 'center',
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.compact,
    },
    phaseTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    phaseSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.widest,
      marginTop: 4,
    },

    // Challenge area
    challengeArea: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
    },
    promptText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 28,
      marginBottom: theme.spacing.spacious,
    },
    constructionArea: {
      gap: 14,
      alignItems: 'center',
      minHeight: 80,
    },
    lineSlot: {
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Explanation
    explanationBox: {
      marginTop: theme.spacing.relaxed,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
      maxWidth: 320,
    },
    explanationText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      lineHeight: 22,
      marginBottom: theme.spacing.default,
    },
    nextButton: {
      alignSelf: 'flex-end',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    nextButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },

    // Correct badge
    correctBadge: {
      marginTop: theme.spacing.default,
      backgroundColor: 'rgba(16, 185, 129, 0.12)',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
      borderRadius: theme.radius.medium,
    },
    correctBadgeText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.success,
    },

    // Line buttons
    lineButtons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.relaxed,
      paddingBottom: theme.spacing.relaxed,
    },
    lineButton: {
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed + theme.spacing.compact,
      minWidth: 120,
    },
    yangPreview: {
      marginBottom: theme.spacing.compact,
    },
    yangPreviewLine: {
      width: 48,
      height: 4,
      borderRadius: 2,
    },
    yinPreview: {
      flexDirection: 'row',
      marginBottom: theme.spacing.compact,
    },
    yinPreviewSegment: {
      width: 20,
      height: 4,
      borderRadius: 2,
    },
    lineButtonLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
      textTransform: 'uppercase',
    },

    // Position hint
    positionHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      paddingBottom: theme.spacing.default,
      opacity: 0.6,
    },

    // ── Finish Screen ──
    finishContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
    },
    finishStars: {
      fontSize: 32,
      color: theme.colors.goldPrimary,
      letterSpacing: 8,
      marginBottom: theme.spacing.relaxed,
    },
    finishScore: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    finishLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
      marginTop: 4,
      marginBottom: theme.spacing.relaxed,
    },
    finishMessage: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 26,
      marginBottom: theme.spacing.spacious,
      paddingHorizontal: theme.spacing.default,
    },
    finishButton: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 200,
      alignItems: 'center',
    },
    finishButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
    },
  });
