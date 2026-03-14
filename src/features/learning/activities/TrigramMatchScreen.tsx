/**
 * "Trigram Match" — Gate II, Activity 3
 * Memory card game: pair each trigram with its element.
 * 16 cards in a 4x4 grid, tap to flip, match trigram symbol with element name.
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
import { tutorialStorage } from '../../../lib/tutorialStorage';
import { GameTutorialSheet } from '../../../components/ui/GameTutorialSheet';
import { TrigramMatchTutorialAnimation } from '../../../components/ui/animations/TrigramMatchTutorialAnimation';

// ────────────────────────────────
// Card Data
// ────────────────────────────────

interface TrigramPair {
  id: string;
  symbol: string;
  name: string;
  chinese: string;
  element: string;
}

const TRIGRAM_PAIRS: TrigramPair[] = [
  { id: 'heaven', symbol: '\u2630', name: 'Qián', chinese: '乾', element: 'Heaven' },
  { id: 'earth', symbol: '\u2637', name: 'Kūn', chinese: '坤', element: 'Earth' },
  { id: 'water', symbol: '\u2635', name: 'Kǎn', chinese: '坎', element: 'Water' },
  { id: 'fire', symbol: '\u2632', name: 'Lí', chinese: '離', element: 'Fire' },
  { id: 'thunder', symbol: '\u2633', name: 'Zhèn', chinese: '震', element: 'Thunder' },
  { id: 'wind', symbol: '\u2634', name: 'Xùn', chinese: '巽', element: 'Wind' },
  { id: 'mountain', symbol: '\u2636', name: 'Gèn', chinese: '艮', element: 'Mountain' },
  { id: 'lake', symbol: '\u2631', name: 'Duì', chinese: '兌', element: 'Lake' },
];

const TRIGRAM_COLORS: Record<string, string> = {
  heaven: '#D4C4A0',   // Warm gold-cream
  earth: '#C4956A',    // Warm ochre
  water: '#5B8FA8',    // Deep teal
  fire: '#C87B6A',     // Soft coral
  thunder: '#7B7EC8',  // Electric lavender
  wind: '#7BAA8E',     // Sage green
  mountain: '#8A8A98', // Slate
  lake: '#89C4CF',     // Mist-silver lake
};

interface Card {
  id: string;
  pairId: string;
  type: 'symbol' | 'element';
  display: string;
  subtitle?: string;
}

function createDeck(): Card[] {
  const cards: Card[] = [];
  for (const pair of TRIGRAM_PAIRS) {
    cards.push({
      id: `${pair.id}-symbol`,
      pairId: pair.id,
      type: 'symbol',
      display: pair.symbol,
      subtitle: `${pair.chinese} · ${pair.name}`,
    });
    cards.push({
      id: `${pair.id}-element`,
      pairId: pair.id,
      type: 'element',
      display: pair.element,
      subtitle: `${pair.chinese} · ${pair.name}`,
    });
  }
  // Shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function TrigramMatchScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();

  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    tutorialStorage.hasSeen('trigram_match').then(seen => {
      if (!seen) setShowTutorial(true);
    });
  }, []);

  const handleTutorialClose = useCallback(async () => {
    await tutorialStorage.markSeen('trigram_match');
    setShowTutorial(false);
  }, []);

  const [cards] = useState(createDeck);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const styles = useMemo(() => createStyles(theme, screenWidth), [theme, screenWidth]);

  const cardSize = useMemo(() => {
    const padding = 32; // horizontal padding
    const gap = 8;
    return (screenWidth - padding * 2 - gap * 3) / 4;
  }, [screenWidth]);

  const handleCardPress = useCallback((index: number) => {
    if (isChecking) return;
    if (flippedIndices.includes(index)) return;
    if (matchedPairs.has(cards[index].pairId)) return;

    haptics.selection();

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setIsChecking(true);

      const [first, second] = newFlipped;
      const card1 = cards[first];
      const card2 = cards[second];

      if (card1.pairId === card2.pairId && card1.type !== card2.type) {
        // Match found
        haptics.success();
        const newMatched = new Set(matchedPairs);
        newMatched.add(card1.pairId);
        setMatchedPairs(newMatched);
        setFlippedIndices([]);
        setIsChecking(false);

        if (newMatched.size === TRIGRAM_PAIRS.length) {
          setIsFinished(true);
        }
      } else {
        // No match — flip back after delay
        haptics.warning();
        setTimeout(() => {
          setFlippedIndices([]);
          setIsChecking(false);
        }, 800);
      }
    }
  }, [flippedIndices, matchedPairs, cards, isChecking]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    // Perfect game = 8 moves (one per pair). Score based on efficiency.
    const scorePercent = Math.max(0, Math.min(100, 100 - (moves - 8) * 5));
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 2, 'trigram-match', scorePercent);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [moves, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  // ── Result Screen ──
  if (isFinished) {
    const scorePercent = Math.max(0, Math.min(100, 100 - (moves - 8) * 5));
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : 1;
    const message =
      stars === 3
        ? t('trigramMatch.result3Stars')
        : stars === 2
          ? t('trigramMatch.result2Stars')
          : t('trigramMatch.result1Star');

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
            <Text style={styles.resultScore} maxFontSizeMultiplier={1.2}>{t('trigramMatch.moves', { count: moves })}</Text>
            <Text style={styles.resultLabel} maxFontSizeMultiplier={1.2}>{t('trigramMatch.toMatchAll')}</Text>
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
              accessibilityLabel={t('trigramMatch.completeA11y')}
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
        gameTitle={t('learning.trigramMatchTitle')}
        animation={<TrigramMatchTutorialAnimation />}
        instructions={[
          t('tutorial.trigramMatch.instruction1'),
          t('tutorial.trigramMatch.instruction2'),
          t('tutorial.trigramMatch.instruction3'),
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

        <View style={styles.scoreRow}>
          <Text style={styles.matchCount} maxFontSizeMultiplier={1.2}>
            {t('trigramMatch.counter', { matched: matchedPairs.size, total: TRIGRAM_PAIRS.length })}
          </Text>
          <Text style={styles.movesText} maxFontSizeMultiplier={1.2}>{t('trigramMatch.moves', { count: moves })}</Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowTutorial(true)}
          style={styles.helpButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.helpButtonText}>?</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.instructionBar}>
        <Text style={styles.instructionText} maxFontSizeMultiplier={1.3}>
          {t('trigramMatch.instruction')}
        </Text>
      </View>

      <View style={styles.gridContainer}>
        <View style={styles.grid}>
          {cards.map((card, index) => {
            const isFlipped = flippedIndices.includes(index);
            const isMatched = matchedPairs.has(card.pairId);
            const showFace = isFlipped || isMatched;
            const trigramColor = TRIGRAM_COLORS[card.pairId];

            return (
              <TouchableOpacity
                key={card.id}
                style={[
                  styles.card,
                  { width: cardSize, height: cardSize * 1.1 },
                  isMatched && { borderColor: trigramColor },
                  isFlipped && !isMatched && { borderColor: trigramColor },
                ]}
                onPress={() => handleCardPress(index)}
                activeOpacity={0.7}
                disabled={isMatched}
                accessibilityRole="button"
                accessibilityLabel={showFace ? card.display : t('trigramMatch.hiddenCard')}
              >
                {showFace ? (
                  <Animated.View entering={FadeIn.duration(200)} style={styles.cardFace}>
                    <Text style={card.type === 'symbol' ? styles.cardSymbol : styles.cardElement} maxFontSizeMultiplier={1}>
                      {card.type === 'element' ? t(`data.trigrams.${card.pairId}` as any) : card.display}
                    </Text>
                    {card.subtitle && (
                      <Text style={styles.cardSubtitle} maxFontSizeMultiplier={1.2}>
                        {card.subtitle}
                      </Text>
                    )}
                  </Animated.View>
                ) : (
                  <View style={styles.cardBack}>
                    <Text style={styles.cardBackSymbol} maxFontSizeMultiplier={1}>{'\u2637'}</Text>
                  </View>
                )}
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
    matchCount: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    movesText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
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
    gridContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 8,
    },
    card: {
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    cardFlipped: {
      borderColor: theme.colors.goldMuted,
    },
    cardFace: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.tight,
    },
    cardSymbol: {
      fontSize: 34,
      color: theme.colors.textPrimary,
    },
    cardElement: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    cardSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginTop: 2,
    },
    cardBack: {
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.3,
    },
    cardBackSymbol: {
      fontSize: 20,
      color: theme.colors.goldDark,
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
