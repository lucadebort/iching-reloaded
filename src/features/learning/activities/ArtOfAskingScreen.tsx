/**
 * "The Art of Asking" — Gate IV, Activity 4
 * Teaches the discipline of formulating questions for the I Ching.
 * Lesson pages + multiple-choice exercises.
 */

import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { shuffleArray } from '../../../utils/array';

// ────────────────────────────────
// Quiz Data
// ────────────────────────────────

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function getQuestions(t: (key: string) => string): QuizQuestion[] {
  return [
    {
      id: 'q1',
      prompt: t('artOfAsking.q1Prompt'),
      options: [t('artOfAsking.q1A'), t('artOfAsking.q1B'), t('artOfAsking.q1C'), t('artOfAsking.q1D')],
      correctIndex: 2,
      explanation: t('artOfAsking.q1Explanation'),
    },
    {
      id: 'q2',
      prompt: t('artOfAsking.q2Prompt'),
      options: [t('artOfAsking.q2A'), t('artOfAsking.q2B'), t('artOfAsking.q2C'), t('artOfAsking.q2D')],
      correctIndex: 1,
      explanation: t('artOfAsking.q2Explanation'),
    },
    {
      id: 'q3',
      prompt: t('artOfAsking.q3Prompt'),
      options: [t('artOfAsking.q3A'), t('artOfAsking.q3B'), t('artOfAsking.q3C'), t('artOfAsking.q3D')],
      correctIndex: 0,
      explanation: t('artOfAsking.q3Explanation'),
    },
    {
      id: 'q4',
      prompt: t('artOfAsking.q4Prompt'),
      options: [t('artOfAsking.q4A'), t('artOfAsking.q4B'), t('artOfAsking.q4C'), t('artOfAsking.q4D')],
      correctIndex: 3,
      explanation: t('artOfAsking.q4Explanation'),
    },
    {
      id: 'q5',
      prompt: t('artOfAsking.q5Prompt'),
      options: [t('artOfAsking.q5A'), t('artOfAsking.q5B'), t('artOfAsking.q5C'), t('artOfAsking.q5D')],
      correctIndex: 1,
      explanation: t('artOfAsking.q5Explanation'),
    },
    {
      id: 'q6',
      prompt: t('artOfAsking.q6Prompt'),
      options: [t('artOfAsking.q6A'), t('artOfAsking.q6B'), t('artOfAsking.q6C'), t('artOfAsking.q6D')],
      correctIndex: 2,
      explanation: t('artOfAsking.q6Explanation'),
    },
  ];
}

const QUESTIONS_PER_ROUND = 4;

// ────────────────────────────────
// Phases
// ────────────────────────────────

