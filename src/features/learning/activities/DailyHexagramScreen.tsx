/**
 * "Daily Hexagram" — Gate III, Activity 1
 * One hexagram per day for contemplation. Deterministic based on date.
 * 64-day cycle through all hexagrams.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { getHexagramSummary } from '../../../lib/hexagram-loader';
import { hexagramComposition, trigrams, getHexagramLines } from '../../../lib/hexagram-lookup';
import { ATTR_I18N_KEY } from '../../../lib/trigram-data';

// ────────────────────────────────
// Helpers
// ────────────────────────────────

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

function getTodayHexagramNumber(): number {
  const dayOfYear = getDayOfYear();
  return (dayOfYear % 64) + 1; // 1-64
}

// ────────────────────────────────
// Line Display Component
// ────────────────────────────────

function HexagramLine({ isYang, width = 140, color }: { isYang: boolean; width?: number; color: string }) {
  if (isYang) {
    return (
      <View style={{ width, height: 6, backgroundColor: color, borderRadius: 3 }} />
    );
  }
  const segment = (width - 16) / 2;
  return (
    <View style={{ flexDirection: 'row', width }}>
      <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
      <View style={{ width: 16 }} />
      <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
    </View>
  );
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function DailyHexagramScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();

  const hexNumber = useMemo(() => getTodayHexagramNumber(), []);
  const hexagram = useMemo(() => getHexagramSummary(hexNumber), [hexNumber]);
  const composition = useMemo(() => hexagramComposition[hexNumber], [hexNumber]);
  const lines = useMemo(() => getHexagramLines(hexNumber), [hexNumber]);
  const upperTrigram = useMemo(() => composition ? trigrams[composition.upper] : null, [composition]);
  const lowerTrigram = useMemo(() => composition ? trigrams[composition.lower] : null, [composition]);

  const [studied, setStudied] = useState(false);
  const [studiedCount, setStudiedCount] = useState(0);

  const styles = useMemo(() => createStyles(theme), [theme]);

  // Load studied hexagrams count
  useEffect(() => {
    (async () => {
      try {
        const progress = await getGateProgress();
        setStudiedCount(progress.studiedHexagrams?.length ?? 0);
        if (progress.studiedHexagrams?.includes(hexNumber)) {
          setStudied(true);
        }
      } catch {
        // Non-fatal
      }
    })();
  }, [hexNumber]);

  const handleStudy = useCallback(async () => {
    if (studied) return;
    haptics.success();
    setStudied(true);

    try {
      const progress = await getGateProgress();
      const newStudied = [...(progress.studiedHexagrams ?? [])];
      if (!newStudied.includes(hexNumber)) {
        newStudied.push(hexNumber);
      }
      setStudiedCount(newStudied.length);

      // Score based on total studied
      const scorePercent = newStudied.length >= 32 ? 90 : newStudied.length >= 16 ? 70 : 50;
      const updated = completeActivity(progress, 3, 'daily-hexagram', scorePercent);
      updated.studiedHexagrams = newStudied;
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
  }, [studied, hexNumber]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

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

        <View style={styles.topBarCenter}>
          <Text style={styles.dayCounter} maxFontSizeMultiplier={1.2}>
            {t('dailyHexagram.dayOf', { number: hexNumber })}
          </Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header: label + number */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <Text style={styles.headerLabel} maxFontSizeMultiplier={1.2}>{t('dailyHexagram.header')}</Text>
          <Text style={styles.hexagramNumber} maxFontSizeMultiplier={1.2}>{t('dailyHexagram.hexagramNumber', { number: hexNumber })}</Text>
        </Animated.View>

        {/* Hexagram Lines — canonical, no line numbers */}
        <Animated.View entering={FadeIn.duration(600).delay(100)} style={styles.linesContainer}>
          {[...lines].reverse().map((isYang, reverseIndex) => (
            <HexagramLine
              key={reverseIndex}
              isYang={isYang}
              color={theme.colors.goldPrimary}
              width={140}
            />
          ))}
        </Animated.View>

        {/* Name + Chinese · Pinyin */}
        <Animated.View entering={FadeIn.duration(500).delay(200)} style={styles.nameSection}>
          <Text style={styles.hexagramName} maxFontSizeMultiplier={1.2}>{hexagram?.name}</Text>
          <View style={styles.chinesePinyinRow}>
            <Text style={styles.hexagramChinese} maxFontSizeMultiplier={1.2}>{hexagram?.chinese}</Text>
            <Text style={styles.separator} maxFontSizeMultiplier={1.2}> · </Text>
            <Text style={styles.hexagramPinyin} maxFontSizeMultiplier={1.3}>{hexagram?.pinyin}</Text>
          </View>
        </Animated.View>

        {/* Trigram Composition — no title, centered */}
        <Animated.View entering={FadeIn.duration(500).delay(300)} style={styles.trigramSection}>
          {upperTrigram && (
            <View style={styles.trigramRow}>
              <Text style={styles.trigramLabel} maxFontSizeMultiplier={1.2}>{t('dailyHexagram.upper')}</Text>
              <Text style={styles.trigramSymbol} maxFontSizeMultiplier={1}>{upperTrigram.symbol}</Text>
              <View style={styles.trigramInfo}>
                <Text style={styles.trigramName} maxFontSizeMultiplier={1.3}>{upperTrigram.name}</Text>
                <Text style={styles.trigramAttribute} maxFontSizeMultiplier={1.3}>{ATTR_I18N_KEY[upperTrigram.attribute] ? t(`data.trigrams.${ATTR_I18N_KEY[upperTrigram.attribute]}` as any) : upperTrigram.attribute}</Text>
              </View>
            </View>
          )}

          {lowerTrigram && (
            <View style={styles.trigramRow}>
              <Text style={styles.trigramLabel} maxFontSizeMultiplier={1.2}>{t('dailyHexagram.lower')}</Text>
              <Text style={styles.trigramSymbol} maxFontSizeMultiplier={1}>{lowerTrigram.symbol}</Text>
              <View style={styles.trigramInfo}>
                <Text style={styles.trigramName} maxFontSizeMultiplier={1.3}>{lowerTrigram.name}</Text>
                <Text style={styles.trigramAttribute} maxFontSizeMultiplier={1.3}>{ATTR_I18N_KEY[lowerTrigram.attribute] ? t(`data.trigrams.${ATTR_I18N_KEY[lowerTrigram.attribute]}` as any) : lowerTrigram.attribute}</Text>
              </View>
            </View>
          )}
        </Animated.View>

        {/* Spacer — pushes progress + button to the bottom */}
        <View style={styles.spacer} />

        {/* Study Counter */}
        <Animated.View entering={FadeIn.duration(500).delay(400)} style={styles.progressSection}>
          <Text style={styles.progressText} maxFontSizeMultiplier={1.2}>
            {t('dailyHexagram.studiedProgress', { count: studiedCount })}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(studiedCount / 64) * 100}%` }]} />
          </View>
        </Animated.View>

        {/* Study Button */}
        <Animated.View entering={FadeInUp.duration(400).delay(500)} style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.studyButton, studied && styles.studyButtonDone]}
            onPress={handleStudy}
            activeOpacity={0.8}
            disabled={studied}
            accessibilityRole="button"
            accessibilityLabel={studied ? t('dailyHexagram.studiedA11y') : t('dailyHexagram.markStudiedA11y')}
          >
            <Text style={[styles.studyButtonText, studied && styles.studyButtonTextDone]} maxFontSizeMultiplier={1.2}>
              {studied ? t('dailyHexagram.studiedToday') : t('dailyHexagram.markStudied')}
            </Text>
          </TouchableOpacity>

          {studied && (
            <Animated.View entering={FadeIn.duration(400)}>
              <Text style={styles.studiedMessage} maxFontSizeMultiplier={1.3}>
                {t('dailyHexagram.returnTomorrow')}
              </Text>
            </Animated.View>
          )}
        </Animated.View>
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
    dayCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: theme.spacing.relaxed,
    },

    // Header
    header: {
      alignItems: 'center',
      paddingTop: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.relaxed,
      gap: theme.spacing.compact,
    },
    headerLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
    },
    hexagramNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.widest,
    },

    // Lines
    linesContainer: {
      alignItems: 'center',
      gap: 10,
      marginTop: theme.spacing.spacious,
    },

    // Name section
    nameSection: {
      alignItems: 'center',
      marginTop: theme.spacing.relaxed,
      gap: 6,
    },
    hexagramName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      textAlign: 'center',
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

    // Spacer
    spacer: {
      flex: 1,
      minHeight: theme.spacing.spacious,
    },

    // Trigram section — centered
    trigramSection: {
      alignItems: 'center',
      marginTop: theme.spacing.spacious,
      paddingHorizontal: theme.spacing.relaxed,
    },
    trigramRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.default,
      gap: 12,
    },
    trigramLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      width: 40,
    },
    trigramSymbol: {
      fontSize: 24,
      color: theme.colors.goldPrimary,
    },
    trigramInfo: {
      width: 160,
    },
    trigramName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    trigramAttribute: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },

    // Progress
    progressSection: {
      paddingHorizontal: theme.spacing.relaxed,
      marginTop: 0,
    },
    progressText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    progressBar: {
      height: 4,
      backgroundColor: theme.colors.border,
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressFill: {
      height: 4,
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: 2,
    },

    // Action
    actionSection: {
      alignItems: 'center',
      marginTop: theme.spacing.default,
    },
    studyButton: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 200,
      alignItems: 'center',
    },
    studyButtonDone: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.goldDark,
    },
    studyButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
    },
    studyButtonTextDone: {
      color: theme.colors.goldMuted,
    },
    studiedMessage: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      marginTop: theme.spacing.default,
      textAlign: 'center',
    },
  });
