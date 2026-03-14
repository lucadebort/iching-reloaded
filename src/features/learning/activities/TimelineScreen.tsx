/**
 * "The Timeline" — Gate V, Activity 1
 * An interactive vertical timeline of the I Ching's five-thousand-year journey.
 * From Fu Xi's trigrams to the digital age.
 */

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';

// ────────────────────────────────
// Timeline Data
// ────────────────────────────────

interface TimelineEvent {
  id: string;
  era: string;
  year: string;
  title: string;
  subtitle: string;
  body: string;
  quote?: { text: string; attribution: string };
}

const EVENT_IDS = ['fuxi', 'kingwen', 'duke', 'confucius', 'han', 'song', 'wilhelm', 'jung', 'today'] as const;

const QUOTE_EVENTS = new Set(['confucius', 'jung']);

// ────────────────────────────────
// Timeline Node Component
// ────────────────────────────────

function TimelineNode({
  event,
  index,
  isLast,
  isExpanded,
  onToggle,
  theme,
}: {
  event: TimelineEvent;
  index: number;
  isLast: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  theme: ReturnType<typeof import('../../../design/theme').createTheme>;
}) {
  const { t } = useTranslation();
  const styles = useMemo(() => nodeStyles(theme, isLast), [theme, isLast]);

  return (
    <Animated.View entering={FadeInDown.duration(400).delay(index * 60)}>
      <View style={styles.row}>
        {/* Timeline spine */}
        <View style={styles.spine}>
          <View style={styles.dot} />
          {!isLast && <View style={styles.line} />}
        </View>

        {/* Content */}
        <TouchableOpacity
          style={styles.content}
          onPress={() => {
            haptics.selection();
            onToggle();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.era}>{event.era}</Text>
          <Text style={styles.year}>{event.year}</Text>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.subtitle}>{event.subtitle}</Text>

          {isExpanded && (
            <Animated.View entering={FadeIn.duration(400)}>
              <View style={styles.divider} />
              <Text style={styles.body}>{event.body}</Text>

              {event.quote && (
                <View style={styles.quoteBox}>
                  <Text style={styles.quoteText}>
                    {'\u201C'}{event.quote.text}{'\u201D'}
                  </Text>
                  <Text style={styles.quoteAttribution}>
                    {'\u2014 '}{event.quote.attribution}
                  </Text>
                </View>
              )}
            </Animated.View>
          )}

          <Text style={styles.expandHint}>
            {isExpanded ? t('timeline.tapToClose') : t('timeline.tapToRead')}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const nodeStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  isLast: boolean,
) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      paddingRight: theme.spacing.relaxed,
    },
    spine: {
      width: 28,
      alignItems: 'center',
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.goldPrimary,
      marginTop: 4,
    },
    line: {
      width: 1,
      flex: 1,
      backgroundColor: theme.colors.goldDark,
      opacity: 0.3,
    },
    content: {
      flex: 1,
      paddingBottom: isLast ? 0 : theme.spacing.relaxed,
    },
    era: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.widest,
      textTransform: 'uppercase',
      marginBottom: 2,
    },
    year: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
      marginBottom: theme.spacing.compact,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.default,
      opacity: 0.5,
    },
    body: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    quoteBox: {
      marginTop: theme.spacing.default,
      paddingLeft: theme.spacing.default,
      borderLeftWidth: 2,
      borderLeftColor: theme.colors.goldPrimary,
      opacity: 0.85,
    },
    quoteText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      lineHeight: 22,
      marginBottom: theme.spacing.compact,
    },
    quoteAttribution: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    expandHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      marginTop: theme.spacing.compact,
      opacity: 0.6,
    },
  });

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function TimelineScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [hasScrolledToEnd, setHasScrolledToEnd] = useState(false);

  const styles = useMemo(() => createStyles(theme), [theme]);

  // Build events from i18n
  const events: TimelineEvent[] = useMemo(() =>
    EVENT_IDS.map((id) => ({
      id,
      era: t(`timeline.${id}Era`),
      year: t(`timeline.${id}Year`),
      title: t(`timeline.${id}Title`),
      subtitle: t(`timeline.${id}Subtitle`),
      body: t(`timeline.${id}Body`),
      ...(QUOTE_EVENTS.has(id) ? {
        quote: {
          text: t(`timeline.${id}Quote`),
          attribution: t(`timeline.${id}Attribution`),
        },
      } : {}),
    })),
  [t]);

  const toggleEvent = useCallback((id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const hasCompletedRef = useRef(false);

  const handleScroll = useCallback((e: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const isNearEnd = contentOffset.y + layoutMeasurement.height >= contentSize.height - 100;
    if (isNearEnd && !hasScrolledToEnd) {
      setHasScrolledToEnd(true);
    }
  }, [hasScrolledToEnd]);

  // Auto-complete when user scrolls to end
  useEffect(() => {
    if (hasScrolledToEnd && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      const readCount = Object.values(expanded).filter(Boolean).length;
      const scorePercent = Math.round((readCount / EVENT_IDS.length) * 100);
      (async () => {
        try {
          const progress = await getGateProgress();
          const updated = completeActivity(progress, 5, 'timeline', Math.max(scorePercent, 50));
          await saveGateProgress(updated);
        } catch {
          // Non-fatal
        }
      })();
    }
  }, [hasScrolledToEnd, expanded]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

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
          <Text style={styles.topTitle}>{t('timeline.title')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <Text style={styles.bodyLabel}>{t('timeline.subtitle')}</Text>

        <Text style={styles.intro}>
          {t('timeline.intro')}
        </Text>

        {/* Timeline */}
        <View style={styles.timeline}>
          {events.map((event, index) => (
            <TimelineNode
              key={event.id}
              event={event}
              index={index}
              isLast={index === EVENT_IDS.length - 1}
              isExpanded={!!expanded[event.id]}
              onToggle={() => toggleEvent(event.id)}
              theme={theme}
            />
          ))}
        </View>

        {/* End flourish + complete button */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.endSection}>
          <Text style={styles.endText}>
            {t('timeline.endText')}
          </Text>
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
    topBarCenter: { flex: 1, alignItems: 'center' },
    topTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: theme.spacing.vast,
    },
    bodyLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      textTransform: 'uppercase',
      textAlign: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.relaxed,
      marginBottom: theme.spacing.compact,
    },
    intro: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
      lineHeight: 26,
      paddingHorizontal: theme.spacing.relaxed,
      marginBottom: theme.spacing.relaxed,
    },
    // Timeline
    timeline: {
      paddingLeft: theme.spacing.compact,
    },

    // End section
    endSection: {
      alignItems: 'center',
      paddingTop: theme.spacing.spacious,
      paddingHorizontal: theme.spacing.relaxed,
    },
    endText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.goldMuted,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
    },
  });
