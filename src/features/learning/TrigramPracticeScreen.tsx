import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useState, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';
import { logger } from '../../utils/logger';
import { trigramData } from '../../lib/trigram-data';
import TrigramCard from '../../components/learning/TrigramCard';
import QualityButtons, { ReviewQuality } from '../../components/learning/QualityButtons';
import { loadLearningProgress, saveLearningProgress, initializeFlashcards, reviewCard, getDueCards, completeActivity, getGateProgress, saveGateProgress, type Flashcard } from '../../lib/learning';

const STATS_KEY = '@iching:trigram_last_session';

interface SessionStats {
  totalReviewed: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
}

export default function TrigramPracticeScreen() {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(dynamicTheme);
  const navigation = useNavigation<RootStackNavigationProp>();
  const [isLoading, setIsLoading] = useState(true);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    totalReviewed: 0,
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [sessionComplete, setSessionComplete] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const loadPracticeSession = useCallback(async () => {
    try {
      let progress = await loadLearningProgress();

      if (progress.flashcards.length === 0) {
        progress = await initializeFlashcards();
      }

      let due = getDueCards(progress).filter(card => card.type === 'trigram');
      if (due.length === 0) {
        due = progress.flashcards.filter(card => card.type === 'trigram');
      }

      if (due.length === 0) {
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

  // On mount: check for saved session stats or start fresh
  useEffect(() => {
    (async () => {
      // Check for saved last session stats
      const savedStats = await AsyncStorage.getItem(STATS_KEY);
      if (savedStats) {
        const parsed = JSON.parse(savedStats) as SessionStats;
        setSessionStats(parsed);
        setSessionComplete(true);
        setIsLoading(false);
        return;
      }

      // No saved stats — start a fresh session
      loadPracticeSession();
    })();
  }, [loadPracticeSession]);

  const handleFlip = () => {
    setIsRevealed(!isRevealed);
  };

  const handleQualitySelect = async (quality: ReviewQuality) => {
    if (!isRevealed) return;

    haptics.selection();

    // Update stats
    setSessionStats((prev) => ({
      ...prev,
      totalReviewed: prev.totalReviewed + 1,
      [quality]: prev[quality] + 1,
    }));

    // Update progress in storage
    try {
      let progress = await loadLearningProgress();
      const currentCard = dueCards[currentCardIndex];

      const updatedProgress = reviewCard(progress, currentCard.id, quality);
      await saveLearningProgress(updatedProgress);
    } catch (error) {
      logger.error('Error saving review:', error);
    }

    // Move to next card
    if (currentCardIndex < dueCards.length - 1) {
      // Reset reveal state immediately
      setIsRevealed(false);

      // Fade out current card, move to next, fade in
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        setCurrentCardIndex(currentCardIndex + 1);
      }, 150);
    } else {
      // Session complete — persist stats
      const finalStats: SessionStats = {
        ...sessionStats,
        totalReviewed: sessionStats.totalReviewed + 1,
        [quality]: sessionStats[quality] + 1,
      };
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(finalStats));

      // Mark study-trigrams activity as completed for gate unlock progression
      try {
        const finalAccuracy = ((finalStats.good + finalStats.easy) / finalStats.totalReviewed) * 100;
        const gateProgress = await getGateProgress();
        const updated = completeActivity(gateProgress, 2, 'study-trigrams', Math.round(finalAccuracy));
        await saveGateProgress(updated);
      } catch {
        // Non-fatal — gate progress update failed
      }

      setSessionComplete(true);
    }
  };

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleReviewIntro = () => {
    haptics.selection();
    navigation.navigate('TrigramLesson' as any);
  };

  const handleContinue = async () => {
    haptics.selection();

    // Clear saved stats and start fresh
    await AsyncStorage.removeItem(STATS_KEY);
    setCurrentCardIndex(0);
    setIsRevealed(false);
    setSessionStats({ totalReviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });
    setSessionComplete(false);
    setIsLoading(true);
    loadPracticeSession();
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('trigramPractice.loadingSession')}</Text>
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
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
        </View>

        {/* Scrollable content */}
        <View style={styles.completeContainer}>
          <Text style={styles.completeTitle}>{t('trigramPractice.sessionComplete')}</Text>
          <Text style={styles.completeSubtitle}>{t('trigramPractice.wellDone')}</Text>

          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>{t('trigramPractice.reviewSummary')}</Text>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>{t('trigramPractice.cardsReviewed')}</Text>
              <Text style={styles.statsValue}>{sessionStats.totalReviewed}</Text>
            </View>

            {sessionStats.totalReviewed > 0 && (
              <>
                <View style={styles.statsDivider} />

                <View style={styles.qualityStats}>
                  <View style={styles.qualityColumn}>
                    {sessionStats.again > 0 && (
                      <View style={styles.qualityRow}>
                        <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityAgain }]} />
                        <Text style={styles.qualityLabel}>{t('trigramPractice.again', { count: sessionStats.again })}</Text>
                      </View>
                    )}
                    {sessionStats.hard > 0 && (
                      <View style={styles.qualityRow}>
                        <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityHard }]} />
                        <Text style={styles.qualityLabel}>{t('trigramPractice.hard', { count: sessionStats.hard })}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.qualityColumn}>
                    {sessionStats.good > 0 && (
                      <View style={styles.qualityRow}>
                        <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityGood }]} />
                        <Text style={styles.qualityLabel}>{t('trigramPractice.good', { count: sessionStats.good })}</Text>
                      </View>
                    )}
                    {sessionStats.easy > 0 && (
                      <View style={styles.qualityRow}>
                        <View style={[styles.qualityDot, { backgroundColor: dynamicTheme.colors.qualityEasy }]} />
                        <Text style={styles.qualityLabel}>{t('trigramPractice.easy', { count: sessionStats.easy })}</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.statsDivider} />

                <View style={styles.statsRow}>
                  <Text style={styles.statsLabel}>{t('trigramPractice.accuracy')}</Text>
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

          {dueCards.length > 0 && (
            <Text style={styles.dueCardsText}>
              {t('trigramPractice.dueCards', { count: dueCards.length })}
            </Text>
          )}
        </View>

        {/* Buttons pinned to bottom */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>{t('trigramPractice.practiceAgain')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.returnButton} onPress={handleReviewIntro}>
            <Text style={styles.returnButtonText}>{t('trigramPractice.reviewTrigrams')}</Text>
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
          <Text style={styles.emptyTitle}>{t('trigramPractice.errorTitle')}</Text>
          <Text style={styles.emptySubtitle}>{t('trigramPractice.trigramNotFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const [trigramKey, trigram] = trigramEntry;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          {t('trigramPractice.cardOf', { current: currentCardIndex + 1, total: dueCards.length })}
        </Text>
        <Text style={styles.sessionText}>{t('trigramPractice.session', { number: sessionStats.totalReviewed + 1 })}</Text>
      </View>

      <Animated.View style={[styles.cardContainer, { opacity: fadeAnim }]}>
        <TrigramCard
          trigramKey={trigramKey}
          name={trigram.name}
          chinese={trigram.chinese}
          element={trigram.element}
          attribute={trigram.attribute}
          isRevealed={isRevealed}
          onFlip={handleFlip}
        />
      </Animated.View>

      <View style={{ opacity: isRevealed ? 1 : 0 }} pointerEvents={isRevealed ? 'auto' : 'none'}>
        <QualityButtons onQualitySelect={handleQualitySelect} />
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.compact,
    paddingBottom: theme.spacing.default,
  },
  backButton: {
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
  progressContainer: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.default,
    alignItems: 'center',
  },
  progressText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  sessionText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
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
    paddingTop: theme.spacing.compact,
  },
  completeTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.tight,
  },
  completeSubtitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    textAlign: 'center',

    marginBottom: theme.spacing.compact,
  },
  statsCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.default,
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
    flexDirection: 'row',
    gap: theme.spacing.compact,
    marginBottom: theme.spacing.compact,
  },
  qualityColumn: {
    flex: 1,
    gap: theme.spacing.compact,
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
    marginBottom: theme.spacing.compact,
  },
  allDoneText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',

    marginBottom: theme.spacing.spacious,
  },
  buttonContainer: {
    width: '100%',
    gap: theme.spacing.default,
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.default,
  },
  continueButton: {
    width: '100%',
    height: 56,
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
});
