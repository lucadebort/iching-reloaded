/**
 * TrigramLessonScreen — Learn the eight trigrams, one at a time
 * Pattern: FlatList pager (horizontal) + vertical ScrollView per page
 * Bottom: dots (all slides) + counter (trigram slides only, 1/8…8/8)
 */

import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';
import { trigramData, ELEMENT_I18N_KEY, ATTR_I18N_KEY, MEANING_I18N_KEY, FAMILY_I18N_KEY, DIR_I18N_KEY, SEASON_I18N_KEY } from '../../lib/trigram-data';
import { completeActivity, getGateProgress, saveGateProgress } from '../../lib/learning';

const INTRO_COUNT = 2;

// Order: pairs — Heaven/Earth, Fire/Water, Thunder/Wind, Mountain/Lake
const TRIGRAM_KEYS = ['111', '000', '101', '010', '100', '011', '001', '110'] as const;
const TOTAL_SLIDES = INTRO_COUNT + TRIGRAM_KEYS.length; // 10

const TRIGRAM_SYMBOLS: Record<string, string> = {
  '111': '☰', '000': '☷', '010': '☵', '101': '☲',
  '100': '☳', '011': '☴', '001': '☶', '110': '☱',
};

const TRIGRAM_PAIRS: Record<string, string> = {
  '111': '000', '000': '111',
  '101': '010', '010': '101',
  '100': '011', '011': '100',
  '001': '110', '110': '001',
};

// Row 1: Heaven, Fire, Thunder, Mountain (yang-dominant)
// Row 2: Earth, Water, Wind, Lake (yin-dominant)
const SYMBOL_GRID_ROW1 = ['111', '101', '100', '001'] as const;
const SYMBOL_GRID_ROW2 = ['000', '010', '011', '110'] as const;

