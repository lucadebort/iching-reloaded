/**
 * Sage Reading Screen — Immersive horizontal pager for a single sage's quotes.
 * Each page: large quote, source, context, optional reflection prompt.
 * Ethereal portrait dissolves behind the quote.
 */

import React, { useMemo, useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
  Share,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList, RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { SAGE_DEFS, SAGE_PORTRAITS, type SageReading, type SageDef } from './sagesData';

// ────────────────────────────────
// Large Ethereal Portrait (header)
// ────────────────────────────────

function LargePortrait({
  sageId,
  accentColor,
}: {
  sageId: string;
  accentColor: string;
}) {
  const SIZE = 280;
  const portrait = SAGE_PORTRAITS[sageId];

  return (
    <View style={{ width: '100%', height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {portrait && (
        <Image
          source={portrait}
          style={{
            width: SIZE,
            height: SIZE,
            tintColor: accentColor,
            opacity: 0.65,
          }}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

// ────────────────────────────────
// Reading Page Component
// ────────────────────────────────

function ReadingPage({
  reading,
  sage,
  pageIndex,
  totalPages,
  width,
  theme,
  accentColor,
  onShare,
}: {
  reading: SageReading;
  sage: SageDef;
  pageIndex: number;
  totalPages: number;
  width: number;
  theme: ReturnType<typeof import('../../../design/theme').createTheme>;
  accentColor: string;
  onShare: () => void;
}) {
  const { t } = useTranslation();
  const styles = useMemo(() => pageStyles(theme, accentColor, width), [theme, accentColor, width]);

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.pageScroll}
        contentContainerStyle={styles.pageScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* The Quote — the heart of the page */}
        <Animated.View entering={FadeIn.duration(600)} style={styles.quoteContainer}>
          <Text style={styles.quoteText}>
            <Text style={styles.quoteMark}>{'\u201C'}</Text>
            {reading.quote}
            <Text style={styles.quoteMark}>{'\u201D'}</Text>
          </Text>
        </Animated.View>

        {/* Source */}
        <Animated.Text entering={FadeIn.duration(400).delay(100)} style={styles.source}>
          {'\u2014 '}{reading.source}
        </Animated.Text>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
        </View>

        {/* Context */}
        <Animated.Text entering={FadeInUp.duration(400).delay(200)} style={styles.context}>
          {reading.context}
        </Animated.Text>

        {/* Reflection prompt (if present) */}
        {reading.reflection && (
          <Animated.View entering={FadeInUp.duration(400).delay(300)} style={styles.reflectionBox}>
            <Text style={styles.reflectionLabel}>{t('sages.reflect')}</Text>
            <Text style={styles.reflectionText}>{reading.reflection}</Text>
          </Animated.View>
        )}

        {/* Share button */}
        <Animated.View entering={FadeIn.duration(300).delay(400)} style={styles.shareRow}>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={() => {
              haptics.selection();
              onShare();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.shareButtonText}>{t('sages.shareThisWisdom')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const pageStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  accentColor: string,
  width: number,
) =>
  StyleSheet.create({
    page: {
      width,
      flex: 1,
    },
    pageScroll: {
      flex: 1,
    },
    pageScrollContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: 150,
      paddingBottom: 40,
    },
    quoteContainer: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing.compact,
    },
    quoteText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,

      color: theme.colors.textPrimary,
      textAlign: 'center',
      lineHeight: 30,
    },
    quoteMark: {
      fontSize: 28,
      color: accentColor,
      opacity: 0.4,
    },
    source: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: accentColor,
      textAlign: 'center',
      marginTop: theme.spacing.default,
      opacity: 0.8,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.spacious,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.goldDark,
      opacity: 0.2,
    },
    context: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 24,
      textAlign: 'left',
    },
    reflectionBox: {
      marginTop: theme.spacing.relaxed,
      paddingLeft: theme.spacing.default,
      borderLeftWidth: 2,
      borderLeftColor: accentColor,
      opacity: 0.85,
    },
    reflectionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: accentColor,
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: theme.spacing.tight,
    },
    reflectionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      lineHeight: 22,
    },
    shareRow: {
      alignItems: 'center',
      marginTop: theme.spacing.spacious,
    },
    shareButton: {
      borderWidth: 1,
      borderColor: theme.colors.goldDark,
      borderRadius: theme.radius.medium,
      paddingVertical: 10,
      paddingHorizontal: theme.spacing.relaxed,
      opacity: 0.6,
    },
    shareButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldMuted,
    },
  });

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

