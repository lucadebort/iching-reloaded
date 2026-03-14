import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';
import { generatePulseInsight } from './pulseInsightGenerator';
import type { InsightStats } from './CommunityScreen';

interface Hexagram {
  number: number;
  symbol: string;
  chinese: string;
  pinyin: string;
  name: string;
  percentage: number;
}

interface PulseScreenProps {
  route: {
    params: {
      stats: InsightStats;
    };
  };
}

export default function PulseScreen({ route }: PulseScreenProps) {
  const navigation = useNavigation();
  const { theme: dynamicTheme } = useTheme();
  const { stats } = route.params;
  const [showMoreHexagrams, setShowMoreHexagrams] = useState(false);

  // Generate hexagram data
  const hexagrams: Hexagram[] = useMemo(() => {
    const allHexagrams = [
      { number: 11, symbol: '䷊', chinese: '泰', pinyin: 'Tài', name: 'Peace' },
      { number: 1, symbol: '䷀', chinese: '乾', pinyin: 'Qián', name: 'The Creative' },
      { number: 14, symbol: '䷍', chinese: '大有', pinyin: 'Dà Yǒu', name: 'Great Possession' },
      { number: 34, symbol: '䷡', chinese: '大壮', pinyin: 'Dà Zhuàng', name: 'Great Power' },
      { number: 43, symbol: '䷪', chinese: '夬', pinyin: 'Guài', name: 'Breakthrough' },
      { number: 5, symbol: '䷄', chinese: '需', pinyin: 'Xū', name: 'Waiting' },
    ];

    // Generate realistic percentages that add up to ~60%
    const percentages = [18.2, 12.5, 9.3, 8.1, 7.4, 6.2];

    return allHexagrams.map((hex, i) => ({
      ...hex,
      percentage: percentages[i],
    }));
  }, []);

  const topHexagram = hexagrams[0];
  const otherHexagrams = hexagrams.slice(1);

  // Find the ACTUAL dominant trigram (highest percentage in distribution)
  const actualDominantTrigram = useMemo(() => {
    const sorted = [...stats.trigramDistribution].sort((a, b) => b.percentage - a.percentage);
    return sorted[0];
  }, [stats.trigramDistribution]);

  // Generate pulse insight using the ACTUAL dominant trigram from data
  const pulseInsight = useMemo(() => {
    if (!actualDominantTrigram || !stats.timestamp) return null;

    return generatePulseInsight({
      yinYangRatio: stats.yinYangRatio,
      fieldVibration: stats.fieldVibration,
      dominantTrigram: actualDominantTrigram, // Use actual data, not random choice
      topic: stats.popularTopic,
      timestamp: stats.timestamp,
    });
  }, [stats, actualDominantTrigram]);

  // Dominant trigram name for visual feedback
  const dominantTrigramName = actualDominantTrigram?.name;

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  // Create styles with dynamic theme
  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>The Pulse</Text>
          <Text style={styles.subtitle}>SYNCHRONICITY · COLLECTIVE · PRESENCE</Text>
        </View>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.description}>
          A living snapshot of humanity's unconscious patterns, drawn from the collective field
        </Text>

        {/* Pulse Insight - The "So What?" */}
        {pulseInsight && (
          <View style={styles.insightCard}>
            <Text style={styles.insightText}>{pulseInsight}</Text>
          </View>
        )}

        {/* The Collective - Centered */}
        <View style={styles.collectiveSection}>
          <View style={styles.collectiveHeader}>
            <Ionicons name="people-outline" size={20} color={dynamicTheme.colors.goldPrimary} />
            <Text style={styles.collectiveLabel}>The Collective</Text>
          </View>
          <Text style={styles.collectiveValue}>{stats.activeSouls}</Text>
          <Text style={styles.collectiveSubtext}>consciousnesses in flux</Text>
        </View>

        {/* The Day's Resonance - No outer card */}
        <View style={styles.resonanceSection}>
          <View style={styles.resonanceSectionHeader}>
            <Ionicons name="analytics-outline" size={18} color={dynamicTheme.colors.goldPrimary} />
            <Text style={styles.resonanceSectionLabel}>The Day's Resonance</Text>
          </View>
          <Text style={styles.resonanceSubtext}>
            The archetype humanity is drawn to today
          </Text>

          <View style={styles.resonanceCard}>
            <View style={styles.hexagramRow}>
              <Text style={styles.hexagramSymbol}>{topHexagram.symbol}</Text>
              <View style={styles.hexagramInfo}>
                <Text style={styles.hexagramMain}>
                  {topHexagram.number} · {topHexagram.name}
                </Text>
                <Text style={styles.hexagramMeta}>
                  {topHexagram.chinese} · {topHexagram.pinyin}
                </Text>
              </View>
              <Text style={styles.hexagramPercentage}>{topHexagram.percentage.toFixed(1)}%</Text>
            </View>
          </View>

          {!showMoreHexagrams && (
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => {
                haptics.selection();
                setShowMoreHexagrams(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="See other resonances"
            >
              <Text style={styles.moreButtonText}>See other resonances</Text>
              <Ionicons name="chevron-down" size={16} color={dynamicTheme.colors.textTertiary} />
            </TouchableOpacity>
          )}

          {showMoreHexagrams && (
            <View style={styles.moreHexagrams}>
              {otherHexagrams.map((hex) => (
                <View key={hex.number} style={styles.resonanceCard}>
                  <View style={styles.hexagramRow}>
                    <Text style={styles.hexagramSymbolSmall}>{hex.symbol}</Text>
                    <View style={styles.hexagramInfo}>
                      <Text style={styles.hexagramMainSmall}>
                        {hex.number} · {hex.name}
                      </Text>
                      <Text style={styles.hexagramMetaSmall}>
                        {hex.chinese} · {hex.pinyin}
                      </Text>
                    </View>
                    <Text style={styles.hexagramPercentageSmall}>{hex.percentage.toFixed(1)}%</Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => {
                  haptics.selection();
                  setShowMoreHexagrams(false);
                }}
                accessibilityRole="button"
                accessibilityLabel="Show less"
              >
                <Text style={styles.moreButtonText}>Show less</Text>
                <Ionicons name="chevron-up" size={16} color={dynamicTheme.colors.textTertiary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Trigram Distribution - Full width */}
        <View style={styles.fullWidthCard}>
          <View style={styles.gridCardHeader}>
            <Ionicons name="pie-chart-outline" size={18} color={dynamicTheme.colors.goldPrimary} />
            <Text style={styles.gridLabel}>Trigram Distribution</Text>
          </View>
          <View style={styles.trigramGrid}>
            {/* First row - Heaven, Lake, Fire, Thunder */}
            <View style={styles.trigramRow}>
              {stats.trigramDistribution.slice(0, 4).map((trigram) => {
                const isDominant = trigram.name === dominantTrigramName;
                return (
                  <View key={trigram.name} style={styles.trigramItem}>
                    <Text style={[
                      styles.trigramSymbol,
                      isDominant && styles.trigramSymbolDominant
                    ]}>
                      {trigram.symbol}
                    </Text>
                    <Text style={styles.trigramItemName}>{trigram.name}</Text>
                    <Text style={[
                      styles.trigramItemPercentage,
                      isDominant && styles.trigramPercentageDominant
                    ]}>
                      {trigram.percentage.toFixed(1)}%
                    </Text>
                  </View>
                );
              })}
            </View>
            {/* Second row - Wind, Water, Mountain, Earth */}
            <View style={styles.trigramRow}>
              {stats.trigramDistribution.slice(4, 8).map((trigram) => {
                const isDominant = trigram.name === dominantTrigramName;
                return (
                  <View key={trigram.name} style={styles.trigramItem}>
                    <Text style={[
                      styles.trigramSymbol,
                      isDominant && styles.trigramSymbolDominant
                    ]}>
                      {trigram.symbol}
                    </Text>
                    <Text style={styles.trigramItemName}>{trigram.name}</Text>
                    <Text style={[
                      styles.trigramItemPercentage,
                      isDominant && styles.trigramPercentageDominant
                    ]}>
                      {trigram.percentage.toFixed(1)}%
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Yin/Yang Balance - Full width */}
        <View style={[styles.fullWidthCard, styles.yinYangCard]}>
          <View style={styles.yinYangHeader}>
            <Ionicons name="radio-button-off" size={18} color={dynamicTheme.colors.goldPrimary} />
            <Text style={styles.gridLabel}>Yin/Yang Balance</Text>
          </View>
          <View style={styles.yinYangSplit}>
            <View style={styles.yinSide}>
              <Text style={styles.yinYangSymbol}>⚋</Text>
              <Text style={styles.yinYangLabel}>Yin</Text>
              <Text style={styles.yinYangValue}>{stats.yinYangRatio.toFixed(1)}%</Text>
            </View>
            <View style={styles.yangSide}>
              <Text style={styles.yinYangSymbol}>⚊</Text>
              <Text style={styles.yinYangLabel}>Yang</Text>
              <Text style={styles.yinYangValue}>{(100 - stats.yinYangRatio).toFixed(1)}%</Text>
            </View>
          </View>
        </View>

        {/* Grid Cards - 2 column row */}
        <View style={styles.grid}>
          {/* Shared Tension */}
          <View style={styles.gridCard}>
            <View style={styles.gridCardHeader}>
              <Ionicons name="flash-outline" size={18} color={dynamicTheme.colors.goldPrimary} />
              <Text style={styles.gridLabel}>Shared Tension</Text>
            </View>
            <Text style={styles.gridValue}>{stats.popularTopic}</Text>
          </View>

          {/* Field Vibration */}
          <View style={styles.gridCard}>
            <View style={styles.gridCardHeader}>
              <Ionicons name="pulse-outline" size={18} color={dynamicTheme.colors.goldPrimary} />
              <Text style={styles.gridLabel}>Field Vibration</Text>
            </View>
            <Text style={styles.gridValue}>{stats.fieldVibration.toFixed(1)}%</Text>
            <Text style={styles.gridSubtext}>Energy intensity</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.relaxed,
      paddingBottom: theme.spacing.default,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.tight,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
    },
    closeButton: {
      padding: theme.spacing.tight,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.relaxed,
    },
    description: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontStyle: 'italic',
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyM * 1.6,
      marginBottom: theme.spacing.default,
    },
    insightCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.light),
      padding: theme.spacing.relaxed,
      marginBottom: theme.spacing.spacious,
    },
    insightText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldLight,
      lineHeight: theme.typography.fontSize.bodyM * 1.7,
      fontStyle: 'italic',
    },
    collectiveSection: {
      alignItems: 'center',
      marginBottom: theme.spacing.spacious,
    },
    collectiveHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      marginBottom: theme.spacing.default,
    },
    collectiveLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
    },
    collectiveValue: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.displayXL,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
      marginBottom: theme.spacing.tight,
    },
    collectiveSubtext: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontStyle: 'italic',
      color: theme.colors.textTertiary,
    },
    resonanceSection: {
      marginBottom: theme.spacing.relaxed,
    },
    resonanceSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      marginBottom: theme.spacing.compact,
    },
    resonanceSectionLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
    },
    resonanceSubtext: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      fontStyle: 'italic',
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.default,
    },
    resonanceCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.compact,
    },
    hexagramRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.default,
    },
    hexagramSymbol: {
      fontSize: 48,
      color: theme.colors.goldPrimary,
    },
    hexagramSymbolSmall: {
      fontSize: 36,
      color: theme.colors.goldPrimary,
    },
    hexagramInfo: {
      flex: 1,
    },
    hexagramMain: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldLight,
      fontWeight: theme.typography.fontWeight.semibold,
      marginBottom: 2,
    },
    hexagramMainSmall: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldLight,
      fontWeight: theme.typography.fontWeight.semibold,
      marginBottom: 2,
    },
    hexagramMeta: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },
    hexagramMetaSmall: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
    },
    hexagramPercentage: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    hexagramPercentageSmall: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    moreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.tight,
      paddingVertical: theme.spacing.compact,
    },
    moreButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      fontStyle: 'italic',
    },
    moreHexagrams: {
      marginTop: theme.spacing.compact,
    },
    fullWidthCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
      marginBottom: theme.spacing.default,
    },
    grid: {
      flexDirection: 'row',
      gap: theme.spacing.default,
      marginBottom: theme.spacing.default,
    },
    gridCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
    },
    gridCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      marginBottom: theme.spacing.compact,
    },
    gridLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
    },
    gridValue: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    gridSubtext: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      fontStyle: 'italic',
      color: theme.colors.textTertiary,
      marginTop: theme.spacing.tight,
    },
    trigramGrid: {
      gap: theme.spacing.default,
    },
    trigramRow: {
      flexDirection: 'row',
      gap: theme.spacing.default,
      marginBottom: theme.spacing.compact,
    },
    trigramItem: {
      flex: 1,
      alignItems: 'center',
      gap: theme.spacing.tight,
    },
    trigramSymbol: {
      fontSize: 28,
      color: theme.colors.goldPrimary,
      opacity: 0.5,
    },
    trigramSymbolDominant: {
      opacity: 1,
      textShadowColor: theme.colors.goldPrimary,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 8,
    },
    trigramItemName: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    trigramItemPercentage: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldLight,
      fontWeight: theme.typography.fontWeight.semibold,
      opacity: 0.6,
    },
    trigramPercentageDominant: {
      opacity: 1,
      color: theme.colors.goldPrimary,
    },
    yinYangCard: {
      padding: 0,
    },
    yinYangHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.compact,
    },
    yinYangSplit: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.default,
    },
    yinSide: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
    },
    yangSide: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
    },
    yinYangSymbol: {
      fontSize: 40,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.tight,
    },
    yinYangLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
      marginBottom: theme.spacing.tight,
    },
    yinYangValue: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
  });