// ── Page component — has its own vertical ScrollView ──────
function SlidePage({
  slideIndex,
  pageWidth,
  bottomInset,
}: {
  slideIndex: number;
  pageWidth: number;
  bottomInset: number;
}) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => pageStyles(theme, pageWidth), [theme, pageWidth]);

  const isIntro = slideIndex < INTRO_COUNT;
  const trigramIndex = isIntro ? -1 : slideIndex - INTRO_COUNT;

  const renderIntro = () => {
    if (slideIndex === 0) {
      return (
        <>
          <View style={styles.symbolGrid}>
            <View style={styles.symbolGridRow}>
              {SYMBOL_GRID_ROW1.map(k => (
                <Text key={k} style={styles.gridSymbol}>{TRIGRAM_SYMBOLS[k]}</Text>
              ))}
            </View>
            <View style={styles.symbolGridRow}>
              {SYMBOL_GRID_ROW2.map(k => (
                <Text key={k} style={styles.gridSymbol}>{TRIGRAM_SYMBOLS[k]}</Text>
              ))}
            </View>
          </View>
          <Text style={styles.introTitle}>{t('trigramLesson.intro1Title')}</Text>
          <Text style={styles.introBody}>{t('trigramLesson.intro1Body')}</Text>
        </>
      );
    }
    return (
      <>
        <View style={styles.pairsDisplay}>
          <View style={styles.pairExample}>
            <Text style={styles.pairSymbol}>☰</Text>
            <Text style={styles.pairArrow}>↔</Text>
            <Text style={styles.pairSymbol}>☷</Text>
          </View>
        </View>
        <Text style={styles.introTitle}>{t('trigramLesson.intro2Title')}</Text>
        <Text style={styles.introBody}>{t('trigramLesson.intro2Body')}</Text>
      </>
    );
  };

  const renderTrigram = () => {
    const key = TRIGRAM_KEYS[trigramIndex];
    const trigram = trigramData[key];
    const symbol = TRIGRAM_SYMBOLS[key];
    const pairKey = TRIGRAM_PAIRS[key];
    const pairTrigram = trigramData[pairKey];
    const pairSymbol = TRIGRAM_SYMBOLS[pairKey];

    const el = trigram.element;
    const elementName = ELEMENT_I18N_KEY[el]
      ? t(`data.trigrams.${ELEMENT_I18N_KEY[el]}` as any)
      : el;
    const attributeName = ATTR_I18N_KEY[trigram.attribute]
      ? t(`data.trigrams.${ATTR_I18N_KEY[trigram.attribute]}` as any)
      : trigram.attribute;
    const meaningText = MEANING_I18N_KEY[el]
      ? t(`data.trigrams.${MEANING_I18N_KEY[el]}` as any)
      : trigram.meaning;
    const familyText = FAMILY_I18N_KEY[el]
      ? t(`data.trigrams.${FAMILY_I18N_KEY[el]}` as any)
      : trigram.family;
    const directionText = DIR_I18N_KEY[el]
      ? t(`data.trigrams.${DIR_I18N_KEY[el]}` as any)
      : trigram.direction;
    const seasonText = SEASON_I18N_KEY[el]
      ? t(`data.trigrams.${SEASON_I18N_KEY[el]}` as any)
      : trigram.season;
    const pairElementName = ELEMENT_I18N_KEY[pairTrigram.element]
      ? t(`data.trigrams.${ELEMENT_I18N_KEY[pairTrigram.element]}` as any)
      : pairTrigram.element;

    return (
      <>
        <Text style={styles.symbol}>{symbol}</Text>
        <Text style={styles.elementName}>{elementName}</Text>
        <Text style={styles.chineseName}>{trigram.chinese} · {trigram.name}</Text>
        <View style={styles.attributeChip}>
          <Text style={styles.attributeText}>{attributeName}</Text>
        </View>
        <Text style={styles.meaning}>{meaningText}</Text>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>{t('trigramLesson.family')}</Text>
            <Text style={styles.infoValue}>{familyText}</Text>
          </View>
          <View style={styles.infoSeparator} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>{t('trigramLesson.direction')}</Text>
            <Text style={styles.infoValue}>{directionText}</Text>
          </View>
          <View style={styles.infoSeparator} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>{t('trigramLesson.season')}</Text>
            <Text style={styles.infoValue}>{seasonText}</Text>
          </View>
        </View>
        <View style={styles.complementRow}>
          <Text style={styles.complementLabel}>{t('trigramLesson.complement')}</Text>
          <Text style={styles.complementSymbol}>{pairSymbol}</Text>
          <Text style={styles.complementName}>{pairElementName}</Text>
        </View>
      </>
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.pageContent,
          { paddingBottom: bottomInset + 24 }, // clear bottom bar
        ]}
        showsVerticalScrollIndicator={false}
      >
        {isIntro ? renderIntro() : renderTrigram()}
      </ScrollView>
    </View>
  );
}

