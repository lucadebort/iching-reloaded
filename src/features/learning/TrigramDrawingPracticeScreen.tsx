import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useState, useEffect, useRef, useCallback } from 'react';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { logger } from '../../utils/logger';
import { trigramData, ELEMENT_I18N_KEY } from '../../lib/trigram-data';
import TrigramDrawingCanvas, { TrigramDrawingCanvasRef } from '../../components/learning/TrigramDrawingCanvas';
import DrawingPromptCard from '../../components/learning/DrawingPromptCard';
import ValidationResultView from '../../components/learning/ValidationResultView';
import { loadLearningProgress, saveLearningProgress, initializeFlashcards, reviewCard, getDueCards, completeActivity, type Flashcard } from '../../lib/learning';
import { getGateProgress, saveGateProgress } from '../../lib/storage';

interface SessionStats {
  totalReviewed: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
}

export default function TrigramDrawingPracticeScreen() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const navigation = useNavigation();
  const canvasRef = useRef<TrigramDrawingCanvasRef>(null);
  const styles = createStyles(dynamicTheme);

  const [isLoading, setIsLoading] = useState(true);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [drawnBinary, setDrawnBinary] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [canCheck, setCanCheck] = useState(false);
  const [hasHistory, setHasHistory] = useState(false);
  const [invalidAttempts, setInvalidAttempts] = useState(0);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    totalReviewed: 0,
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [sessionComplete, setSessionComplete] = useState(false);

  const loadPracticeSession = useCallback(async () => {
    try {
      let progress = await loadLearningProgress();

      // Initialize flashcards if empty
      if (progress.flashcards.length === 0) {
        progress = await initializeFlashcards();
      }

      // Get due cards for today (only trigram cards)
      let due = getDueCards(progress).filter(card => card.type === 'trigram');

      // For drawing practice, if no cards are due, allow practice anyway with all cards
      if (due.length === 0) {
        // Use all trigram cards for practice
        due = progress.flashcards.filter(card => card.type === 'trigram');
      }

      if (due.length === 0) {
        // No cards exist at all - show completion
        setSessionComplete(true);
      } else {
        setDueCards(due);
      }

      setIsLoading(false);
    } catch (error) {
      logger.error('Error loading practice session:', error);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPracticeSession();
  }, [loadPracticeSession]);

  const handleUndo = () => {
    haptics.selection();
    canvasRef.current?.undo();
    setDrawnBinary(null);
    setIsValidating(false);
    // Update hasHistory after undo
    setTimeout(() => {
      setHasHistory(canvasRef.current?.canUndo() || false);
    }, 0);
  };

  const handleLineComplete = (completedCount: number) => {
    // Called when a line is completed - update canCheck state
    setCanCheck(completedCount === 3);
    // Update hasHistory when a line completes
    setTimeout(() => {
      setHasHistory(canvasRef.current?.canUndo() || false);
    }, 0);
  };

  const handleCheck = () => {
    const binary = canvasRef.current?.check();

    if (!binary) {
      // No lines drawn yet - show warning
      haptics.warning();
      return;
    }

    // Interpret what was drawn and validate
    haptics.selection();
    setDrawnBinary(binary);
    setIsValidating(true);
  };

  const handleContinue = async () => {
    if (!isValidating || !drawnBinary) return;

    haptics.selection();

    const currentCard = dueCards[currentCardIndex];
    const isCorrect = drawnBinary === currentCard.trigramName ||
                      drawnBinary === Object.entries(trigramData).find(([_, t]) => t.name === currentCard.trigramName)?.[0];

    // Update progress - correct answers get 'good', incorrect get 'again'
    const quality = isCorrect ? 'good' : 'again';

    // Update stats
    setSessionStats((prev) => ({
      ...prev,
      totalReviewed: prev.totalReviewed + 1,
      [quality]: prev[quality] + 1,
    }));

    // Update progress in storage
    try {
      let progress = await loadLearningProgress();
      const updatedProgress = reviewCard(progress, currentCard.id, quality);
      await saveLearningProgress(updatedProgress);
    } catch (error) {
      logger.error('Error saving review:', error);
    }

    // Move to next card
    if (currentCardIndex < dueCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setDrawnBinary(null);
      setIsValidating(false);
      setCanCheck(false);
      setInvalidAttempts(0);
      setHasHistory(false);
      canvasRef.current?.clear();
    } else {
      // Session complete
      setSessionComplete(true);
      // Mark draw-trigram activity as completed for gate unlock progression
      try {
        const finalAccuracy = ((sessionStats.good + sessionStats.easy + (quality === 'good' || quality === 'easy' ? 1 : 0)) / (sessionStats.totalReviewed + 1)) * 100;
        const gateProgress = await getGateProgress();
        const updated = completeActivity(gateProgress, 2, 'draw-trigram', Math.round(finalAccuracy));
        await saveGateProgress(updated);
      } catch {
        // Non-fatal
      }
    }
  };

  const handleRetry = () => {
    haptics.selection();
    setDrawnBinary(null);
    setIsValidating(false);
    setHasHistory(false);
    canvasRef.current?.clear();
    setInvalidAttempts(0);
  };

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleContinuePracticing = async () => {
    haptics.selection();

    // Set loading to show loading screen while we load cards
    setIsLoading(true);
    setSessionComplete(false);

    // Reset for another session - load ALL trigram cards for practice
    try {
      let progress = await loadLearningProgress();

      // Initialize flashcards if empty OR no trigram cards exist
      const trigramCards = progress.flashcards.filter(card => card.type === 'trigram');
      if (trigramCards.length === 0) {
        logger.debug('No trigram cards found, initializing...');
        progress = await initializeFlashcards();
      }

      // Use ALL trigram cards for practice (ignore SRS schedule)
      const allTrigramCards = progress.flashcards.filter(card => card.type === 'trigram');
      logger.debug('Loading trigram cards for practice:', allTrigramCards.length);
      setDueCards(allTrigramCards);
    } catch (error) {
      logger.error('Error loading practice session:', error);
    }

    setCurrentCardIndex(0);
    setDrawnBinary(null);
    setIsValidating(false);
    setHasHistory(false);
    setSessionStats({
      totalReviewed: 0,
      again: 0,
      hard: 0,
      good: 0,
      easy: 0,
    });
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('trigramDrawing.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (sessionComplete) {
    const accuracy =
      sessionStats.totalReviewed > 0
        ? ((sessionStats.good + sessionStats.easy) / sessionStats.totalReviewed) * 100
        : 0;

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.completeContainer}>
          <Text style={styles.completeTitle}>{t('trigramDrawing.sessionComplete')}</Text>
          <Text style={styles.completeSubtitle}>{t('trigramDrawing.wellDone')}</Text>

          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>{t('trigramDrawing.reviewSummary')}</Text>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>{t('trigramDrawing.cardsReviewed')}</Text>
              <Text style={styles.statsValue}>{sessionStats.totalReviewed}</Text>
            </View>

            {sessionStats.totalReviewed > 0 && (
              <>
                <View style={styles.statsDivider} />

                <View style={styles.qualityStats}>
                  {sessionStats.again > 0 && (
                    <View style={styles.qualityRow}>
                      <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityAgain }]} />
                      <Text style={styles.qualityLabel}>{t('trigramDrawing.again', { count: sessionStats.again })}</Text>
                    </View>
                  )}
                  {sessionStats.hard > 0 && (
                    <View style={styles.qualityRow}>
                      <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityHard }]} />
                      <Text style={styles.qualityLabel}>{t('trigramDrawing.hard', { count: sessionStats.hard })}</Text>
                    </View>
                  )}
                  {sessionStats.good > 0 && (
                    <View style={styles.qualityRow}>
                      <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityGood }]} />
                      <Text style={styles.qualityLabel}>{t('trigramDrawing.good', { count: sessionStats.good })}</Text>
                    </View>
                  )}
                  {sessionStats.easy > 0 && (
                    <View style={styles.qualityRow}>
                      <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityEasy }]} />
                      <Text style={styles.qualityLabel}>{t('trigramDrawing.easy', { count: sessionStats.easy })}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.statsDivider} />

                <View style={styles.statsRow}>
                  <Text style={styles.statsLabel}>{t('trigramDrawing.accuracy')}</Text>
                  <Text style={[styles.statsValue, { color: theme.colors.goldPrimary }]}>
                    {accuracy.toFixed(0)}%
                  </Text>
                </View>

                <View style={styles.progressBarContainer}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${accuracy}%`, backgroundColor: theme.colors.goldPrimary },
                    ]}
                  />
                </View>
              </>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.continueButton} onPress={handleContinuePracticing} accessibilityRole="button" accessibilityLabel={t('trigramDrawing.practiceAgain')}>
              <Text style={styles.continueButtonText}>{t('trigramDrawing.practiceAgain')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.returnButton} onPress={handleBack} accessibilityRole="button" accessibilityLabel={t('trigramDrawing.backToLearn')}>
              <Text style={styles.returnButtonText}>{t('trigramDrawing.backToLearn')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (dueCards.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>{t('trigramDrawing.noCardsDueTitle')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('trigramDrawing.noCardsDueSubtitle')}
          </Text>
          <TouchableOpacity style={styles.returnButton} onPress={handleBack} accessibilityRole="button" accessibilityLabel={t('trigramDrawing.backToLearn')}>
            <Text style={styles.returnButtonText}>{t('trigramDrawing.backToLearn')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentCard = dueCards[currentCardIndex];

  // Find the trigram data by matching the name from the flashcard
  const trigramEntry = Object.entries(trigramData).find(
    ([_, trigram]) => trigram.name === currentCard.trigramName
  );

  if (!trigramEntry) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>{t('trigramDrawing.errorTitle')}</Text>
          <Text style={styles.emptySubtitle}>{t('trigramDrawing.trigramNotFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const [trigramKey, trigram] = trigramEntry;
  const expectedBinary = trigramKey;
  const isCorrect = drawnBinary === expectedBinary;

  // Translate element names for display
  const translatedElement = ELEMENT_I18N_KEY[trigram.element] ? t(`data.trigrams.${ELEMENT_I18N_KEY[trigram.element]}` as any) : trigram.element;

  // Find drawn trigram name if validation is active
  let drawnTrigramName = undefined;
  if (isValidating && drawnBinary) {
    const drawnEntry = Object.entries(trigramData).find(([key]) => key === drawnBinary);
    if (drawnEntry) {
      const rawElement = drawnEntry[1].element;
      drawnTrigramName = ELEMENT_I18N_KEY[rawElement] ? t(`data.trigrams.${ELEMENT_I18N_KEY[rawElement]}` as any) : rawElement;
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
          <Text style={styles.progressText}>
            {t('trigramDrawing.cardProgress', { current: currentCardIndex + 1, total: dueCards.length })}
          </Text>
          <View style={styles.backButton} />
        </View>

        <DrawingPromptCard
          trigramName={translatedElement}
          chineseName={`${trigram.chinese} · ${trigram.name}`}
          hint={expectedBinary === '111' ? t('drawingPrompt.hintThreeSolid') : expectedBinary === '000' ? t('drawingPrompt.hintThreeBroken') : undefined}
        />

        <Text style={[styles.bottomToTopHint, (currentCardIndex !== 0 || isValidating) && { opacity: 0 }]}>
          {t('trigramDrawing.hintText')}
        </Text>

        {/* Swap: Show validation result OR canvas */}
        {isValidating && drawnBinary ? (
          <View style={styles.resultContainer}>
            <ValidationResultView
              isCorrect={isCorrect}
              drawnBinary={drawnBinary}
              expectedBinary={expectedBinary}
              drawnName={drawnTrigramName}
              expectedName={translatedElement}
            />
          </View>
        ) : (
          <View style={styles.canvasContainer}>
            <TrigramDrawingCanvas
              ref={canvasRef}
              onClear={() => setCanCheck(false)}
              onLineComplete={handleLineComplete}
              onInvalidStroke={() => setInvalidAttempts(prev => prev + 1)}
            />
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionTitle}>{t('trigramDrawing.instructionTitle')}</Text>
              <Text style={[styles.helpText, invalidAttempts < 2 && { opacity: 0 }]} maxFontSizeMultiplier={1.2}>
                {t('trigramDrawing.helpText')}
              </Text>
            </View>
          </View>
        )}

        {/* Show Undo/Check OR Retry/Continue buttons */}
        <View style={styles.actionRow}>
          {!isValidating ? (
            <>
              <TouchableOpacity
                style={[
                  styles.undoButton,
                  !hasHistory && styles.undoButtonDisabled
                ]}
                onPress={handleUndo}
                disabled={!hasHistory}
                accessibilityRole="button"
                accessibilityLabel={t('common.undo')}
              >
                <Text style={styles.undoButtonText}>{t('common.undo')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.checkButton,
                  !canCheck && styles.checkButtonDisabled
                ]}
                onPress={handleCheck}
                disabled={!canCheck}
                accessibilityRole="button"
                accessibilityLabel={t('common.check')}
              >
                <Text style={styles.checkButtonText}>{t('common.check')}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {!isCorrect && (
                <TouchableOpacity style={styles.retryButton} onPress={handleRetry} accessibilityRole="button" accessibilityLabel={t('accessibility.retryDrawing')}>
                  <Text style={styles.retryButtonText}>{t('accessibility.retry')}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.continueButton, !isCorrect && styles.continueButtonHalf]}
                onPress={handleContinue}
                accessibilityRole="button"
                accessibilityLabel={isCorrect ? t('common.continue') : t('trigramDrawing.gotIt')}
              >
                <Text style={styles.continueButtonText}>
                  {isCorrect ? t('common.continue') : t('trigramDrawing.gotIt')}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.default,
    paddingTop: theme.spacing.compact,
    paddingBottom: theme.spacing.compact,
  },
  backButton: {
    width: 40,
    paddingVertical: theme.spacing.compact,
  },
  backArrow: {
    fontSize: 24,
    color: theme.colors.goldPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,

  },
  progressText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    textAlign: 'center',
  },
  bottomToTopHint: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.detailM,

    color: theme.colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.tight,
  },
  canvasContainer: {
    marginHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.compact,
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  resultContainer: {
    marginHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.compact,
    flex: 1,
    justifyContent: 'center',
  },
  instructionContainer: {
    marginTop: theme.spacing.compact,
    alignItems: 'center',
  },
  instructionTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.goldPrimary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.normal,
  },
  instructionText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,

    marginTop: theme.spacing.compact,
  },
  helpText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.compact,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.spacious,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.compact,
    paddingHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.default,
  },
  undoButton: {
    flex: 1,
    height: 48,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  undoButtonDisabled: {
    opacity: 0.4,
  },
  undoButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  checkButton: {
    flex: 1,
    height: 48,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonDisabled: {
    opacity: 0.3,
  },
  checkButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.spacious,
  },
  emptyTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

    marginBottom: theme.spacing.vast,
  },
  completeContainer: {
    flex: 1,
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.spacious,
  },
  completeTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.tight,
  },
  completeSubtitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    textAlign: 'center',

    marginBottom: theme.spacing.spacious,
  },
  statsCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
    marginBottom: theme.spacing.spacious,
  },
  statsTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    marginBottom: theme.spacing.default,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.compact,
  },
  statsLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
  },
  statsValue: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.headlineM,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  statsDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.default,
  },
  qualityStats: {
    gap: theme.spacing.compact,
    marginBottom: theme.spacing.default,
  },
  qualityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact,
  },
  qualityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  qualityLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: theme.radius.round,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  dueCardsText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginBottom: theme.spacing.default,
  },
  allDoneText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',

    marginBottom: theme.spacing.spacious,
  },
  continueButton: {
    flex: 1,
    height: 48,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  returnButton: {
    width: '100%',
    height: 56,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  returnButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  retryButton: {
    flex: 1,
    height: 48,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  continueButtonHalf: {},
  continueButtonSmall: {
    flex: 1,
  },
  continueButtonLarge: {
    flex: 2,
  },
  buttonContainer: {
    width: '100%',
    gap: theme.spacing.default,
  },
});
