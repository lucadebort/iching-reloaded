/**
 * "Schools of Thought" — Gate V, Activity 3
 * How different traditions interpret the I Ching.
 * Contemplative swipe cards — Divinatory, Confucian, Daoist,
 * Neo-Confucian, Western, and Your Own Path.
 */

import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';

// ────────────────────────────────
// Card Data
// ────────────────────────────────

interface SchoolCard {
  id: string;
  era: string;
  titleKey: string;
  bodyKey: string;
  quoteKey?: string;
  quoteAttrKey?: string;
  accentKey: string;
}

const CARDS: SchoolCard[] = [
  {
    id: 'divination',
    era: '~1000 BCE',
    titleKey: 'schools.divinationTitle',
    bodyKey: 'schools.divinationBody',
    accentKey: 'goldPrimary',
  },
  {
    id: 'confucian',
    era: '~500 BCE',
    titleKey: 'schools.confucianTitle',
    bodyKey: 'schools.confucianBody',
    quoteKey: 'schools.confucianQuote',
    quoteAttrKey: 'schools.confucianQuoteAttr',
    accentKey: 'goldMuted',
  },
  {
    id: 'daoist',
    era: '~400 BCE',
    titleKey: 'schools.daoistTitle',
    bodyKey: 'schools.daoistBody',
    quoteKey: 'schools.daoistQuote',
    quoteAttrKey: 'schools.daoistQuoteAttr',
    accentKey: 'etherealIndigo',
  },
  {
    id: 'neoconfucian',
    era: '960–1279 CE',
    titleKey: 'schools.neoConfucianTitle',
    bodyKey: 'schools.neoConfucianBody',
    accentKey: 'etherealViolet',
  },
  {
    id: 'western',
    era: '1924–present',
    titleKey: 'schools.westernTitle',
    bodyKey: 'schools.westernBody',
    quoteKey: 'schools.westernQuote',
    quoteAttrKey: 'schools.westernQuoteAttr',
    accentKey: 'goldDark',
  },
  {
    id: 'yourpath',
    era: '',
    titleKey: 'schools.yourPathTitle',
    bodyKey: 'schools.yourPathBody',
    accentKey: 'goldPrimary',
  },
];

// ────────────────────────────────
// Card Component
// ────────────────────────────────

function SchoolCardView({
  card,
  theme,
  t,
  width,
}: {
  card: SchoolCard;
  theme: any;
  t: any;
  width: number;
}) {
  const accentColor =
    (theme.colors as Record<string, string>)[card.accentKey] || theme.colors.goldPrimary;
  const styles = useMemo(() => cardStyles(theme, accentColor, width), [theme, accentColor, width]);

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.pageScroll}
        contentContainerStyle={styles.pageScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {card.era ? (
          <Animated.Text entering={FadeIn.duration(300)} style={styles.era}>{card.era}</Animated.Text>
        ) : null}
        <Animated.Text entering={FadeIn.duration(500)} style={styles.title}>
          {t(card.titleKey)}
        </Animated.Text>

        <Animated.View entering={FadeIn.duration(400).delay(100)} style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: accentColor }]} />
        </Animated.View>

        <Animated.Text entering={FadeInUp.duration(400).delay(200)} style={styles.body}>
          {t(card.bodyKey)}
        </Animated.Text>

        {card.quoteKey && (
          <Animated.View entering={FadeInUp.duration(400).delay(300)} style={[styles.quoteBox, { borderLeftColor: accentColor }]}>
            <Text style={styles.quoteText}>
              {'\u201C'}{t(card.quoteKey)}{'\u201D'}
            </Text>
            {card.quoteAttrKey && (
              <Text style={[styles.quoteAttr, { color: accentColor }]}>
                {'\u2014 '}{t(card.quoteAttrKey)}
              </Text>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const cardStyles = (theme: any, accentColor: string, width: number) =>
  StyleSheet.create({
    page: { width, flex: 1 },
    pageScroll: { flex: 1 },
    pageScrollContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
    },
    era: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.widest,
      textAlign: 'center',
      marginBottom: theme.spacing.compact,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    divider: {
      alignItems: 'center',
      marginVertical: theme.spacing.relaxed,
    },
    dividerLine: {
      width: 40,
      height: 2,
      borderRadius: 1,
      opacity: 0.5,
    },
    body: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 26,
    },
    quoteBox: {
      marginTop: theme.spacing.relaxed,
      paddingLeft: theme.spacing.default,
      borderLeftWidth: 2,
    },
    quoteText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textPrimary,
      lineHeight: 24,
    },
    quoteAttr: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      marginTop: theme.spacing.compact,
      opacity: 0.8,
    },
  });

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function SchoolsOfThoughtScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handlePageChange = useCallback(
    (e: any) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / width);
      if (page !== currentPage) {
        setCurrentPage(page);
        haptics.selection();
      }
    },
    [width, currentPage],
  );

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const readCount = currentPage + 1;
    const score = Math.round((readCount / CARDS.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 5, 'schools-of-thought', Math.max(score, 40));
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [currentPage, navigation]);

  const renderCard = useCallback(
    ({ item }: { item: SchoolCard }) => (
      <SchoolCardView card={item} theme={theme} t={t} width={width} />
    ),
    [theme, t, width],
  );

  const isLastPage = currentPage === CARDS.length - 1;

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('schools.screenTitle')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <Text style={styles.bodyLabel}>{t('schools.subtitle')}</Text>

      {/* Horizontal pager */}
      <FlatList
        ref={flatListRef}
        data={CARDS}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePageChange}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />

      {/* Bottom bar: dots + complete */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.bottomBar}>
        <View style={styles.dotsRow}>
          {CARDS.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentPage && styles.dotActive]} />
          ))}
        </View>
        {isLastPage && (
          <Animated.View entering={FadeIn.duration(300)}>
            <TouchableOpacity style={styles.completeButton} onPress={handleComplete} activeOpacity={0.8}>
              <Text style={styles.completeButtonText}>{t('schools.complete')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>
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
    bodyLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      textTransform: 'uppercase',
      textAlign: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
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
      backgroundColor: theme.colors.goldDark,
      opacity: 1,
    },
    completeButton: {
      backgroundColor: theme.colors.goldDark,
      borderRadius: theme.radius.medium,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 180,
      alignItems: 'center',
      marginTop: theme.spacing.compact,
    },
    completeButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: '#fff',
    },
  });