type Phase = 'lesson' | 'quiz' | 'result';

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function ArtOfAskingScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width } = useWindowDimensions();
  const lessonListRef = useRef<FlatList>(null);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [phase, setPhase] = useState<Phase>('lesson');
  const [lessonPage, setLessonPage] = useState(0);

  // Quiz state
  const allQuestions = useMemo(() => getQuestions(t), [t]);
  const [questions] = useState(() => shuffleArray(allQuestions).slice(0, QUESTIONS_PER_ROUND));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  // Lesson pages content
  const lessonPages = useMemo(() => [
    { title: t('artOfAsking.lesson1Title'), body: t('artOfAsking.lesson1Body') },
    { title: t('artOfAsking.lesson2Title'), body: t('artOfAsking.lesson2Body') },
    { title: t('artOfAsking.lesson3Title'), body: t('artOfAsking.lesson3Body') },
  ], [t]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handleLessonPageChange = useCallback(
    (e: any) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / width);
      if (page >= lessonPages.length) {
        // Swiped past last lesson page → start quiz
        setPhase('quiz');
      } else if (page !== lessonPage) {
        setLessonPage(page);
        haptics.selection();
      }
    },
    [width, lessonPage, lessonPages.length],
  );

  const handleAnswer = useCallback(
    (index: number) => {
      if (showExplanation) return;
      setSelectedIndex(index);
      setShowExplanation(true);
      if (index === questions[questionIndex].correctIndex) {
        haptics.success();
        setCorrectCount((c) => c + 1);
      } else {
        haptics.warning();
      }
    },
    [showExplanation, questions, questionIndex],
  );

  const handleNextQuestion = useCallback(() => {
    haptics.selection();
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedIndex(null);
      setShowExplanation(false);
    } else {
      setPhase('result');
    }
  }, [questionIndex, questions.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const score = Math.round((correctCount / questions.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 4, 'art-of-asking', Math.max(score, 30));
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [correctCount, questions.length, navigation]);

  // ── Lesson Phase ──
  if (phase === 'lesson') {
    // Extra bridge page to detect swipe-past-last → start quiz
    const lessonItems = [...lessonPages, { title: '', body: '' }];

    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.topTitle}>{t('artOfAsking.screenTitle')}</Text>
          </View>
          <View style={styles.backButton} />
        </View>
        <FlatList
          ref={lessonListRef}
          data={lessonItems}
          renderItem={({ item, index }) => {
            if (index >= lessonPages.length) {
              return <View style={{ width }} />;
            }
            return (
              <ScrollView style={{ width }} contentContainerStyle={styles.lessonContent} showsVerticalScrollIndicator={false}>
                <Animated.View entering={FadeIn.duration(500)}>
                  <Text style={styles.lessonTitle}>{item.title}</Text>
                  <Text style={styles.lessonBody}>{item.body}</Text>
                </Animated.View>
              </ScrollView>
            );
          }}
          keyExtractor={(_, index) => `lesson-${index}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleLessonPageChange}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        />
        <View style={styles.bottomBar}>
          <View style={styles.dotsRow}>
            {lessonPages.map((_, i) => (
              <View key={i} style={[styles.dot, i === lessonPage && styles.dotActive]} />
            ))}
          </View>
          <Text style={styles.pageCounter}>{lessonPage + 1} / {lessonPages.length + questions.length}</Text>
        </View>
      </ScreenContainer>
    );
  }

  // ── Quiz Phase ──
  if (phase === 'quiz') {
    const q = questions[questionIndex];
    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.topTitle}>{t('artOfAsking.screenTitle')}</Text>
          </View>
          <View style={styles.backButton} />
        </View>

        {/* Progress bar */}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${((questionIndex + 1) / questions.length) * 100}%` }]} />
        </View>

        <ScrollView contentContainerStyle={styles.quizContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeIn.duration(400)} key={q.id}>
            <Text style={styles.quizPrompt}>{q.prompt}</Text>
            <View style={styles.optionsContainer}>
              {q.options.map((option, i) => {
                const isSelected = selectedIndex === i;
                const isCorrect = i === q.correctIndex;
                let optionStyle = styles.option;
                let textStyle = styles.optionText;
                if (showExplanation) {
                  if (isCorrect) {
                    optionStyle = { ...styles.option, ...styles.optionCorrect };
                    textStyle = { ...styles.optionText, ...styles.optionTextCorrect };
                  } else if (isSelected && !isCorrect) {
                    optionStyle = { ...styles.option, ...styles.optionWrong };
                    textStyle = { ...styles.optionText, ...styles.optionTextWrong };
                  }
                }
                return (
                  <TouchableOpacity
                    key={i}
                    style={optionStyle}
                    onPress={() => handleAnswer(i)}
                    activeOpacity={0.8}
                    disabled={showExplanation}
                  >
                    <Text style={textStyle}>{option}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {showExplanation && (
              <Animated.View entering={FadeInUp.duration(300)} style={styles.explanationBox}>
                <Text style={styles.explanationText}>{q.explanation}</Text>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>

        {showExplanation && (
          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.nextButton} onPress={handleNextQuestion} activeOpacity={0.8}>
              <Text style={styles.nextButtonText}>
                {questionIndex + 1 < questions.length ? t('artOfAsking.nextQuestion') : t('artOfAsking.seeResults')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScreenContainer>
    );
  }

  // ── Result Phase ──
  const score = Math.round((correctCount / questions.length) * 100);
  const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('artOfAsking.screenTitle')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>
      <View style={styles.resultContainer}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.resultCard}>
          <Text style={styles.resultStars}>
            {Array.from({ length: 3 }, (_, i) => (i < stars ? '\u2605' : '\u2606')).join(' ')}
          </Text>
          <Text style={styles.resultScore}>{correctCount} / {questions.length}</Text>
          <Text style={styles.resultLabel}>{t('artOfAsking.resultLabel')}</Text>
        </Animated.View>
        <TouchableOpacity style={styles.completeButton} onPress={handleComplete} activeOpacity={0.8}>
          <Text style={styles.completeButtonText}>{t('artOfAsking.complete')}</Text>
        </TouchableOpacity>
      </View>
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
    // Lesson
    lessonContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
    },
    lessonTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.default,
    },
    lessonBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 26,
    },
    // Quiz
    progressBarBg: {
      height: 3,
      backgroundColor: theme.colors.gray800,
      marginHorizontal: theme.spacing.default,
      borderRadius: 2,
    },
    progressBarFill: {
      height: 3,
      backgroundColor: theme.colors.etherealViolet,
      borderRadius: 2,
    },
    quizContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
    },
    quizPrompt: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textPrimary,
      lineHeight: 28,
      marginBottom: theme.spacing.relaxed,
    },
    optionsContainer: { gap: theme.spacing.compact },
    option: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: 'rgba(76, 175, 80, 0.1)',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: 'rgba(244, 67, 54, 0.1)',
    },
    optionText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
      lineHeight: 22,
    },
    optionTextCorrect: { color: theme.colors.success },
    optionTextWrong: { color: theme.colors.error },
    explanationBox: {
      marginTop: theme.spacing.relaxed,
      padding: theme.spacing.default,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
    },
    explanationText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    // Bottom
    bottomBar: {
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      paddingBottom: theme.spacing.relaxed,
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.tight,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.gray700,
      marginHorizontal: 3,
      opacity: 0.5,
    },
    dotActive: {
      backgroundColor: theme.colors.etherealViolet,
      opacity: 1,
    },
    pageCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    nextButton: {
      backgroundColor: theme.colors.etherealViolet,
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
    resultCard: {
      alignItems: 'center',
      marginBottom: theme.spacing.spacious,
    },
    resultStars: {
      fontSize: 32,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.default,
    },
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
      backgroundColor: theme.colors.etherealViolet,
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