type SageReadingRoute = RouteProp<RootStackParamList, 'SageReading'>;

/** Convert reading ID to i18n key prefix: 'confucius-1' → 'confucius1' */
function readingKeyPrefix(id: string): string {
  return id.replace('-', '');
}

export default function SageReadingScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<SageReadingRoute>();
  const { width } = useWindowDimensions();

  const sageDef = SAGE_DEFS.find((s) => s.id === route.params.sageId);
  if (!sageDef) return null;

  const accentColor =
    (theme.colors as Record<string, string>)[sageDef.accent] || theme.colors.goldPrimary;

  // Resolve readings from i18n
  const readings: SageReading[] = useMemo(() =>
    sageDef.readingDefs.map((def) => {
      const key = readingKeyPrefix(def.id);
      return {
        id: def.id,
        quote: t(`sages.${key}Quote` as any),
        source: t(`sages.${key}Source` as any),
        context: t(`sages.${key}Context` as any),
        reflection: def.hasReflection ? t(`sages.${key}Reflection` as any) : undefined,
      };
    }), [sageDef, t]);

  const [currentPage, setCurrentPage] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const styles = useMemo(() => createStyles(theme, accentColor), [theme, accentColor]);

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

  const handleShare = useCallback(
    async (reading: SageReading) => {
      try {
        await Share.share({
          message: `\u201C${reading.quote}\u201D\n\n\u2014 ${reading.source}\n\nFrom I Ching Oracle`,
        });
      } catch {
        // User cancelled
      }
    },
    [],
  );

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    const readCount = currentPage + 1; // At minimum, they've seen pages 0..currentPage
    const scorePercent = Math.round((readCount / readings.length) * 100);
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 5, 'sages', Math.max(scorePercent, 30));
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [currentPage, readings.length, navigation]);

  const renderReading = useCallback(
    ({ item, index }: { item: SageReading; index: number }) => (
      <ReadingPage
        reading={item}
        sage={sageDef}
        pageIndex={index}
        totalPages={readings.length}
        width={width}
        theme={theme}
        accentColor={accentColor}
        onShare={() => handleShare(item)}
      />
    ),
    [sageDef, readings.length, width, theme, accentColor, handleShare],
  );

  const isLastPage = currentPage === readings.length - 1;

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.sageName}>{t(`sages.${sageDef.id}Name` as any)}</Text>
          <Text style={styles.sageDates}>{t(`sages.${sageDef.id}Dates` as any)}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* Fixed portrait behind the pager */}
      <View style={styles.portraitFixed}>
        <LargePortrait sageId={sageDef.id} accentColor={accentColor} />
      </View>

      {/* Horizontal pager */}
      <FlatList
        ref={flatListRef}
        data={readings}
        renderItem={renderReading}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePageChange}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
      />

      {/* Bottom bar: dots + complete */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.bottomBar}>
        {/* Page dots */}
        <View style={styles.dotsRow}>
          {readings.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === currentPage && { backgroundColor: accentColor, opacity: 1 },
              ]}
            />
          ))}
        </View>
        <Text style={styles.pageCounter}>
          {currentPage + 1} / {readings.length}
        </Text>

        {/* Complete button — visible on last page */}
        {isLastPage && (
          <Animated.View entering={FadeIn.duration(300)}>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
              activeOpacity={0.8}
            >
              <Text style={styles.completeButtonText}>{t('sages.complete')}</Text>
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

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  accentColor: string,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    portraitFixed: {
      position: 'absolute',
      top: 60,
      left: 0,
      right: 0,
      alignItems: 'center',
      zIndex: 0,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
      zIndex: 1,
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
    sageName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    sageDates: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textSecondary,
    },

    // Bottom bar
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
    pageCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    completeButton: {
      backgroundColor: accentColor,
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
      color: theme.colors.background,
    },
  });
