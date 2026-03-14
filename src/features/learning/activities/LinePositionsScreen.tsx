/**
 * "Line Positions" — Gate IV, Activity 2
 * Learn the symbolic meaning of each of the 6 line positions.
 * Scrollable lesson with interactive hexagram highlighting.
 */

import React, { useState, useMemo, useCallback, useRef } from 'react';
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
// Position Data
// ────────────────────────────────

interface PositionInfo {
  number: number;
  name: string;
  subtitle: string;
  trigram: string;
  body: string;
  principle: string;
}

function getPositions(t: (key: string) => string): PositionInfo[] {
  return [1, 2, 3, 4, 5, 6].map((n) => ({
    number: n,
    name: t(`linePositions.positions.${n}.name`),
    subtitle: t(`linePositions.positions.${n}.subtitle`),
    trigram: t(`linePositions.positions.${n}.trigram`),
    body: t(`linePositions.positions.${n}.body`),
    principle: t(`linePositions.positions.${n}.principle`),
  }));
}

// ────────────────────────────────
// Sample hexagram for visualization
// ────────────────────────────────

const SAMPLE_LINES: boolean[] = [true, false, true, false, true, true]; // A mixed hexagram

function PositionLine({
  isYang,
  width = 120,
  color,
  highlighted,
}: {
  isYang: boolean;
  width?: number;
  color: string;
  highlighted?: boolean;
}) {
  const opacity = highlighted ? 1 : 0.3;
  if (isYang) {
    return (
      <View style={{ width, height: 6, backgroundColor: color, borderRadius: 3, opacity }} />
    );
  }
  const segment = (width - 16) / 2;
  return (
    <View style={{ flexDirection: 'row', width, opacity }}>
      <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
      <View style={{ width: 16 }} />
      <View style={{ width: segment, height: 6, backgroundColor: color, borderRadius: 3 }} />
    </View>
  );
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function LinePositionsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();

  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [readPositions, setReadPositions] = useState<Set<number>>(new Set());
  const hasCompletedRef = useRef(false);

  const styles = useMemo(() => createStyles(theme), [theme]);
  const POSITIONS = useMemo(() => getPositions(t), [t]);

  const handlePositionPress = useCallback((position: number) => {
    haptics.selection();
    setHighlightedLine(prev => prev === position ? null : position);

    setReadPositions(prev => {
      const newRead = new Set(prev);
      newRead.add(position);

      // Auto-complete when all 6 positions read
      if (newRead.size >= 6 && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        (async () => {
          try {
            const progress = await getGateProgress();
            const updated = completeActivity(progress, 4, 'line-positions', 85);
            await saveGateProgress(updated);
          } catch {
            // Non-fatal
          }
        })();
      }

      return newRead;
    });
  }, []);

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
          accessibilityLabel={t('accessibility.goBack')}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('linePositions.title')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.bodyLabel}>{t('linePositions.subtitle')}</Text>

        <Text style={styles.intro}>
          {t('linePositions.intro')}
        </Text>

        {/* Mini hexagram with interactive lines */}
        <View style={styles.hexagramPreview}>
          {[...SAMPLE_LINES].reverse().map((isYang, reverseIndex) => {
            const lineIndex = SAMPLE_LINES.length - reverseIndex; // 1-indexed
            const isHighlighted = highlightedLine === lineIndex;
            return (
              <TouchableOpacity
                key={reverseIndex}
                style={styles.previewLineRow}
                onPress={() => handlePositionPress(lineIndex)}
                activeOpacity={0.7}
              >
                <Text style={[styles.previewLineNumber, isHighlighted && styles.previewLineNumberActive]}>
                  {lineIndex}
                </Text>
                <PositionLine
                  isYang={isYang}
                  color={isHighlighted ? theme.colors.goldPrimary : theme.colors.goldMuted}
                  highlighted={isHighlighted}
                  width={140}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.tapHint}>{t('linePositions.tapHint')}</Text>

        {/* Position Cards */}
        {POSITIONS.map((position, index) => {
          const isExpanded = highlightedLine === position.number;
          const isRead = readPositions.has(position.number);

          return (
            <Animated.View
              key={position.number}
              entering={FadeInDown.duration(400).delay(index * 60)}
            >
              <TouchableOpacity
                style={[
                  styles.positionCard,
                  isExpanded && styles.positionCardActive,
                ]}
                onPress={() => handlePositionPress(position.number)}
                activeOpacity={0.8}
              >
                <View style={styles.positionHeader}>
                  <View style={styles.positionNumberContainer}>
                    <Text style={[
                      styles.positionNumber,
                      isExpanded && styles.positionNumberActive,
                    ]}>
                      {position.number}
                    </Text>
                  </View>
                  <View style={styles.positionTitleContainer}>
                    <Text style={[
                      styles.positionName,
                      isExpanded && styles.positionNameActive,
                    ]}>
                      {position.name}
                    </Text>
                    <Text style={styles.positionSubtitle}>{position.subtitle}</Text>
                  </View>
                  {isRead && (
                    <Text style={styles.checkmark}>{'\u2713'}</Text>
                  )}
                </View>

                {isExpanded && (
                  <Animated.View entering={FadeIn.duration(300)}>
                    <Text style={styles.positionTrigram}>{position.trigram}</Text>
                    <Text style={styles.positionBody}>{position.body}</Text>
                    <View style={styles.principleBox}>
                      <Text style={styles.principleLabel}>{t('linePositions.principle')}</Text>
                      <Text style={styles.principleText}>{position.principle}</Text>
                    </View>
                  </Animated.View>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        {/* Completion message */}
        {readPositions.size >= 6 && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.completionSection}>
            <Text style={styles.completionText}>
              {t('linePositions.completionText')}
            </Text>
          </Animated.View>
        )}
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
      textAlign: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      marginBottom: theme.spacing.compact,
    },

    // Hexagram preview
    hexagramPreview: {
      alignItems: 'center',
      gap: 9,
      marginTop: theme.spacing.relaxed,
    },
    previewLineRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    previewLineNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      width: 16,
      textAlign: 'right',
    },
    previewLineNumberActive: {
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    tapHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.compact,
      marginBottom: theme.spacing.relaxed,
      opacity: 0.6,
    },

    // Position cards
    positionCard: {
      marginHorizontal: theme.spacing.default,
      marginBottom: theme.spacing.compact,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
    },
    positionCardActive: {
      borderColor: theme.colors.goldPrimary,
      backgroundColor: 'rgba(212, 175, 55, 0.04)',
    },
    positionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    positionNumberContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    positionNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textTertiary,
    },
    positionNumberActive: {
      color: theme.colors.goldPrimary,
    },
    positionTitleContainer: {
      flex: 1,
    },
    positionName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    positionNameActive: {
      color: theme.colors.goldPrimary,
    },
    positionSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.widest,
      marginTop: 1,
    },
    checkmark: {
      fontSize: 16,
      color: theme.colors.success,
      marginLeft: 8,
    },
    positionTrigram: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      marginTop: theme.spacing.default,
      marginBottom: theme.spacing.compact,
    },
    positionBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    principleBox: {
      marginTop: theme.spacing.default,
      paddingLeft: theme.spacing.default,
      borderLeftWidth: 2,
      borderLeftColor: theme.colors.goldPrimary,
    },
    principleLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: 4,
    },
    principleText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.goldMuted,
      lineHeight: 20,
    },

    // Completion
    completionSection: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
    },
    completionText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.goldMuted,
      textAlign: 'center',
      lineHeight: 26,
    },
  });
