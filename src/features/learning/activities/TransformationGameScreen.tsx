/**
 * "The Transformation Game" — Gate IV, Activity 1
 * Given a hexagram with changing lines, identify the resulting hexagram.
 * 8 questions per round with progressive difficulty.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { getHexagramSummary } from '../../../lib/hexagram-loader';
import { getHexagramLines, hexagramComposition } from '../../../lib/hexagram-lookup';
import { calculateHexagramNumber } from '../../../lib/hexagram-calculator';
import { shuffleArray } from '../../../utils/array';
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { TransformationTutorialAnimation } from '../../../components/ui/animations/TransformationTutorialAnimation';

// ────────────────────────────────
// Question Generation
// ────────────────────────────────

const QUESTIONS_PER_ROUND = 8;

interface TransformQuestion {
  originalNumber: number;
  lines: number[]; // 6,7,8,9 values
  changingLinePositions: number[]; // 0-indexed
  futureNumber: number;
}

function generateQuestion(changingCount: number): TransformQuestion {
  // Pick a random hexagram
  const hexNum = Math.floor(Math.random() * 64) + 1;
  const boolLines = getHexagramLines(hexNum);

  // Convert to 7/8 values (7=young yang, 8=young yin)
  const baseLines: number[] = boolLines.map(isYang => isYang ? 7 : 8);

  // Pick random positions to be changing lines
  const positions = shuffleArray([0, 1, 2, 3, 4, 5]).slice(0, changingCount);

  // Make those lines changing: yang(7)->old yang(9), yin(8)->old yin(6)
  const lines: number[] = [...baseLines];
  for (const pos of positions) {
    if (lines[pos] === 7) lines[pos] = 9; // old yang
    else lines[pos] = 6; // old yin
  }

  // Calculate future hexagram
  const futureLines: number[] = lines.map(v => {
    if (v === 6) return 7; // old yin -> young yang
    if (v === 9) return 8; // old yang -> young yin
    return v;
  });
  const futureNumber = calculateHexagramNumber(futureLines);

  return {
    originalNumber: hexNum,
    lines,
    changingLinePositions: positions.sort(),
    futureNumber,
  };
}

function generateQuestions(): TransformQuestion[] {
  const questions: TransformQuestion[] = [];
  // Progressive difficulty: 1 changing line first, then 2, then 3
  for (let i = 0; i < 3; i++) questions.push(generateQuestion(1));
  for (let i = 0; i < 3; i++) questions.push(generateQuestion(2));
  for (let i = 0; i < 2; i++) questions.push(generateQuestion(3));
  return questions;
}

function getDistractors(correctNumber: number, count: number): number[] {
  const distractors: number[] = [];
  while (distractors.length < count) {
    const n = Math.floor(Math.random() * 64) + 1;
    if (n !== correctNumber && !distractors.includes(n)) {
      distractors.push(n);
    }
  }
  return distractors;
}

// ────────────────────────────────
// Mini canonical hexagram for options
// ────────────────────────────────

function MiniHexLines({
  hexNum,
  color,
}: {
  hexNum: number;
  color: string;
}) {
  const lines = getHexagramLines(hexNum);
  const w = 44;
  const h = 4;
  const gap_px = 5;
  const yin_gap = 6;
  return (
    <View style={{ gap: gap_px, alignItems: 'center' }}>
      {[...lines].reverse().map((isYang, i) => {
        if (isYang) {
          return <View key={i} style={{ width: w, height: h, backgroundColor: color, borderRadius: h / 2 }} />;
        }
        const seg = (w - yin_gap) / 2;
        return (
          <View key={i} style={{ flexDirection: 'row', width: w }}>
            <View style={{ width: seg, height: h, backgroundColor: color, borderRadius: h / 2 }} />
            <View style={{ width: yin_gap }} />
            <View style={{ width: seg, height: h, backgroundColor: color, borderRadius: h / 2 }} />
          </View>
        );
      })}
    </View>
  );
}

// ────────────────────────────────
// Line Display
// ────────────────────────────────

function TransformLine({
  value,
  width = 140,
  theme,
}: {
  value: number; // 6, 7, 8, 9
  width?: number;
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'];
}) {
  const isYang = value === 7 || value === 9;
  const isChanging = value === 6 || value === 9;
  const color = isChanging ? theme.colors.goldPrimary : theme.colors.goldMuted;
  const dotSpace = 16; // 8 margin + 8 dot width

  if (isYang) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', width: width + dotSpace }}>
        <View style={{ width, height: 6, backgroundColor: color, borderRadius: 3 }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, marginLeft: 8, backgroundColor: isChanging ? theme.colors.goldPrimary : 'transparent' }} />
      </View>
    );
  }
  const segment = (width - 16) / 2;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', width: width + dotSpace }}>
      <View style={{ flexDirection: 'row', width }}>
        <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
        <View style={{ width: 16 }} />
        <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
      </View>
      <View style={{ width: 8, height: 8, borderRadius: 4, marginLeft: 8, backgroundColor: isChanging ? theme.colors.goldPrimary : 'transparent' }} />
    </View>
  );
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function TransformationGameScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('transformation').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('transformation');
    setShowTutorial(false);
  }, []);

  const [questions] = useState(generateQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const styles = useMemo(() => createStyles(theme, screenWidth), [theme, screenWidth]);

  const question = questions[questionIndex];

  // Build 4 options for current question
  const options = useMemo(() => {
    const distractors = getDistractors(question.futureNumber, 3);
    const allOptions = [...distractors, question.futureNumber];
    const shuffled = shuffleArray(allOptions);
    return shuffled;
  }, [question]);

  const correctOptionIndex = useMemo(() =>
    options.indexOf(question.futureNumber),
    [options, question.futureNumber]
  );

  const handleAnswer = useCallback((index: number) => {
    if (showResult) return;

    setSelectedIndex(index);
    setShowResult(true);

    const isCorrect = index === correctOptionIndex;
    if (isCorrect) {
      haptics.success();
      setCorrect(c => c + 1);
    } else {
      haptics.warning();
    }

    setTimeout(() => {
      if (questionIndex + 1 >= questions.length) {
        setIsFinished(true);
      } else {
        setQuestionIndex(i => i + 1);
        setSelectedIndex(null);
        setShowResult(false);
      }
    }, 1200);
  }, [showResult, correctOptionIndex, questionIndex, questions.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const scorePercent = Math.round((correct / questions.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 4, 'transformation-game', scorePercent);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [correct, questions.length, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const original = getHexagramSummary(question.originalNumber);

  // ── Result Screen ──
  if (isFinished) {
    const scorePercent = Math.round((correct / questions.length) * 100);
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;
    const message =
      stars === 3
        ? t('transformation.result3Stars')
        : stars === 2
          ? t('transformation.result2Stars')
          : t('transformation.result1Star');

    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={t('common.goBack')}
          >
            <Text style={styles.backArrow} maxFontSizeMultiplier={1}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.resultContainer}>
          <Animated.View entering={FadeInUp.duration(500)}>
            <Text style={styles.resultStars} maxFontSizeMultiplier={1}>
              {Array.from({ length: 3 }, (_, i) =>
                i < stars ? '\u2605' : '\u2606'
              ).join(' ')}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(500).delay(150)}>
            <Text style={styles.resultScore} maxFontSizeMultiplier={1.2}>
              {correct} / {questions.length}
            </Text>
            <Text style={styles.resultLabel} maxFontSizeMultiplier={1.2}>{t('transformation.correctTransformations')}</Text>
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(400)}>
            <Text style={styles.resultMessage} maxFontSizeMultiplier={1.3}>{message}</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(400).delay(600)}>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('transformation.completeA11y')}
            >
              <Text style={styles.completeButtonText} maxFontSizeMultiplier={1.2}>{t('common.continue')}</Text>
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
        gameTitle={t('learning.transformationGameTitle')}
        animation={<TransformationTutorialAnimation />}
        instructions={[
          t('tutorial.transformation.instruction1'),
          t('tutorial.transformation.instruction2'),
          t('tutorial.transformation.instruction3'),
        ]}
      />

      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel={t('common.goBack')}
        >
          <Text style={styles.backArrow} maxFontSizeMultiplier={1}>{'\u2190'}</Text>
        </TouchableOpacity>

        <View style={styles.counterRow}>
          <Text style={styles.counter} maxFontSizeMultiplier={1.2}>
            {t('transformation.counter', { current: questionIndex + 1, total: questions.length })}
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

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${((questionIndex + (showResult ? 1 : 0)) / questions.length) * 100}%` },
          ]}
        />
      </View>

      <View style={styles.questionArea}>
        {/* Question prompt */}
        <Animated.View key={questionIndex} entering={FadeIn.duration(300)} style={styles.questionContent}>
          <Text style={styles.questionLabel} maxFontSizeMultiplier={1.2}>{t('transformation.header')}</Text>

          <Text style={styles.hexNumber} maxFontSizeMultiplier={1.2}>{question.originalNumber}</Text>

          {/* Lines with changing markers */}
          <View style={styles.linesContainer}>
            {[...question.lines].reverse().map((value, reverseIndex) => {
              const lineIndex = question.lines.length - 1 - reverseIndex;
              return (
                <View key={lineIndex} style={styles.lineRow}>
                  <Text style={styles.lineNumber} maxFontSizeMultiplier={1.2}>{lineIndex + 1}</Text>
                  <TransformLine value={value} theme={theme} width={140} />
                </View>
              );
            })}
          </View>

          <Text style={styles.hexagramName} maxFontSizeMultiplier={1.2}>{original?.name}</Text>
          <Text style={styles.hexagramMeta} maxFontSizeMultiplier={1.2}>
            {original?.chinese} · {original?.pinyin}
          </Text>

          <Text style={styles.changingHint} maxFontSizeMultiplier={1.2}>
            {t('transformation.changingLine', { count: question.changingLinePositions.length })} {t('transformation.goldDots')}
          </Text>
        </Animated.View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {options.map((hexNum, index) => {
            const hex = getHexagramSummary(hexNum);
            const isSelected = selectedIndex === index;
            const isCorrect = index === correctOptionIndex;
            const showCorrect = showResult && isCorrect;
            const showWrong = showResult && isSelected && !isCorrect;

            return (
              <TouchableOpacity
                key={`${questionIndex}-${index}`}
                style={[
                  styles.optionButton,
                  showCorrect && styles.optionCorrect,
                  showWrong && styles.optionWrong,
                ]}
                onPress={() => handleAnswer(index)}
                activeOpacity={0.7}
                disabled={showResult}
                accessibilityRole="button"
                accessibilityLabel={hex?.name ?? t('contextMenu.hexagramFallback', { number: hexNum })}
              >
                <View style={styles.optionHexCol}>
                  <Text style={[
                    styles.optionNumber,
                    showCorrect && styles.optionTextCorrect,
                    showWrong && styles.optionTextWrong,
                  ]} maxFontSizeMultiplier={1.2}>{hexNum}</Text>
                  <MiniHexLines
                    hexNum={hexNum}
                    color={showCorrect ? theme.colors.success : showWrong ? theme.colors.error : theme.colors.goldMuted}
                  />
                </View>
                <View style={styles.optionTextCol}>
                  <Text style={[
                    styles.optionText,
                    showCorrect && styles.optionTextCorrect,
                    showWrong && styles.optionTextWrong,
                  ]} maxFontSizeMultiplier={1.3}>
                    {hex?.name}
                  </Text>
                  <Text style={[
                    styles.optionMeta,
                    showCorrect && styles.optionTextCorrect,
                    showWrong && styles.optionTextWrong,
                  ]} maxFontSizeMultiplier={1.2}>
                    {hex?.chinese} · {hex?.pinyin}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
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
    counterRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    counter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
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

    // Progress bar
    progressBar: {
      height: 3,
      backgroundColor: theme.colors.border,
      marginHorizontal: theme.spacing.default,
      borderRadius: 1.5,
      overflow: 'hidden',
    },
    progressFill: {
      height: 3,
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: 1.5,
    },

    // Question area
    questionArea: {
      flex: 1,
      paddingHorizontal: theme.spacing.relaxed,
      justifyContent: 'center',
    },
    questionContent: {
      alignItems: 'center',
      marginBottom: theme.spacing.relaxed,
    },
    questionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      textTransform: 'uppercase' as const,
      textAlign: 'center' as const,
      marginBottom: theme.spacing.default,
    },
    hexNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldMuted,
      marginBottom: theme.spacing.compact,
    },
    hexagramName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing.compact,
    },
    hexagramMeta: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    linesContainer: {
      gap: 8,
      alignItems: 'center',
    },
    lineRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    lineNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      width: 14,
      textAlign: 'right',
    },
    changingHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
      marginTop: theme.spacing.compact,
    },

    // Options
    optionsContainer: {
      gap: theme.spacing.compact,
    },
    optionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.default,
      gap: 12,
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(16, 185, 129, 0.10)',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: 'rgba(239, 68, 68, 0.08)',
    },
    optionHexCol: {
      alignItems: 'center',
      gap: 4,
    },
    optionNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
    },
    optionTextCol: {
      flex: 1,
    },
    optionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
    },
    optionTextCorrect: {
      color: theme.colors.success,
      fontWeight: theme.typography.fontWeight.medium,
    },
    optionTextWrong: {
      color: theme.colors.error,
    },
    optionMeta: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginTop: 2,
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
