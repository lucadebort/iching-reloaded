/**
 * "Reading the Text" — Gate III, Activity 5
 * Teaches the structure of an I Ching hexagram's classical text:
 * Judgment, Image, and the 6 Line texts.
 * Guided walkthrough of 3 hexagrams per session.
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { HexagramVisual } from '../../../components/hexagram/HexagramVisual';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { getHexagramFullData } from '../../../lib/hexagram-loader';
import { shuffleArray } from '../../../utils/array';

// ────────────────────────────────
// Data
// ────────────────────────────────

const HEXAGRAMS_PER_SESSION = 3;

type TextSection = 'intro' | 'judgment' | 'image' | 'lines' | 'summary';

const SECTION_ORDER: TextSection[] = ['intro', 'judgment', 'image', 'lines', 'summary'];

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function ReadingTheTextScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Pick 3 random hexagrams
  const [hexagramNumbers] = useState(() => {
    const all = Array.from({ length: 64 }, (_, i) => i + 1);
    return shuffleArray(all).slice(0, HEXAGRAMS_PER_SESSION);
  });
  const [hexIndex, setHexIndex] = useState(0);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [hexData, setHexData] = useState<any>(null);

  const currentHexNum = hexagramNumbers[hexIndex];

  // getHexagramFullData is async — load into state
  React.useEffect(() => {
    let cancelled = false;
    getHexagramFullData(currentHexNum).then((data) => {
      if (!cancelled) setHexData(data);
    });
    return () => { cancelled = true; };
  }, [currentHexNum]);
  const currentSection = SECTION_ORDER[sectionIndex];

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handleNext = useCallback(() => {
    haptics.selection();
    if (sectionIndex + 1 < SECTION_ORDER.length) {
      setSectionIndex((i) => i + 1);
    } else if (hexIndex + 1 < hexagramNumbers.length) {
      setHexIndex((i) => i + 1);
      setSectionIndex(0);
    } else {
      setIsFinished(true);
    }
  }, [sectionIndex, hexIndex, hexagramNumbers.length]);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 3, 'reading-text', 85);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [navigation]);

  // Progress: total steps = 3 hexagrams × 5 sections = 15
  const totalSteps = HEXAGRAMS_PER_SESSION * SECTION_ORDER.length;
  const currentStep = hexIndex * SECTION_ORDER.length + sectionIndex + 1;

  // ── Finished ──
  if (isFinished) {
    return (
      <ScreenContainer style={styles.container} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.backArrow}>{'\u2190'}</Text>
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.topTitle}>{t('readingText.screenTitle')}</Text>
          </View>
          <View style={styles.backButton} />
        </View>
        <View style={styles.finishedContainer}>
          <Animated.View entering={FadeIn.duration(500)} style={styles.finishedCard}>
            <Text style={styles.finishedTitle}>{t('readingText.finishedTitle')}</Text>
            <Text style={styles.finishedBody}>{t('readingText.finishedBody')}</Text>
          </Animated.View>
          <TouchableOpacity style={styles.completeButton} onPress={handleComplete} activeOpacity={0.8}>
            <Text style={styles.completeButtonText}>{t('readingText.complete')}</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  // ── Section Content ──
  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('readingText.screenTitle')}</Text>
          <Text style={styles.topSubtitle}>
            {t('readingText.hexagramOf', { current: hexIndex + 1, total: HEXAGRAMS_PER_SESSION })}
          </Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* Progress */}
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${(currentStep / totalSteps) * 100}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.sectionContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} key={`${hexIndex}-${sectionIndex}`}>
          {/* Hexagram header — always visible */}
          <View style={styles.hexHeader}>
            <HexagramVisual hexagramNumber={currentHexNum} size="small" />
            <View style={styles.hexHeaderInfo}>
              <Text style={styles.hexHeaderNumber}>{currentHexNum}. {hexData?.name}</Text>
              <Text style={styles.hexHeaderChinese}>{hexData?.chinese} · {hexData?.pinyin}</Text>
            </View>
          </View>

          {/* Section-specific content */}
          {currentSection === 'intro' && (
            <View>
              <Text style={styles.sectionLabel}>{t('readingText.introLabel')}</Text>
              <Text style={styles.sectionBody}>{t('readingText.introBody')}</Text>
            </View>
          )}

          {currentSection === 'judgment' && (
            <View>
              <Text style={styles.sectionLabel}>{t('readingText.judgmentLabel')}</Text>
              <Text style={styles.sectionExplain}>{t('readingText.judgmentExplain')}</Text>
              <View style={styles.textCard}>
                <Text style={styles.textCardLabel}>{t('readingText.theJudgment')}</Text>
                <Text style={styles.textCardContent}>{hexData?.judgment || '—'}</Text>
              </View>
            </View>
          )}

          {currentSection === 'image' && (
            <View>
              <Text style={styles.sectionLabel}>{t('readingText.imageLabel')}</Text>
              <Text style={styles.sectionExplain}>{t('readingText.imageExplain')}</Text>
              <View style={styles.textCard}>
                <Text style={styles.textCardLabel}>{t('readingText.theImage')}</Text>
                <Text style={styles.textCardContent}>{hexData?.image || '—'}</Text>
              </View>
            </View>
          )}

          {currentSection === 'lines' && (
            <View>
              <Text style={styles.sectionLabel}>{t('readingText.linesLabel')}</Text>
              <Text style={styles.sectionExplain}>{t('readingText.linesExplain')}</Text>
              {hexData?.lines && Object.entries(hexData.lines)
                .sort(([a], [b]) => Number(a) - Number(b))
                .slice(0, 3) // Show first 3 lines to keep it digestible
                .map(([num, line]) => (
                  <View key={num} style={styles.lineCard}>
                    <Text style={styles.lineCardNumber}>{t('readingText.lineN', { n: num })}</Text>
                    <Text style={styles.lineCardText}>{(line as any).text}</Text>
                  </View>
                ))}
              <Text style={styles.linesNote}>{t('readingText.linesNote')}</Text>
            </View>
          )}

          {currentSection === 'summary' && (
            <View>
              <Text style={styles.sectionLabel}>{t('readingText.summaryLabel')}</Text>
              <Text style={styles.sectionBody}>{t('readingText.summaryBody')}</Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Next button */}
      <View style={styles.bottomBar}>
        <Text style={styles.stepCounter}>{currentStep} / {totalSteps}</Text>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
          <Text style={styles.nextButtonText}>{t('readingText.next')}</Text>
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
    topSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    progressBarBg: {
      height: 3,
      backgroundColor: theme.colors.gray900,
      marginHorizontal: theme.spacing.default,
      borderRadius: 2,
    },
    progressBarFill: {
      height: 3,
      backgroundColor: theme.colors.etherealIndigo,
      borderRadius: 2,
    },
    sectionContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.relaxed,
      paddingBottom: theme.spacing.vast,
    },
    hexHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.default,
      marginBottom: theme.spacing.relaxed,
      paddingBottom: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    hexHeaderInfo: { flex: 1 },
    hexHeaderNumber: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    hexHeaderChinese: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldMuted,
      marginTop: 2,
    },
    sectionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.etherealIndigo,
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
      marginBottom: theme.spacing.compact,
    },
    sectionExplain: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      lineHeight: 22,
      marginBottom: theme.spacing.default,
    },
    sectionBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 26,
    },
    textCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
    },
    textCardLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldMuted,
      letterSpacing: theme.typography.letterSpacing.wider,
      marginBottom: theme.spacing.compact,
    },
    textCardContent: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      lineHeight: 26,
    },
    lineCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.compact,
    },
    lineCardNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldMuted,
      marginBottom: theme.spacing.tight,
    },
    lineCardText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    linesNote: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,

      color: theme.colors.textTertiary,
      marginTop: theme.spacing.compact,
    },
    // Bottom
    bottomBar: {
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
      paddingBottom: theme.spacing.relaxed,
    },
    stepCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    nextButton: {
      backgroundColor: theme.colors.etherealIndigo,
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
    // Finished
    finishedContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.relaxed,
    },
    finishedCard: { alignItems: 'center', marginBottom: theme.spacing.spacious },
    finishedEmoji: { fontSize: 48, marginBottom: theme.spacing.default },
    finishedTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.compact,
    },
    finishedBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 26,
    },
    completeButton: {
      backgroundColor: theme.colors.etherealIndigo,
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
