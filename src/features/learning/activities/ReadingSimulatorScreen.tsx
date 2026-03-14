/**
 * "Reading Simulator" — Gate IV, Activity 3
 * Practice interpreting complete I Ching readings with guided analysis.
 * 3 scenarios per session, each with multiple-choice steps.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { shuffleArray } from '../../../utils/array';
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { ReadingSimulatorTutorialAnimation } from '../../../components/ui/animations/ReadingSimulatorTutorialAnimation';

// ────────────────────────────────
// Scenario Data
// ────────────────────────────────

interface ScenarioStep {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface Scenario {
  id: string;
  situation: string;
  hexagramNumber: number;
  hexagramName: string;
  hexagramSymbol: string;
  changingLines: number[];
  futureHexagramNumber: number | null;
  futureHexagramName: string | null;
  steps: ScenarioStep[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'career',
    situation: 'A person is considering leaving a stable position to start their own venture. They feel the call of creativity but fear the uncertainty.',
    hexagramNumber: 3,
    hexagramName: 'Difficulty at the Beginning',
    hexagramSymbol: '\u4DC2',
    changingLines: [1],
    futureHexagramNumber: 8,
    futureHexagramName: 'Holding Together',
    steps: [
      {
        question: 'What is the general theme of Hexagram 3?',
        options: [
          'Easy success and smooth progress',
          'Chaos and new beginnings that require patience',
          'Retreat and withdrawal from the world',
          'Conflict and legal disputes',
        ],
        correctIndex: 1,
        explanation: 'Hexagram 3, "Difficulty at the Beginning," describes the chaos of birth \u2014 full of potential but requiring patience and organisation to navigate.',
      },
      {
        question: 'Line 1 says: "Hesitation and hindrance. It is beneficial to remain persevering." What does this counsel?',
        options: [
          'Act immediately before the opportunity passes',
          'Abandon the plan entirely',
          'Pause, build support, and do not force advancement',
          'Confront obstacles with aggressive force',
        ],
        correctIndex: 2,
        explanation: 'The first line advises against rushing. When obstacles appear at the start, the wise response is to pause, seek allies, and persevere without forcing progress.',
      },
      {
        question: 'The reading transforms into Hexagram 8, "Holding Together." What does this suggest about the future?',
        options: [
          'The venture will fail and the person should stay',
          'Success depends on building strong alliances and partnerships',
          'The person should work entirely alone',
          'There will be sudden, effortless success',
        ],
        correctIndex: 1,
        explanation: 'Hexagram 8 speaks of union and cooperation. The transformation suggests that the new venture will succeed through building partnerships and holding together with others \u2014 not through solitary effort.',
      },
    ],
  },
  {
    id: 'relationship',
    situation: 'Two people have been in a long relationship that has grown stagnant. Both feel distance but neither has spoken about it.',
    hexagramNumber: 12,
    hexagramName: 'Standstill',
    hexagramSymbol: '\u4DCB',
    changingLines: [5],
    futureHexagramNumber: 35,
    futureHexagramName: 'Progress',
    steps: [
      {
        question: 'Hexagram 12 is called "Standstill" (or "Stagnation"). What does its structure reveal?',
        options: [
          'Heaven and Earth are in perfect harmony',
          'Heaven moves upward and Earth downward \u2014 they move apart',
          'Fire and Water meet in balance',
          'Thunder awakens the sleeping earth',
        ],
        correctIndex: 1,
        explanation: 'In Hexagram 12, Heaven (above) rises while Earth (below) sinks. The two fundamental forces drift apart. Communication ceases. This perfectly mirrors a relationship where both parties have withdrawn into silence.',
      },
      {
        question: 'Line 5 is the "ruler" position. When it changes in Standstill, what does this indicate?',
        options: [
          'The situation is hopeless and cannot be saved',
          'A person of influence can break the deadlock from a position of authority',
          'External events will solve the problem without effort',
          'The relationship should end immediately',
        ],
        correctIndex: 1,
        explanation: 'The fifth line (the ruler position) changing suggests that someone with the willingness to lead can transform the stagnation. In a relationship, this means one partner must take the initiative to break the silence.',
      },
      {
        question: 'The future hexagram is 35, "Progress." How would you synthesise this reading?',
        options: [
          'The relationship is destined to end; progress means moving on separately',
          'If one person courageously breaks the stagnation, the relationship can advance into a new phase',
          'Nothing needs to change; progress will happen automatically',
          'The reading has no relevance to the situation',
        ],
        correctIndex: 1,
        explanation: 'The complete reading forms a clear arc: stagnation (12) transformed by courageous initiative (line 5) leads to progress (35). The Oracle counsels that honest communication, initiated by one who has the courage to lead, will break the deadlock and allow the relationship to grow.',
      },
    ],
  },
  {
    id: 'creativity',
    situation: 'An artist has lost their creative inspiration. Every attempt at new work feels forced and hollow. They wonder whether to persevere or step away entirely.',
    hexagramNumber: 48,
    hexagramName: 'The Well',
    hexagramSymbol: '\u4DCF',
    changingLines: [3],
    futureHexagramNumber: 29,
    futureHexagramName: 'The Abysmal',
    steps: [
      {
        question: 'Hexagram 48, "The Well," is composed of Water over Wind. What is the core image?',
        options: [
          'A river overflowing its banks',
          'A well that provides nourishing water from the depths',
          'A lake that reflects the sky',
          'Rain falling on dry earth',
        ],
        correctIndex: 1,
        explanation: 'The Well is an ancient source that nourishes everyone. It never moves, never changes, yet provides endlessly. For the artist, it represents the deep source of creativity that exists within \u2014 always present, even when it seems dry.',
      },
      {
        question: 'Line 3 warns: "The well is cleaned, but no one drinks from it." What does this mean for the artist?',
        options: [
          'The creative work is excellent but unrecognised',
          'The source is accessible and the talent is ready, but something prevents drawing from it',
          'The artist should stop cleaning and start building',
          'Other people are preventing the artist from working',
        ],
        correctIndex: 1,
        explanation: 'The third line describes a well that has been repaired and is full of clean water, yet no one uses it. For the artist, this suggests the creative source is intact \u2014 the problem is not a lack of talent but a failure to draw from it. Something blocks the artist from trusting and using their own well.',
      },
      {
        question: 'The transformation leads to Hexagram 29, "The Abysmal" (Water). What counsel does this give?',
        options: [
          'Avoid all creative work until the danger passes',
          'Dive deep into the difficulty; the creative source is found through confronting the depths, not avoiding them',
          'The situation is hopeless and the artist should change careers',
          'Look for inspiration from external sources only',
        ],
        correctIndex: 1,
        explanation: 'The Abysmal represents deep water, danger, and the unknown. But water also represents the heart and genuine feeling. The Oracle counsels the artist to dive into the very difficulty they fear. Creative renewal comes not from avoidance but from confronting the depths \u2014 the same depths where the well draws its water.',
      },
    ],
  },
  {
    id: 'leadership',
    situation: 'A new team leader inherits a department with low morale and broken processes. They want to make sweeping changes immediately.',
    hexagramNumber: 18,
    hexagramName: 'Work on What Has Been Spoiled',
    hexagramSymbol: '\u4DD1',
    changingLines: [1, 6],
    futureHexagramNumber: 46,
    futureHexagramName: 'Pushing Upward',
    steps: [
      {
        question: 'Hexagram 18 addresses decay and corruption. Its name suggests what kind of action?',
        options: [
          'Destroy everything and start fresh',
          'Careful, deliberate repair of what has gone wrong over time',
          'Accept the decay as natural and do nothing',
          'Blame the previous leader and demand accountability',
        ],
        correctIndex: 1,
        explanation: 'Hexagram 18 counsels deliberate restoration. The Chinese character (Gu) literally means insects breeding in a bowl \u2014 decay that comes from neglect over time. The remedy is careful, patient work to repair what has been allowed to spoil, not destructive revolution.',
      },
      {
        question: 'With changing lines at positions 1 and 6, what tension exists in this reading?',
        options: [
          'No tension \u2014 both lines agree on the approach',
          'The beginning (line 1) calls for gradual correction while the end (line 6) warns against getting lost in worldly reforms',
          'Both lines suggest immediate, aggressive action',
          'The lines cancel each other out, making the reading void',
        ],
        correctIndex: 1,
        explanation: 'Line 1 counsels the son (new leader) to gently correct the father\'s (predecessor\'s) mistakes. Line 6 warns against getting consumed by reforms at the expense of higher principles. Together, they urge reform with wisdom \u2014 not blind zeal.',
      },
      {
        question: 'The future hexagram is 46, "Pushing Upward." What does the complete arc of this reading suggest?',
        options: [
          'The team should be disbanded and rebuilt from scratch',
          'Patient, careful repair leads to steady, organic growth and advancement',
          'The leader should seek a different position',
          'Success is impossible given the current state of decay',
        ],
        correctIndex: 1,
        explanation: 'The reading tells a clear story: inherited decay (18) requires patient, respectful repair (not revolution). Through this disciplined approach, the team will naturally push upward (46) into a period of growth. The key is patience, not haste.',
      },
    ],
  },
];

const SCENARIOS_PER_SESSION = 3;

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function ReadingSimulatorScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('reading_simulator').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('reading_simulator');
    setShowTutorial(false);
  }, []);

  const [scenarios] = useState(() => shuffleArray(SCENARIOS).slice(0, SCENARIOS_PER_SESSION));
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const scenario = scenarios[scenarioIndex];
  const step = scenario?.steps[stepIndex];

  const handleAnswer = useCallback((index: number) => {
    if (showExplanation) return;
    if (!step) return;

    setSelectedIndex(index);
    setShowExplanation(true);

    const isCorrect = index === step.correctIndex;
    if (isCorrect) {
      haptics.success();
      setTotalCorrect(c => c + 1);
    } else {
      haptics.warning();
    }
    setTotalSteps(s => s + 1);
  }, [showExplanation, step]);

  const handleNextStep = useCallback(() => {
    haptics.selection();

    if (!scenario) return;

    if (stepIndex + 1 < scenario.steps.length) {
      setStepIndex(s => s + 1);
      setSelectedIndex(null);
      setShowExplanation(false);
    } else if (scenarioIndex + 1 < scenarios.length) {
      setScenarioIndex(s => s + 1);
      setStepIndex(0);
      setSelectedIndex(null);
      setShowExplanation(false);
    } else {
      setIsFinished(true);
    }
  }, [stepIndex, scenarioIndex, scenario, scenarios.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const scorePercent = totalSteps > 0 ? Math.round((totalCorrect / totalSteps) * 100) : 0;
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 4, 'reading-simulator', scorePercent);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [totalCorrect, totalSteps, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  // ── Result Screen ──
  if (isFinished) {
    const scorePercent = totalSteps > 0 ? Math.round((totalCorrect / totalSteps) * 100) : 0;
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;
    const message =
      stars === 3
        ? t('readingSimulator.resultMessage3Stars')
        : stars === 2
          ? t('readingSimulator.resultMessage2Stars')
          : t('readingSimulator.resultMessage1Star');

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
              {totalCorrect} / {totalSteps}
            </Text>
            <Text style={styles.resultLabel}>{t('readingSimulator.correctInterpretations')}</Text>
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(400)}>
            <Text style={styles.resultMessage}>{message}</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(400).delay(600)}>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.completeActivity')}
            >
              <Text style={styles.completeButtonText}>{t('common.continue')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScreenContainer>
    );
  }

  if (!scenario || !step) return null;

  // ── Simulator Screen ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <GameTutorialSheet
        isOpen={showTutorial}
        onClose={handleTutorialClose}
        gameTitle={t('learning.readingSimulatorTitle')}
        animation={<ReadingSimulatorTutorialAnimation />}
        instructions={[
          t('tutorial.readingSimulator.instruction1'),
          t('tutorial.readingSimulator.instruction2'),
          t('tutorial.readingSimulator.instruction3'),
        ]}
      />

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
            {t('readingSimulator.scenario', { current: scenarioIndex + 1, total: scenarios.length })}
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Scenario Context */}
        {stepIndex === 0 && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.scenarioCard}>
            <Text style={styles.scenarioLabel}>{t('readingSimulator.theSituation')}</Text>
            <Text style={styles.scenarioText}>{scenario.situation}</Text>

            <View style={styles.scenarioDivider} />

            <View style={styles.readingInfo}>
              <Text style={styles.readingHexagram}>
                {scenario.hexagramSymbol} {scenario.hexagramName}
              </Text>
              <Text style={styles.readingDetail}>
                {t('readingSimulator.hexagram', { number: scenario.hexagramNumber })}
                {scenario.changingLines.length > 0 &&
                  ` \u2022 ${scenario.changingLines.length > 1
                    ? t('readingSimulator.changingLines', { lines: scenario.changingLines.join(', ') })
                    : t('readingSimulator.changingLine', { lines: scenario.changingLines.join(', ') })}`
                }
              </Text>
              {scenario.futureHexagramName && (
                <Text style={styles.readingFuture}>
                  {t('readingSimulator.transformsInto', { name: scenario.futureHexagramName })}
                </Text>
              )}
            </View>
          </Animated.View>
        )}

        {/* Step indicator */}
        <View style={styles.stepIndicator}>
          {scenario.steps.map((_, i) => (
            <View
              key={i}
              style={[
                styles.stepDot,
                i === stepIndex && styles.stepDotActive,
                i < stepIndex && styles.stepDotDone,
              ]}
            />
          ))}
        </View>

        {/* Question */}
        <Animated.View key={`${scenarioIndex}-${stepIndex}`} entering={FadeIn.duration(300)} style={styles.questionSection}>
          <Text style={styles.stepLabel}>
            {stepIndex === 0
              ? t('readingSimulator.stepIdentify', { number: stepIndex + 1 })
              : stepIndex === 1
                ? t('readingSimulator.stepInterpret', { number: stepIndex + 1 })
                : t('readingSimulator.stepSynthesise', { number: stepIndex + 1 })}
          </Text>
          <Text style={styles.questionText}>{step.question}</Text>
        </Animated.View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {step.options.map((option, index) => {
            const isSelected = selectedIndex === index;
            const isCorrect = index === step.correctIndex;
            const showCorrect = showExplanation && isCorrect;
            const showWrong = showExplanation && isSelected && !isCorrect;

            return (
              <TouchableOpacity
                key={`${scenarioIndex}-${stepIndex}-${index}`}
                style={[
                  styles.optionButton,
                  showCorrect && styles.optionCorrect,
                  showWrong && styles.optionWrong,
                ]}
                onPress={() => handleAnswer(index)}
                activeOpacity={0.7}
                disabled={showExplanation}
                accessibilityRole="button"
              >
                <Text style={[
                  styles.optionText,
                  showCorrect && styles.optionTextCorrect,
                  showWrong && styles.optionTextWrong,
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Explanation */}
        {showExplanation && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.explanationBox}>
            <Text style={styles.explanationText}>{step.explanation}</Text>

            <TouchableOpacity
              style={styles.nextStepButton}
              onPress={handleNextStep}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={
                stepIndex + 1 >= scenario.steps.length && scenarioIndex + 1 >= scenarios.length
                  ? t('readingSimulator.finishA11y')
                  : t('readingSimulator.nextA11y')
              }
            >
              <Text style={styles.nextStepButtonText}>
                {stepIndex + 1 >= scenario.steps.length
                  ? scenarioIndex + 1 >= scenarios.length
                    ? t('theLines.finish')
                    : t('readingSimulator.nextScenario')
                  : t('readingSimulator.nextStep')
                }
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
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
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.vast,
    },

    // Scenario card
    scenarioCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
      marginTop: theme.spacing.default,
    },
    scenarioLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      marginBottom: theme.spacing.compact,
    },
    scenarioText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    scenarioDivider: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.default,
      opacity: 0.5,
    },
    readingInfo: {
      gap: 4,
    },
    readingHexagram: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    readingDetail: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
    readingFuture: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },

    // Step indicator
    stepIndicator: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
      marginVertical: theme.spacing.relaxed,
    },
    stepDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.border,
    },
    stepDotActive: {
      backgroundColor: theme.colors.goldPrimary,
      width: 24,
    },
    stepDotDone: {
      backgroundColor: theme.colors.goldDark,
    },

    // Question
    questionSection: {
      marginBottom: theme.spacing.relaxed,
    },
    stepLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
      marginBottom: theme.spacing.compact,
    },
    questionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      lineHeight: 26,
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
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
      lineHeight: 22,
    },
    optionTextCorrect: {
      color: theme.colors.success,
    },
    optionTextWrong: {
      color: theme.colors.error,
    },

    // Explanation
    explanationBox: {
      marginTop: theme.spacing.relaxed,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
      padding: theme.spacing.default,
    },
    explanationText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    nextStepButton: {
      alignSelf: 'flex-end',
      marginTop: theme.spacing.default,
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    nextStepButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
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