// ── Main Screen ────────────────────────────────────────────
export default function TrigramLessonScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [currentPage, setCurrentPage] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const completedRef = useRef(false);

  const isIntroSlide = currentPage < INTRO_COUNT;
  const trigramNumber = isIntroSlide ? 0 : currentPage - INTRO_COUNT + 1;

  const slides = useMemo(
    () => Array.from({ length: TOTAL_SLIDES }, (_, i) => i),
    [],
  );

  const markComplete = useCallback(async () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 2, 'study-trigrams', 100);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
  }, []);

  const handlePageChange = useCallback(
    (e: any) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / width);
      if (page !== currentPage) {
        setCurrentPage(page);
        haptics.selection();
        // Auto-complete when user reaches last slide
        if (page === TOTAL_SLIDES - 1) {
          markComplete();
        }
      }
    },
    [width, currentPage, markComplete],
  );

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handleComplete = useCallback(async () => {
    haptics.yangLine();
    await markComplete();
    navigation.goBack();
  }, [markComplete, navigation]);

  const renderSlide = useCallback(
    ({ item: slideIndex }: { item: number }) => (
      <SlidePage
        slideIndex={slideIndex}
        pageWidth={width}
        bottomInset={Math.max(insets.bottom, 16)}
      />
    ),
    [width, insets.bottom],
  );

  const bottomBarPaddingBottom = Math.max(insets.bottom, 16);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'←'}</Text>
        </TouchableOpacity>
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${((currentPage + 1) / TOTAL_SLIDES) * 100}%` }]} />
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Pager */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => String(item)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePageChange}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={3}
      />

      {/* Bottom bar: dots + counter + complete */}
      <View style={[styles.bottomBar, { paddingBottom: bottomBarPaddingBottom }]}>
        <View style={styles.dotsRow}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === currentPage && styles.dotActive,
              ]}
            />
          ))}
        </View>
        {!isIntroSlide && currentPage < TOTAL_SLIDES - 1 && (
          <Text style={styles.pageCounter}>
            {trigramNumber} / {TRIGRAM_KEYS.length}
          </Text>
        )}
        {currentPage === TOTAL_SLIDES - 1 && (
          <TouchableOpacity style={styles.completeBtn} onPress={handleComplete}>
            <Text style={styles.completeBtnText}>{t('trigramLesson.done')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

// ── Page styles ────────────────────────────────────────────
const pageStyles = (theme: any, width: number) =>
  StyleSheet.create({
    page: {
      width,
      flex: 1,
    },
    pageContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.relaxed,
    },

    // Intro
    symbolGrid: {
      gap: theme.spacing.compact,
      marginBottom: theme.spacing.spacious,
    },
    symbolGridRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.relaxed,
    },
    gridSymbol: {
      fontSize: 32,
      color: theme.colors.goldMuted,
    },
    introTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.light,
      textAlign: 'center',
      marginBottom: theme.spacing.default,
    },
    introBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

    },
    pairsDisplay: {
      flexDirection: 'row',
      gap: theme.spacing.spacious,
      marginBottom: theme.spacing.spacious,
    },
    pairExample: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
    },
    pairSymbol: {
      fontSize: 52,
      color: theme.colors.goldPrimary,
    },
    pairArrow: {
      fontSize: 20,
      color: theme.colors.goldMuted,
    },

    // Trigram
    symbol: {
      fontSize: 96,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.default,
    },
    elementName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      color: theme.colors.textPrimary,
      fontWeight: theme.typography.fontWeight.light,
      textAlign: 'center',
      marginBottom: theme.spacing.tight,
    },
    chineseName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
    },
    attributeChip: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.goldMuted,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.relaxed,
      paddingVertical: theme.spacing.tight,
      marginBottom: theme.spacing.compact,
    },
    attributeText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldMuted,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wider,
    },
    divider: {
      width: 48,
      height: 1,
      backgroundColor: theme.colors.border,
      marginBottom: theme.spacing.compact,
    },
    meaning: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,
      marginBottom: theme.spacing.spacious,
      paddingHorizontal: theme.spacing.compact,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.compact,
      width: '100%',
      marginBottom: theme.spacing.default,
    },
    infoItem: {
      flex: 1,
      alignItems: 'center',
    },
    infoSeparator: {
      width: 1,
      height: 32,
      backgroundColor: theme.colors.border,
    },
    infoLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: 10,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wider,
      marginBottom: 2,
    },
    infoValue: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    complementRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      width: '100%',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    complementLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: 10,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wider,
      flex: 1,
    },
    complementSymbol: {
      fontSize: 22,
      color: theme.colors.goldMuted,
    },
    complementName: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
    },
  });

// ── Screen styles ──────────────────────────────────────────
const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.default,
      gap: theme.spacing.compact,
    },
    backBtn: {
      width: 32,
    },
    backArrow: {
      fontSize: 22,
      color: theme.colors.goldPrimary,
    },
    progressBarTrack: {
      flex: 1,
      height: 2,
      backgroundColor: theme.colors.border,
      borderRadius: 1,
    },
    progressBarFill: {
      height: 2,
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: 1,
    },
    headerRight: {
      width: 32,
    },
    bottomBar: {
      alignItems: 'center',
      paddingTop: theme.spacing.default,
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: theme.spacing.tight,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.border,
    },
    dotActive: {
      backgroundColor: theme.colors.goldPrimary,
      width: 16,
    },
    pageCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    completeBtn: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.spacious,
      paddingVertical: theme.spacing.compact,
      marginTop: theme.spacing.tight,
    },
    completeBtnText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
  });
