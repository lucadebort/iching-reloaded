import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';

interface InsightStats {
  activeSouls: number;
  popularTopic: string;
  dominantTrigram: { name: string; symbol: string; percentage: number };
  yinYangRatio: number; // 0-100, where 50 is balanced
  fieldVibration: number; // 0-100 percentage
}

interface InsightsBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  stats: InsightStats;
}

export const InsightsBottomSheet: React.FC<InsightsBottomSheetProps> = ({
  visible,
  onClose,
  stats,
}) => {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fadeAnim]);

  const handleClose = () => {
    haptics.selection();
    onClose();
  };

  // Determine Yin/Yang balance text
  const getYinYangBalance = (ratio: number) => {
    if (ratio < 40) return 'Yang ascending';
    if (ratio < 47) return 'Yang dominant';
    if (ratio > 60) return 'Yin ascending';
    if (ratio > 53) return 'Yin dominant';
    return 'Perfect equilibrium';
  };

  // Determine field vibration intensity
  const getFieldIntensity = (vibration: number) => {
    if (vibration < 40) return 'Subtle tremor';
    if (vibration < 55) return 'Steady pulse';
    if (vibration < 70) return 'Rising intensity';
    return 'Peak resonance';
  };

  // Mock hexagram data - in real app this would come from actual data
  const hexagrams = [
    { number: 11, symbol: '䷊', chinese: '泰', pinyin: 'Tài', name: 'Peace', percentage: 18 },
    { number: 1, symbol: '䷀', chinese: '乾', pinyin: 'Qián', name: 'The Creative', percentage: 12 },
    { number: 2, symbol: '䷁', chinese: '坤', pinyin: 'Kūn', name: 'The Receptive', percentage: 11 },
    { number: 63, symbol: '䷾', chinese: '既濟', pinyin: 'Jì Jì', name: 'After Completion', percentage: 9 },
    { number: 64, symbol: '䷿', chinese: '未濟', pinyin: 'Wèi Jì', name: 'Before Completion', percentage: 8 },
    { number: 3, symbol: '䷂', chinese: '屯', pinyin: 'Zhūn', name: 'Difficulty at the Beginning', percentage: 7 },
  ];

  const insights = {
    activeSouls: stats.activeSouls,
    topHexagram: hexagrams[0],
    otherHexagrams: hexagrams.slice(1),
    topQuestion: stats.popularTopic,
    dominantTrigram: stats.dominantTrigram,
    yinYangRatio: stats.yinYangRatio,
    yinYangBalance: getYinYangBalance(stats.yinYangRatio),
    fieldVibration: stats.fieldVibration,
    fieldIntensity: getFieldIntensity(stats.fieldVibration),
  };

  const [showMoreHexagrams, setShowMoreHexagrams] = React.useState(false);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
        {/* Header - matching Profile screen style */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.colors.goldPrimary }]}>
              The Pulse
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              SYNCHRONICITY · COLLECTIVE · PRESENCE
            </Text>
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={28} color={theme.colors.goldMuted} />
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Intro Text */}
          <View style={[styles.introCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.introText, { color: theme.colors.textSecondary }]}>
              A glimpse into humanity's collective unconscious. These patterns emerge from thousands of seekers consulting the I Ching at this very moment.
            </Text>
          </View>

          {/* The Collective - Hero Stat */}
          <View style={[styles.heroCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={styles.heroHeader}>
              <Ionicons name="pulse" size={24} color={theme.colors.goldPrimary} />
              <Text style={[styles.heroLabel, { color: theme.colors.textSecondary }]}>
                The Collective
              </Text>
            </View>
            <Text style={[styles.heroValue, { color: theme.colors.goldPrimary }]}>
              {insights.activeSouls}
            </Text>
            <Text style={[styles.heroSubtext, { color: theme.colors.textTertiary }]}>
              hearts aligned in contemplation
            </Text>
          </View>

          {/* The Day's Resonance - Right after The Collective */}
          <View style={[styles.resonanceCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={styles.resonanceHeader}>
              <Ionicons name="trending-up" size={20} color={theme.colors.goldPrimary} />
              <Text style={[styles.resonanceLabel, { color: theme.colors.textTertiary }]}>
                The Day's Resonance
              </Text>
            </View>

            {/* Main Hexagram */}
            <View style={styles.hexagramRow}>
              <Text style={[styles.hexagramSymbol, { color: theme.colors.goldPrimary }]}>
                {insights.topHexagram.symbol}
              </Text>
              <View style={styles.hexagramInfo}>
                <Text style={[styles.hexagramMain, { color: theme.colors.goldLight }]}>
                  {insights.topHexagram.number} · {insights.topHexagram.name}
                </Text>
                <Text style={[styles.hexagramMeta, { color: theme.colors.textTertiary }]}>
                  {insights.topHexagram.chinese} · {insights.topHexagram.pinyin}
                </Text>
              </View>
              <Text style={[styles.hexagramPercentage, { color: theme.colors.goldPrimary }]}>
                {insights.topHexagram.percentage}%
              </Text>
            </View>

            {/* More Button */}
            {!showMoreHexagrams && (
              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => {
                  haptics.selection();
                  setShowMoreHexagrams(true);
                }}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="See other resonances"
              >
                <Text style={[styles.moreButtonText, { color: theme.colors.textTertiary }]}>
                  See other resonances
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.colors.textTertiary} />
              </TouchableOpacity>
            )}

            {/* Other Hexagrams */}
            {showMoreHexagrams && insights.otherHexagrams.map((hex) => (
              <View key={hex.number} style={styles.hexagramRowSecondary}>
                <Text style={[styles.hexagramSymbolSmall, { color: theme.colors.goldMuted }]}>
                  {hex.symbol}
                </Text>
                <View style={styles.hexagramInfoSmall}>
                  <Text style={[styles.hexagramMainSmall, { color: theme.colors.textSecondary }]}>
                    {hex.number} · {hex.name}
                  </Text>
                  <Text style={[styles.hexagramMetaSmall, { color: theme.colors.textTertiary }]}>
                    {hex.chinese} · {hex.pinyin}
                  </Text>
                </View>
                <Text style={[styles.hexagramPercentageSmall, { color: theme.colors.textSecondary }]}>
                  {hex.percentage}%
                </Text>
              </View>
            ))}
          </View>

          {/* Grid of stats - 2 columns */}
          <View style={styles.statsGrid}>
            {/* Dominant Trigram */}
            <View style={[styles.gridCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <View style={styles.gridHeader}>
                <Text style={[styles.trigramSymbol, { color: theme.colors.goldPrimary }]}>
                  {insights.dominantTrigram.symbol}
                </Text>
                <Text style={[styles.gridLabel, { color: theme.colors.textTertiary }]}>
                  Dominant Trigram
                </Text>
              </View>
              <Text style={[styles.gridValue, { color: theme.colors.textPrimary }]}>
                {insights.dominantTrigram.name}
              </Text>
              <Text style={[styles.gridSubtext, { color: theme.colors.textTertiary }]}>
                {insights.dominantTrigram.percentage}% resonance
              </Text>
            </View>

            {/* Yin/Yang Balance - Split card */}
            <View style={[styles.gridCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, padding: 0 }]}>
              <View style={styles.yinYangHeader}>
                <Ionicons name="radio-button-off" size={18} color={theme.colors.goldPrimary} />
                <Text style={[styles.gridLabel, { color: theme.colors.textTertiary }]}>
                  Yin/Yang Balance
                </Text>
              </View>
              <View style={styles.yinYangSplit}>
                {/* Yin side */}
                <View style={styles.yinSide}>
                  <Text style={[styles.yinYangSymbol, { color: theme.colors.textSecondary }]}>⚋</Text>
                  <Text style={[styles.yinYangLabel, { color: theme.colors.textTertiary }]}>Yin</Text>
                  <Text style={[styles.yinYangValue, { color: theme.colors.textPrimary }]}>
                    {insights.yinYangRatio}%
                  </Text>
                </View>
                {/* Divider */}
                <View style={[styles.yinYangDivider, { backgroundColor: theme.colors.border }]} />
                {/* Yang side */}
                <View style={styles.yangSide}>
                  <Text style={[styles.yinYangSymbol, { color: theme.colors.textSecondary }]}>⚊</Text>
                  <Text style={[styles.yinYangLabel, { color: theme.colors.textTertiary }]}>Yang</Text>
                  <Text style={[styles.yinYangValue, { color: theme.colors.textPrimary }]}>
                    {100 - insights.yinYangRatio}%
                  </Text>
                </View>
              </View>
            </View>

            {/* Field Vibration */}
            <View style={[styles.gridCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <View style={styles.gridHeader}>
                <Ionicons name="water" size={18} color={theme.colors.goldPrimary} />
                <Text style={[styles.gridLabel, { color: theme.colors.textTertiary }]}>
                  Field Vibration
                </Text>
              </View>
              <Text style={[styles.gridValue, { color: theme.colors.textPrimary }]}>
                {insights.fieldIntensity}
              </Text>
              <Text style={[styles.gridSubtext, { color: theme.colors.textTertiary }]}>
                {insights.fieldVibration}% density
              </Text>
            </View>

            {/* Shared Tension */}
            <View style={[styles.gridCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <View style={styles.gridHeader}>
                <Ionicons name="help-circle" size={18} color={theme.colors.goldPrimary} />
                <Text style={[styles.gridLabel, { color: theme.colors.textTertiary }]}>
                  Shared Tension
                </Text>
              </View>
              <Text style={[styles.gridValue, { color: theme.colors.textPrimary }]}>
                {insights.topQuestion}
              </Text>
            </View>
          </View>

          {/* Footer note */}
          <Text style={[styles.footerText, { color: theme.colors.textTertiary }]}>
            Data collected anonymously · Updates every hour
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 48,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 64,
  },
  introCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  introText: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 14,
    lineHeight: 21,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  heroLabel: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  heroValue: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 48,
    marginBottom: 8,
  },
  heroSubtext: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 13,
    fontStyle: 'italic',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  gridCard: {
    flex: 1,
    minWidth: '47%',
    maxWidth: '48%',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
  },
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  gridLabel: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  trigramSymbol: {
    fontSize: 18,
  },
  gridValue: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 16,
    marginBottom: 4,
  },
  gridSubtext: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 11,
  },
  // Yin/Yang split card
  yinYangHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  yinYangSplit: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yinSide: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  yangSide: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  yinYangDivider: {
    width: 1,
    height: 60,
  },
  yinYangSymbol: {
    fontSize: 24,
    marginBottom: 4,
  },
  yinYangLabel: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  yinYangValue: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 16,
  },
  // Resonance card (The Day's Resonance)
  resonanceCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 20,
    marginBottom: 24,
  },
  resonanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  resonanceLabel: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  hexagramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  hexagramSymbol: {
    fontSize: 32,
  },
  hexagramInfo: {
    flex: 1,
  },
  hexagramMain: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 16,
    marginBottom: 2,
  },
  hexagramMeta: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 11,
  },
  hexagramPercentage: {
    fontFamily: 'SourceSerifPro-SemiBold',
    fontSize: 18,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    marginTop: 4,
  },
  moreButtonText: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 12,
    opacity: 0.6,
  },
  hexagramRowSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  hexagramSymbolSmall: {
    fontSize: 24,
  },
  hexagramInfoSmall: {
    flex: 1,
  },
  hexagramMainSmall: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 13,
    marginBottom: 2,
  },
  hexagramMetaSmall: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 10,
  },
  hexagramPercentageSmall: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 14,
  },
  footerText: {
    fontFamily: 'WorkSans-Regular',
    fontSize: 11,
    textAlign: 'center',
    opacity: 0.6,
  },
});
