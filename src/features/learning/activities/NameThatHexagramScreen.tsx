/**
 * "Name That Hexagram" — Gate III, Activity 2
 * 4-choice quiz: given a hexagram symbol, pick its name.
 * 10 questions per round. Progressive difficulty.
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
import { getAllHexagramSummaries, type HexagramSummary } from '../../../lib/hexagram-loader';
import { getHexagramLines } from '../../../lib/hexagram-lookup';
import { shuffleArray } from '../../../utils/array';
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { NameHexagramTutorialAnimation } from '../../../components/ui/animations/NameHexagramTutorialAnimation';

// ────────────────────────────────
// Line Display Component
// ────────────────────────────────

function HexagramLine({ isYang, width = 100, color }: { isYang: boolean; width?: number; color: string }) {
  if (isYang) {
    return <View style={{ width, height: 5, backgroundColor: color, borderRadius: 2.5 }} />;
  }
  const segment = (width - 12) / 2;
  return (
    <View style={{ flexDirection: 'row', width }}>
      <View style={{ width: segment, height: 5, backgroundColor: color, borderRadius: 2.5 }} />
      <View style={{ width: 12 }} />
      <View style={{ width: segment, height: 5, backgroundColor: color, borderRadius: 2.5 }} />
    </View>
  );
}

// ────────────────────────────────
// Quiz Generation
// ────────────────────────────────

const QUESTIONS_PER_ROUND = 10;
const OPTIONS_PER_QUESTION = 4;

interface OptionData {
  name: string;
  chinese: string;
  pinyin: string;
}

interface QuizQuestion {
  hexagram: HexagramSummary;
  options: OptionData[];
  correctIndex: number;
}

function generateQuestions(): QuizQuestion[] {
  const allHexagrams = getAllHexagramSummaries();
  const selected = shuffleArray(allHexagrams).slice(0, QUESTIONS_PER_ROUND);

  return selected.map(hexagram => {
    // Get 3 random distractors
    const distractors = shuffleArray(
      allHexagrams.filter(h => h.number !== hexagram.number)
    )
      .slice(0, OPTIONS_PER_QUESTION - 1)
      .map(h => ({ name: h.name, chinese: h.chinese, pinyin: h.pinyin }));

    // Insert correct answer at random position
    const options = [...distractors];
    const correctIndex = Math.floor(Math.random() * OPTIONS_PER_QUESTION);
    options.splice(correctIndex, 0, { name: hexagram.name, chinese: hexagram.chinese, pinyin: hexagram.pinyin });

    return {
      hexagram,
      options,
      correctIndex,
    };
  });
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function NameThatHexagramScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('name_hexagram').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('name_hexagram');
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

  const handleAnswer = useCallback((index: number) => {
    if (showResult) return;

    setSelectedIndex(index);
    setShowResult(true);

    const isCorrect = index === question.correctIndex;
    if (isCorrect) {
      haptics.success();
      setCorrect(c => c + 1);
    } else {
      haptics.warning();
    }

    // Auto-advance after delay
    setTimeout(() => {
      if (questionIndex + 1 >= questions.length) {
        setIsFinished(true);
      } else {
        setQuestionIndex(i => i + 1);
        setSelectedIndex(null);
        setShowResult(false);
      }
    }, 1200);
  }, [showResult, question, questionIndex, questions.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const scorePercent = Math.round((correct / questions.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 3, 'name-hexagram', scorePercent);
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

  // ── Result Screen ──
  if (isFinished) {
    const scorePercent = Math.round((correct / questions.length) * 100);
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;
    const message =
      stars === 3
        ? t('nameHexagram.result3Stars')
        : stars === 2
          ? t('nameHexagram.result2Stars')
          : t('nameHexagram.result1Star');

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
            <Text style={styles.resultLabel} maxFontSizeMultiplier={1.2}>{t('nameHexagram.correct')}</Text>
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
              accessibilityLabel={t('nameHexagram.completeA11y')}
            >
              <Text style={styles.completeButtonText} maxFontSizeMultiplier={1.2}>{t('common.continue')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScreenContainer>
    );
  }

  // ── Quiz Screen ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <GameTutorialSheet
        isOpen={showTutorial}
        onClose={handleTutorialClose}
        gameTitle={t('learning.nameHexagramTitle')}
        animation={<NameHexagramTutorialAnimation />}
        instructions={[
          t('tutorial.nameHexagram.instruction1'),
          t('tutorial.nameHexagram.instruction2'),
          t('tutorial.nameHexagram.instruction3'),
        ]}
      />

      {/* Top bar */}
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
            {t('nameHexagram.counter', { current: questionIndex + 1, total: questions.length })}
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

      {/* Question */}
      <View style={styles.questionArea}>
        <Animated.View key={questionIndex} entering={FadeIn.duration(300)} style={styles.questionContent}>
          <Text style={styles.questionLabel} maxFontSizeMultiplier={1.2}>{t('nameHexagram.header')}</Text>
          <Text style={styles.hexagramNumber} maxFontSizeMultiplier={1.2}>{t('nameHexagram.hexagramNumber', { number: question.hexagram.number })}</Text>

          <View style={styles.linesContainer}>
            {[...getHexagramLines(question.hexagram.number)].reverse().map((isYang, i) => (
              <HexagramLine key={i} isYang={isYang} color={theme.colors.goldPrimary} width={100} />
            ))}
          </View>

          <View style={styles.chinesePinyinRow}>
            <Text style={styles.hexagramChinese} maxFontSizeMultiplier={1.2}>{question.hexagram.chinese}</Text>
            <Text style={styles.separator} maxFontSizeMultiplier={1.2}> · </Text>
            <Text style={styles.hexagramPinyin} maxFontSizeMultiplier={1.3}>{question.hexagram.pinyin}</Text>
          </View>
        </Animated.View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => {
            const isSelected = selectedIndex === index;
            const isCorrect = index === question.correctIndex;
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
                accessibilityLabel={option.name}
              >
                <Text style={[
                  styles.optionText,
                  showCorrect && styles.optionTextCorrect,
                  showWrong && styles.optionTextWrong,
                ]} maxFontSizeMultiplier={1.3}>
                  {option.name}
                </Text>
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
      marginBottom: theme.spacing.spacious,
    },
    questionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      marginBottom: theme.spacing.compact,
    },
    hexagramNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.default,
    },
    linesContainer: {
      alignItems: 'center',
      gap: 8,
      marginBottom: theme.spacing.default,
    },
    chinesePinyinRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    hexagramChinese: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
    },
    separator: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textTertiary,
    },
    hexagramPinyin: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
    },

    // Options
    optionsContainer: {
      gap: theme.spacing.compact,
    },
    optionButton: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.default,
      alignItems: 'center',
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(16, 185, 129, 0.10)',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: 'rgba(239, 68, 68, 0.08)',
    },
    optionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    optionTextCorrect: {
      color: theme.colors.success,
      fontWeight: theme.typography.fontWeight.medium,
    },
    optionTextWrong: {
      color: theme.colors.error,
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
