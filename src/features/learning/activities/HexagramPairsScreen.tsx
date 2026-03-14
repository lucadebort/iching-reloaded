/**
 * "Hexagram Pairs" — Gate III, Activity 4
 * Teaches the 32 complementary pairs: each hexagram paired with
 * its inverse (flipped) or complement (all lines reversed).
 * Interactive quiz: given a hexagram, identify its pair.
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { getHexagramSummary } from '../../../lib/hexagram-loader';
import { calculateHexagramNumber } from '../../../lib/hexagram-calculator';
import { getHexagramLines } from '../../../lib/hexagram-lookup';

// ────────────────────────────────
// Canonical line display
// ────────────────────────────────

function HexagramLines({
  hexNum,
  lineWidth,
  lineHeight,
  gap,
}: {
  hexNum: number;
  lineWidth: number;
  lineHeight: number;
  gap: number;
}) {
  const { theme } = useTheme();
  const lines = getHexagramLines(hexNum);
  const yin_gap = Math.round(lineWidth * 0.12);
  return (
    <View style={{ gap, alignItems: 'center' }}>
      {[...lines].reverse().map((isYang, i) => {
        if (isYang) {
          return (
            <View key={i} style={{ width: lineWidth, height: lineHeight, backgroundColor: theme.colors.goldMuted, borderRadius: lineHeight / 2 }} />
          );
        }
        const seg = (lineWidth - yin_gap) / 2;
        return (
          <View key={i} style={{ flexDirection: 'row', width: lineWidth }}>
            <View style={{ width: seg, height: lineHeight, backgroundColor: theme.colors.goldMuted, borderRadius: lineHeight / 2 }} />
            <View style={{ width: yin_gap }} />
            <View style={{ width: seg, height: lineHeight, backgroundColor: theme.colors.goldMuted, borderRadius: lineHeight / 2 }} />
          </View>
        );
      })}
    </View>
  );
}
import { shuffleArray } from '../../../utils/array';

// ────────────────────────────────
// Pair Logic
// ────────────────────────────────

/** Get the inverse (upside-down) of a hexagram */
function getInverseNumber(hexNum: number): number {
  const lines = getHexagramLines(hexNum);
  const reversed = [...lines].reverse().map((b: boolean) => (b ? 7 : 8));
  return calculateHexagramNumber(reversed);
}

/** Get the complement (all lines flipped) of a hexagram */
function getComplementNumber(hexNum: number): number {
  const lines = getHexagramLines(hexNum);
  const flipped = lines.map((b: boolean) => (b ? 8 : 7));
  return calculateHexagramNumber(flipped);
}

/** Get the natural pair: inverse if different, complement if inverse = self */
function getPairNumber(hexNum: number): number {
  const inv = getInverseNumber(hexNum);
  if (inv !== hexNum) return inv;
  return getComplementNumber(hexNum);
}

/** Is this pair an inverse (vs complement)? */
function isInversePair(hexNum: number): boolean {
  return getInverseNumber(hexNum) !== hexNum;
}

/** Generate the 32 unique pairs */
function generatePairs(): { a: number; b: number }[] {
  const seen = new Set<number>();
  const pairs: { a: number; b: number }[] = [];
  for (let i = 1; i <= 64; i++) {
    if (seen.has(i)) continue;
    const pair = getPairNumber(i);
    pairs.push({ a: i, b: pair });
    seen.add(i);
    seen.add(pair);
  }
  return pairs;
}

const QUESTIONS_PER_ROUND = 8;

interface PairQuestion {
  hexNum: number;
  correctAnswer: number;
  isInverse: boolean;
  options: number[]; // 4 choices including correct
}

