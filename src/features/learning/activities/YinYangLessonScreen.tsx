/**
 * "The Two Forces" — Gate I, Activity 1
 * An interactive contemplative lesson on yin and yang.
 * Horizontal paging carousel with large visuals and poetic text.
 */

import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  type ViewToken,
} from 'react-native';
import Animated, { FadeIn, FadeInUp, FadeOut } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';

// ────────────────────────────────
// Lesson Data
// ────────────────────────────────

interface LessonPage {
  id: string;
  visual: 'tao' | 'yang' | 'yin' | 'dance' | 'language' | 'complete';
  title: string;
  body: string;
}

const PAGE_KEYS = ['tao', 'yang', 'yin', 'dance', 'language', 'complete'] as const;

function getPages(t: (key: string) => string): LessonPage[] {
  return PAGE_KEYS.map((key) => ({
    id: key,
    visual: key,
    title: t(`yinYangLesson.pages.${key}.title`),
    body: t(`yinYangLesson.pages.${key}.body`),
  }));
}

// ────────────────────────────────
// Visual Components
// ────────────────────────────────

function YangLine({ color, width = 100 }: { color: string; width?: number }) {
  return (
    <View
      style={{
        width,
        height: 4,
        backgroundColor: color,
        borderRadius: 2,
      }}
    />
  );
}

function YinLine({ color, width = 100 }: { color: string; width?: number }) {
  const segmentWidth = (width - 12) / 2;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', width }}>
      <View
        style={{
          width: segmentWidth,
          height: 4,
          backgroundColor: color,
          borderRadius: 2,
        }}
      />
      <View style={{ width: 12 }} />
      <View
        style={{
          width: segmentWidth,
          height: 4,
          backgroundColor: color,
          borderRadius: 2,
        }}
      />
    </View>
  );
}

/** Animated dance visual — lines swap between yin and yang every 2.5s */
function DanceVisual({ theme }: { theme: ReturnType<typeof import('../../../design/theme').createTheme> }) {
  const gold = theme.colors.goldPrimary;
  const muted = theme.colors.goldMuted;
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSwapped(s => !s), 2500);
    return () => clearInterval(timer);
  }, []);

  // 4 lines alternate yang/yin, then swap
  const lines: LineVisualType[] = swapped
    ? ['yin', 'yang', 'yin', 'yang']
    : ['yang', 'yin', 'yang', 'yin'];

  return (
    <View style={visualStyles.container}>
      {lines.map((type, i) => (
        <React.Fragment key={i}>
          {i > 0 && <View style={{ height: 16 }} />}
          <Animated.View entering={FadeIn.duration(500)} exiting={FadeOut.duration(400)} key={`${type}-${i}-${swapped}`}>
            {type === 'yang'
              ? <YangLine color={gold} width={120} />
              : <YinLine color={muted} width={120} />}
          </Animated.View>
        </React.Fragment>
      ))}
    </View>
  );
}

type LineVisualType = 'yang' | 'yin';

function PageVisual({ visual, theme }: { visual: LessonPage['visual']; theme: ReturnType<typeof import('../../../design/theme').createTheme> }) {
  const { t } = useTranslation();
  const gold = theme.colors.goldPrimary;
  const muted = theme.colors.goldMuted;
  const dark = theme.colors.goldDark;

  switch (visual) {
    case 'tao':
      return (
        <View style={visualStyles.container}>
          <Text style={[visualStyles.largeCharacter, { color: gold, fontFamily: theme.typography.fontFamily.serif }]}>
            {'\u9053'}
          </Text>
          <Text style={[visualStyles.characterLabel, { color: dark, fontFamily: theme.typography.fontFamily.sans }]}>
            {t('yinYangLesson.daoTheWay')}
          </Text>
        </View>
      );

    case 'yang':
      return (
        <View style={visualStyles.container}>
          <YangLine color={gold} width={140} />
          <View style={{ height: 24 }} />
          <Text style={[visualStyles.lineLabel, { color: muted, fontFamily: theme.typography.fontFamily.sans }]}>
            {t('yinYangLesson.theUnbrokenLine')}
          </Text>
        </View>
      );

    case 'yin':
      return (
        <View style={visualStyles.container}>
          <YinLine color={gold} width={140} />
          <View style={{ height: 24 }} />
          <Text style={[visualStyles.lineLabel, { color: muted, fontFamily: theme.typography.fontFamily.sans }]}>
            {t('yinYangLesson.theBrokenLine')}
          </Text>
        </View>
      );

    case 'dance':
      return <DanceVisual theme={theme} />;

    case 'language':
      return (
        <View style={visualStyles.container}>
          <View style={visualStyles.labeledLine}>
            <YangLine color={gold} width={120} />
            <Text style={[visualStyles.centeredLabel, { color: dark, fontFamily: theme.typography.fontFamily.sans }]}>{t('common.yang')}</Text>
          </View>
          <View style={{ height: 32 }} />
          <View style={visualStyles.labeledLine}>
            <YinLine color={gold} width={120} />
            <Text style={[visualStyles.centeredLabel, { color: dark, fontFamily: theme.typography.fontFamily.sans }]}>{t('common.yin')}</Text>
          </View>
        </View>
      );

    case 'complete':
      return (
        <View style={visualStyles.container}>
          <Text style={[visualStyles.diamond, { color: gold }]}>{'\u262F\uFE0E'}</Text>
        </View>
      );

    default:
      return null;
  }
}

const visualStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 160,
  },
  largeCharacter: {
    fontSize: 80,
    lineHeight: 96,
  },
  characterLabel: {
    fontSize: 12,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: 16,
  },
  lineLabel: {
    fontSize: 11,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  labeledLine: {
    alignItems: 'center',
    gap: 10,
  },
  centeredLabel: {
    fontSize: 11,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  diamond: {
    fontSize: 40,
  },
});

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function YinYangLessonScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [completing, setCompleting] = useState(false);
  const PAGES = useMemo(() => getPages(t), [t]);

  const styles = useMemo(() => createStyles(theme, screenWidth), [theme, screenWidth]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentPage(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const goToNext = useCallback(() => {
    if (currentPage < PAGES.length - 1) {
      haptics.selection();
      flatListRef.current?.scrollToIndex({ index: currentPage + 1, animated: true });
    }
  }, [currentPage]);

  const handleComplete = useCallback(async () => {
    if (completing) return;
    setCompleting(true);
    haptics.ritual();

    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 1, 'two-forces', 100);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal — progress will sync next time
    }

    navigation.goBack();
  }, [completing, navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const isLastPage = currentPage === PAGES.length - 1;

  const renderPage = useCallback(({ item }: { item: LessonPage }) => (
    <View style={[styles.page, { width: screenWidth }]}>
      <View style={styles.pageContent}>
        <Animated.View entering={FadeIn.duration(600)}>
          <PageVisual visual={item.visual} theme={theme} />
        </Animated.View>

        <View style={styles.textContent}>
          <Text style={styles.pageTitle}>{item.title}</Text>

          <Text style={styles.pageBody}>{item.body}</Text>
        </View>
      </View>
    </View>
  ), [screenWidth, styles, theme]);

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      {/* Back button */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.pageCounter}>
            {currentPage + 1} / {PAGES.length}
          </Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* Lesson pages */}
      <FlatList
        ref={flatListRef}
        data={PAGES}
        keyExtractor={(item) => item.id}
        renderItem={renderPage}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
      />

      {/* Swipe hint on first page */}
      {currentPage === 0 && (
        <Animated.View entering={FadeIn.duration(800).delay(1500)} exiting={FadeOut.duration(400)} style={styles.swipeHint}>
          <Text style={styles.swipeHintText}>{t('yinYangLesson.swipeToBegin')}</Text>
        </Animated.View>
      )}

      {/* Bottom controls */}
      <View style={styles.bottomBar}>
        {/* Page dots */}
        <View style={styles.dots}>
          {PAGES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === currentPage && styles.dotActive,
                i < currentPage && styles.dotCompleted,
              ]}
            />
          ))}
        </View>

        {/* Action button */}
        <TouchableOpacity
          style={[styles.actionButton, isLastPage && styles.actionButtonComplete]}
          onPress={isLastPage ? handleComplete : goToNext}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionButtonText, isLastPage && styles.actionButtonTextComplete]}>
            {isLastPage ? t('yinYangLesson.completeLesson') : t('common.continue')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  screenWidth: number,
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
    pageCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    page: {
      flex: 1,
      justifyContent: 'center',
    },
    pageContent: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.relaxed + theme.spacing.compact,
      paddingBottom: 40,
    },
    textContent: {
      marginTop: theme.spacing.spacious,
    },
    pageTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      textAlign: 'center',
    },
    miniDivider: {
      alignItems: 'center',
      marginVertical: theme.spacing.default,
    },
    miniDividerLine: {
      width: 32,
      height: 1,
      backgroundColor: theme.colors.goldDark,
      opacity: 0.5,
    },
    pageBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 26,
      textAlign: 'center',
    },
    bottomBar: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.relaxed,
      paddingTop: theme.spacing.default,
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
      marginBottom: theme.spacing.default,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.gray700,
    },
    dotActive: {
      backgroundColor: theme.colors.goldPrimary,
      width: 20,
      borderRadius: 3,
    },
    dotCompleted: {
      backgroundColor: theme.colors.goldDark,
    },
    actionButton: {
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.goldDark,
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      alignItems: 'center',
    },
    actionButtonComplete: {
      backgroundColor: theme.colors.goldPrimary,
      borderColor: theme.colors.goldPrimary,
    },
    actionButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    actionButtonTextComplete: {
      color: theme.colors.background,
    },
    swipeHint: {
      alignItems: 'center',
      paddingBottom: theme.spacing.compact,
    },
    swipeHintText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.wide,
      opacity: 0.7,
    },
  });