function generateQuestions(): PairQuestion[] {
  const allPairs = generatePairs();
  const selected = shuffleArray(allPairs).slice(0, QUESTIONS_PER_ROUND);

  return selected.map((pair) => {
    // Randomly ask from either direction
    const askFrom = Math.random() < 0.5 ? pair.a : pair.b;
    const answer = askFrom === pair.a ? pair.b : pair.a;
    const inverse = isInversePair(askFrom);

    // Generate 3 wrong options (random hexagrams, not the answer or the source)
    const wrongs: number[] = [];
    while (wrongs.length < 3) {
      const r = Math.floor(Math.random() * 64) + 1;
      if (r !== askFrom && r !== answer && !wrongs.includes(r)) {
        wrongs.push(r);
      }
    }

    const options = shuffleArray([answer, ...wrongs]);
    return {
      hexNum: askFrom,
      correctAnswer: answer,
      isInverse: inverse,
      options,
    };
  });
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function HexagramPairsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [questions] = useState(generateQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const question = questions[questionIndex];
  const hexSummary = question ? getHexagramSummary(question.hexNum) : null;

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (showResult || !question) return;
      const selected = question.options[optionIndex];
      setSelectedIndex(optionIndex);
      setShowResult(true);
      if (selected === question.correctAnswer) {
        haptics.success();
        setCorrectCount((c) => c + 1);
      } else {
        haptics.warning();
      }
    },
    [showResult, question],
  );

  const handleNext = useCallback(() => {
    haptics.selection();
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedIndex(null);
      setShowResult(false);
    } else {
      setIsFinished(true);
    }
  }, [questionIndex, questions.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const score = Math.round((correctCount / questions.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 3, 'hexagram-pairs', Math.max(score, 20));
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [correctCount, questions.length, navigation]);

  // ── Result Screen ──
  if (isFinished) {
    const score = Math.round((correctCount / questions.length) * 100);
    const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;
    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.topTitle}>{t('hexagramPairs.screenTitle')}</Text>
          </View>
          <View style={styles.backButton} />
        </View>
        <View style={styles.resultContainer}>
          <Animated.View entering={FadeIn.duration(500)} style={styles.resultCard}>
            <Text style={styles.resultStars}>
              {Array.from({ length: 3 }, (_, i) => (i < stars ? '\u2605' : '\u2606')).join(' ')}
            </Text>
            <Text style={styles.resultScore}>{correctCount} / {questions.length}</Text>
            <Text style={styles.resultLabel}>{t('hexagramPairs.resultLabel')}</Text>
          </Animated.View>
          <TouchableOpacity style={styles.completeButton} onPress={handleComplete} activeOpacity={0.8}>
            <Text style={styles.completeButtonText}>{t('hexagramPairs.complete')}</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  // ── Quiz Screen ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('hexagramPairs.screenTitle')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* Progress */}
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${((questionIndex + 1) / questions.length) * 100}%` }]} />
      </View>

      <View style={styles.quizBody}>
        <Animated.View entering={FadeIn.duration(400)} key={questionIndex} style={styles.questionCard}>
          {/* Source hexagram */}
          <View style={styles.sourceHexagram}>
            <Text style={styles.sourceNumber}>{question.hexNum}</Text>
            <HexagramLines hexNum={question.hexNum} lineWidth={100} lineHeight={6} gap={9} />
            <Text style={styles.sourceName}>{hexSummary?.name}</Text>
            <Text style={styles.sourceChinese}>{hexSummary?.chinese} · {hexSummary?.pinyin}</Text>
          </View>

          {/* Question */}
          <Text style={styles.questionText}>
            {question.isInverse ? t('hexagramPairs.whichInverse') : t('hexagramPairs.whichComplement')}
          </Text>

          {/* Options */}
          <View style={styles.optionsGrid}>
            {question.options.map((hexNum, i) => {
              const optSummary = getHexagramSummary(hexNum);
              const isSelected = selectedIndex === i;
              const isCorrect = hexNum === question.correctAnswer;
              let cardStyle = styles.optionCard;
              if (showResult && isCorrect) {
                cardStyle = { ...styles.optionCard, ...styles.optionCorrect };
              } else if (showResult && isSelected && !isCorrect) {
                cardStyle = { ...styles.optionCard, ...styles.optionWrong };
              }
              return (
                <TouchableOpacity
                  key={i}
                  style={cardStyle}
                  onPress={() => handleAnswer(i)}
                  activeOpacity={0.8}
                  disabled={showResult}
                >
                  <Text style={styles.optionNumber}>{hexNum}</Text>
                  <HexagramLines hexNum={hexNum} lineWidth={56} lineHeight={4} gap={5} />
                  <Text style={styles.optionName} numberOfLines={1}>{optSummary?.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Explanation — only on wrong answer */}
          {showResult && selectedIndex !== null && question.options[selectedIndex] !== question.correctAnswer && (
            <Animated.View entering={FadeInUp.duration(300)} style={styles.explanationBox}>
              <Text style={styles.explanationText}>
                {question.isInverse ? t('hexagramPairs.inverseExplanation') : t('hexagramPairs.complementExplanation')}
              </Text>
            </Animated.View>
          )}
        </Animated.View>
      </View>

      {/* Next button */}
      {showResult && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.bottomBar}>
          <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
            <Text style={styles.nextButtonText}>
              {questionIndex + 1 < questions.length ? t('hexagramPairs.next') : t('hexagramPairs.seeResults')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: { width: 40, padding: theme.spacing.tight },
    backArrow: { fontSize: 24, color: theme.colors.goldPrimary },
    topBarCenter: { flex: 1, alignItems: 'center' },
    topTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    progressBarBg: {
      height: 3,
      backgroundColor: theme.colors.gray800,
      marginHorizontal: theme.spacing.default,
      borderRadius: 2,
    },
    progressBarFill: {
      height: 3,
      backgroundColor: theme.colors.etherealIndigo,
      borderRadius: 2,
    },
    quizBody: {
      flex: 1,
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.relaxed,
    },
    questionCard: {
      alignItems: 'center',
    },
    sourceHexagram: {
      alignItems: 'center',
      marginBottom: theme.spacing.relaxed,
      gap: 6,
    },
    sourceNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldMuted,
    },
    sourceName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginTop: 2,
    },
    sourceChinese: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
    questionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
    },
    optionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.compact,
      justifyContent: 'center',
    },
    optionCard: {
      width: '46%',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.compact,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 4,
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(76, 175, 80, 0.08)',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: 'rgba(244, 67, 54, 0.08)',
    },
    optionNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
    },
    optionName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    explanationBox: {
      marginTop: theme.spacing.relaxed,
      padding: theme.spacing.default,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.etherealIndigo,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      width: '100%',
    },
    explanationText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    bottomBar: {
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      paddingBottom: theme.spacing.relaxed,
    },
    nextButton: {
      backgroundColor: theme.colors.etherealIndigo,
      borderRadius: theme.radius.medium,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 180,
      alignItems: 'center',
    },
    nextButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: '#fff',
    },
    // Result
    resultContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.relaxed,
    },
    resultCard: { alignItems: 'center', marginBottom: theme.spacing.spacious },
    resultStars: { fontSize: 32, color: theme.colors.goldPrimary, marginBottom: theme.spacing.default },
    resultScore: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.tight,
    },
    resultLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
    },
    completeButton: {
      backgroundColor: theme.colors.etherealIndigo,
      borderRadius: theme.radius.medium,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 180,
      alignItems: 'center',
    },
    completeButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: '#fff',
    },
  });
