/**
 * "The Casting Method" — Gate IV, Activity 3
 * Interactive lesson teaching the 3-coin casting method.
 * Pages: The Ritual, The 3 Coins, Interactive Toss, Build a Hexagram, The Reading.
 */

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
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
import { getHexagramSummary } from '../../../lib/hexagram-loader';
import { calculateHexagramNumber } from '../../../lib/hexagram-calculator';

// ────────────────────────────────
// Coin Toss Logic
// ────────────────────────────────

type CoinFace = 'heads' | 'tails'; // heads=3, tails=2
type LineType = 6 | 7 | 8 | 9; // 6=old yin, 7=young yang, 8=young yin, 9=old yang

function tossCoin(): CoinFace {
  return Math.random() < 0.5 ? 'heads' : 'tails';
}

function coinsToValue(coins: CoinFace[]): LineType {
  const sum = coins.reduce((acc, c) => acc + (c === 'heads' ? 3 : 2), 0);
  return sum as LineType; // 6, 7, 8, or 9
}

function lineTypeLabel(value: LineType, t: (key: string) => string): string {
  switch (value) {
    case 6: return t('castingMethod.oldYin');
    case 7: return t('castingMethod.youngYang');
    case 8: return t('castingMethod.youngYin');
    case 9: return t('castingMethod.oldYang');
  }
}

function isYangLine(value: LineType): boolean {
  return value === 7 || value === 9;
}

function isChanging(value: LineType): boolean {
  return value === 6 || value === 9;
}

// ────────────────────────────────
// Coin Visual Component
// ────────────────────────────────

function CoinVisual({
  face,
  size = 56,
  theme,
}: {
  face: CoinFace | null;
  size?: number;
  theme: any;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: face === 'heads' ? theme.colors.goldPrimary : theme.colors.goldMuted,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: face === 'heads' ? theme.colors.goldDark : theme.colors.goldDark,
      }}
    >
      <Text
        style={{
          fontFamily: theme.typography.fontFamily.sans,
          fontSize: size * 0.35,
          fontWeight: theme.typography.fontWeight.bold,
          color: theme.colors.background,
        }}
      >
        {face === 'heads' ? '3' : face === 'tails' ? '2' : '?'}
      </Text>
    </View>
  );
}

// ────────────────────────────────
// Line Visual (for building hexagram)
// ────────────────────────────────

function MiniLine({
  isYang,
  changing,
  width = 100,
  theme,
}: {
  isYang: boolean;
  changing: boolean;
  width?: number;
  theme: any;
}) {
  const color = changing ? theme.colors.goldPrimary : theme.colors.textPrimary;
  const gap = 6;

  if (isYang) {
    return (
      <View style={{ width, height: 8, backgroundColor: color, borderRadius: 2, marginVertical: 3 }} />
    );
  }
  return (
    <View style={{ width, flexDirection: 'row', justifyContent: 'center', marginVertical: 3 }}>
      <View style={{ width: (width - gap) / 2, height: 8, backgroundColor: color, borderRadius: 2 }} />
      <View style={{ width: gap }} />
      <View style={{ width: (width - gap) / 2, height: 8, backgroundColor: color, borderRadius: 2 }} />
    </View>
  );
}

// ────────────────────────────────
// Page Components
// ────────────────────────────────

function RitualPage({ theme, t, width }: { theme: any; t: any; width: number }) {
  const styles = useMemo(() => pageStyles(theme, width), [theme, width]);
  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeIn.duration(500)}>
        <Text style={styles.pageTitle}>{t('castingMethod.ritualTitle')}</Text>
        <Text style={styles.pageBody}>{t('castingMethod.ritualBody')}</Text>
      </Animated.View>
    </ScrollView>
  );
}

function CoinsExplainPage({ theme, t, width }: { theme: any; t: any; width: number }) {
  const styles = useMemo(() => pageStyles(theme, width), [theme, width]);
  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeIn.duration(500)} style={{ width: '100%' }}>
        <Text style={styles.pageTitle}>{t('castingMethod.coinsTitle')}</Text>
        <Text style={styles.pageBody}>{t('castingMethod.coinsBody')}</Text>

        {/* Value table */}
        <View style={styles.tableContainer}>
          {[
            { sum: '6', isYang: false, changing: true,  label: t('castingMethod.oldYin'),    desc: t('castingMethod.oldYinDesc') },
            { sum: '7', isYang: true,  changing: false, label: t('castingMethod.youngYang'), desc: t('castingMethod.youngYangDesc') },
            { sum: '8', isYang: false, changing: false, label: t('castingMethod.youngYin'),  desc: t('castingMethod.youngYinDesc') },
            { sum: '9', isYang: true,  changing: true,  label: t('castingMethod.oldYang'),   desc: t('castingMethod.oldYangDesc') },
          ].map((row) => (
            <View key={row.sum} style={styles.tableRow}>
              <Text style={styles.tableSum}>{row.sum}</Text>
              <View style={styles.lineCell}>
                <MiniLine isYang={row.isYang} changing={row.changing} width={36} theme={theme} />
                {row.changing ? (
                  <View style={styles.changingDot} />
                ) : (
                  <View style={styles.changingDotPlaceholder} />
                )}
              </View>
              <View style={styles.tableInfo}>
                <Text style={styles.tableLabel}>{row.label}</Text>
                <Text style={styles.tableDesc}>{row.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

function InteractiveTossPage({
  theme,
  t,
  width,
  coins,
  tossCount,
}: {
  theme: any;
  t: any;
  width: number;
  coins: (CoinFace | null)[];
  tossCount: number;
}) {
  const styles = useMemo(() => pageStyles(theme, width), [theme, width]);

  const value = coins.every((c) => c !== null) ? coinsToValue(coins as CoinFace[]) : null;

  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeIn.duration(500)} style={{ alignItems: 'center' }}>
        <Text style={styles.pageTitle}>{t('castingMethod.tryItTitle')}</Text>
        <Text style={[styles.pageBody, { textAlign: 'center' }]}>{t('castingMethod.tryItBody')}</Text>

        {/* Coins display */}
        <View style={styles.coinsRow}>
          {coins.map((face, i) => (
            <CoinVisual key={i} face={face} theme={theme} />
          ))}
        </View>

        {/* Result */}
        {value !== null && (
          <Animated.View entering={FadeInUp.duration(300)} style={styles.tossResult}>
            <Text style={styles.tossResultSum}>
              {(coins as CoinFace[]).map((c) => (c === 'heads' ? '3' : '2')).join(' + ')} = {value}
            </Text>
            <Text style={styles.tossResultLabel}>{lineTypeLabel(value, t)}</Text>
            <View style={{ width: 100 }}>
              <MiniLine isYang={isYangLine(value)} changing={isChanging(value)} theme={theme} />
              {isChanging(value) && (
                <View style={{ position: 'absolute', right: -11, top: 0, bottom: 0, justifyContent: 'center' }}>
                  <View style={styles.changingDot} />
                </View>
              )}
            </View>
          </Animated.View>
        )}

        {tossCount > 0 && (
          <Animated.Text entering={FadeIn.duration(300)} style={styles.tossHint}>
            {t('castingMethod.tossHint')}
          </Animated.Text>
        )}
      </Animated.View>
    </ScrollView>
  );
}

function BuildHexagramPage({
  theme,
  t,
  width,
  lines,
  currentCoins,
}: {
  theme: any;
  t: any;
  width: number;
  lines: LineType[];
  currentCoins: CoinFace[] | null;
}) {
  const styles = useMemo(() => pageStyles(theme, width), [theme, width]);

  const hexagramNumber = lines.length === 6 ? calculateHexagramNumber(lines.map((v) => isYangLine(v) ? 1 : 0)) : null;
  const hexagram = hexagramNumber ? getHexagramSummary(hexagramNumber) : null;
  const currentTossValue = currentCoins ? coinsToValue(currentCoins) : null;

  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeIn.duration(500)} style={{ alignItems: 'center' }}>
        <Text style={styles.pageTitle}>{t('castingMethod.buildTitle')}</Text>
        <Text style={[styles.pageBody, { textAlign: 'center' }]}>{t('castingMethod.buildBody')}</Text>

        {/* Hexagram lines (bottom to top) + number above when complete */}
        <View style={styles.hexagramBuild}>
          {lines.length === 6 && hexagramNumber && (
            <Animated.Text entering={FadeInUp.duration(300)} style={styles.hexagramResultNumber}>
              {hexagramNumber}
            </Animated.Text>
          )}
          {[5, 4, 3, 2, 1, 0].map((pos) => (
            <View key={pos} style={styles.buildLineRow}>
              {lines[pos] !== undefined ? (
                <Animated.View entering={FadeIn.duration(300)} style={{ width: 120 }}>
                  <MiniLine
                    isYang={isYangLine(lines[pos])}
                    changing={isChanging(lines[pos])}
                    width={120}
                    theme={theme}
                  />
                  {isChanging(lines[pos]) && (
                    <View style={{ position: 'absolute', right: -11, top: 0, bottom: 0, justifyContent: 'center' }}>
                      <View style={styles.changingDot} />
                    </View>
                  )}
                </Animated.View>
              ) : (
                <View style={styles.buildLinePlaceholder} />
              )}
            </View>
          ))}
        </View>

        {/* Name + Chinese · Pinyin (shown when complete) */}
        {lines.length === 6 && hexagram && (
          <Animated.View entering={FadeInUp.duration(300)} style={{ alignItems: 'center', marginTop: theme.spacing.tight }}>
            <Text style={styles.hexagramResultName}>{hexagram.name}</Text>
            <Text style={styles.hexagramResultChinese}>{hexagram.chinese} · {hexagram.pinyin}</Text>
          </Animated.View>
        )}

        {/* Coins (? when idle, values when tossing) */}
        {lines.length < 6 && (
          <View style={styles.coinsRow}>
            {(currentCoins || [null, null, null]).map((face, i) => (
              <CoinVisual key={i} face={face} size={44} theme={theme} />
            ))}
          </View>
        )}

        {/* Toss result (visible only while coins show numbers) */}
        {currentTossValue !== null && lines.length < 6 && (
          <Animated.Text entering={FadeInUp.duration(300)} style={styles.buildResultText}>
            {currentTossValue}: {lineTypeLabel(currentTossValue, t)}
          </Animated.Text>
        )}
      </Animated.View>
    </ScrollView>
  );
}

// ────────────────────────────────
// Page Styles
// ────────────────────────────────

const pageStyles = (theme: any, width: number) =>
  StyleSheet.create({
    pageContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.spacious,
      paddingBottom: theme.spacing.vast,
      alignItems: 'center',
    },
    pageEmoji: { fontSize: 48, textAlign: 'center', marginBottom: theme.spacing.default },
    pageTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      textAlign: 'center',
      marginBottom: theme.spacing.default,
    },
    pageBody: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 26,
      textAlign: 'left',
    },
    // Coins table
    tableContainer: {
      marginTop: theme.spacing.relaxed,
      gap: theme.spacing.compact,
      width: '100%',
    },
    tableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.compact,
      gap: theme.spacing.default,
    },
    tableSum: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.goldPrimary,
      width: 36,
      textAlign: 'center',
    },
    lineCell: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    changingDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: theme.colors.goldPrimary,
    },
    changingDotPlaceholder: {
      width: 5,
      height: 5,
    },
    tableInfo: { flex: 1 },
    tableLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    tableDesc: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginTop: 2,
    },
    // Interactive toss
    coinsRow: {
      flexDirection: 'row',
      gap: theme.spacing.default,
      marginVertical: theme.spacing.relaxed,
    },
    tossResult: {
      alignItems: 'center',
      marginBottom: theme.spacing.relaxed,
    },
    tossResultSum: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.tight,
    },
    tossResultLabel: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.compact,
    },
    tossButton: {
      backgroundColor: theme.colors.etherealViolet,
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.spacious,
      marginTop: theme.spacing.default,
      minWidth: 200,
      alignItems: 'center',
    },
    tossButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: '#fff',
    },
    tossHint: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,

      color: theme.colors.textTertiary,
      marginTop: theme.spacing.default,
      textAlign: 'center',
    },
    // Build hexagram
    hexagramBuild: {
      marginVertical: theme.spacing.relaxed,
      gap: 2,
    },
    buildLineRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 20,
    },
    buildLineNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      width: 16,
      textAlign: 'right',
    },
    buildLinePlaceholder: {
      width: 120,
      height: 0,
      borderTopWidth: 2,
      borderStyle: 'dashed',
      borderColor: theme.colors.textTertiary,
      opacity: 0.4,
      marginVertical: 3,
    },
    buildLineLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      width: 80,
    },
    hexagramResultNumber: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.goldPrimary,
      marginBottom: theme.spacing.tight,
      textAlign: 'center',
    },
    buildResultText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    hexagramResult: {
      alignItems: 'center',
      marginVertical: theme.spacing.relaxed,
      padding: theme.spacing.default,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
    },
    hexagramResultSymbol: {
      fontSize: 48,
      marginBottom: theme.spacing.compact,
    },
    hexagramResultName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    hexagramResultChinese: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.goldMuted,
      marginTop: 4,
    },
  });

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function CastingMethodLessonScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // Interactive toss state (lifted for bottom bar control)
  const [tossCoins, setTossCoins] = useState<(CoinFace | null)[]>([null, null, null]);
  const [tossCount, setTossCount] = useState(0);

  // Build hexagram state (lifted for bottom bar control)
  const [buildLines, setBuildLines] = useState<LineType[]>([]);
  const [buildCurrentCoins, setBuildCurrentCoins] = useState<CoinFace[] | null>(null);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);
  const buildCompleteRef = useRef(false);

  const PAGES = ['ritual', 'coins', 'tryIt', 'build'] as const;
  const totalPages = PAGES.length;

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

  const handleToss = useCallback(() => {
    haptics.medium();
    const newCoins: CoinFace[] = [tossCoin(), tossCoin(), tossCoin()];
    setTossCoins(newCoins);
    setTossCount((c) => c + 1);
  }, []);

  const handleBuildToss = useCallback(() => {
    if (buildLines.length >= 6) return;
    haptics.medium();
    const newCoins: CoinFace[] = [tossCoin(), tossCoin(), tossCoin()];
    setBuildCurrentCoins(newCoins);
    const value = coinsToValue(newCoins);
    setTimeout(() => {
      setBuildLines((prev) => [...prev, value]);
      setBuildCurrentCoins(null);
    }, 800);
  }, [buildLines.length]);

  const handleBuildReset = useCallback(() => {
    haptics.selection();
    setBuildLines([]);
    setBuildCurrentCoins(null);
    buildCompleteRef.current = false;
  }, []);

  // Auto-complete when hexagram is fully built
  useEffect(() => {
    if (buildLines.length === 6 && !buildCompleteRef.current) {
      buildCompleteRef.current = true;
      setHasCompletedOnce(true);
      haptics.ritual();
      (async () => {
        try {
          const progress = await getGateProgress();
          const updated = completeActivity(progress, 4, 'casting-method', 100);
          await saveGateProgress(updated);
        } catch {
          // Non-fatal
        }
      })();
    }
  }, [buildLines.length]);

  const renderPage = useCallback(
    ({ item }: { item: typeof PAGES[number] }) => {
      switch (item) {
        case 'ritual':
          return <RitualPage theme={theme} t={t} width={width} />;
        case 'coins':
          return <CoinsExplainPage theme={theme} t={t} width={width} />;
        case 'tryIt':
          return <InteractiveTossPage theme={theme} t={t} width={width} coins={tossCoins} tossCount={tossCount} />;
        case 'build':
          return <BuildHexagramPage theme={theme} t={t} width={width} lines={buildLines} currentCoins={buildCurrentCoins} />;
      }
    },
    [theme, t, width, tossCoins, tossCount, buildLines, buildCurrentCoins],
  );

  const isLastPage = currentPage === totalPages - 1;

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('castingMethod.screenTitle')}</Text>
        </View>
        {isLastPage && hasCompletedOnce ? (
          <TouchableOpacity style={styles.doneButton} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.doneText}>{t('castingMethod.done')}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backButton} />
        )}
      </View>

      {/* Pager */}
      <FlatList
        ref={flatListRef}
        data={[...PAGES]}
        renderItem={renderPage}
        keyExtractor={(item) => item}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePageChange}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />

      {/* Bottom: button + dots + counter */}
      <Animated.View entering={FadeIn.duration(300)} style={styles.bottomBar}>
        {currentPage === 2 && (
          <TouchableOpacity style={styles.completeButton} onPress={handleToss} activeOpacity={0.8}>
            <Text style={styles.completeButtonText}>
              {tossCount === 0 ? t('castingMethod.tossCoins') : t('castingMethod.tossAgain')}
            </Text>
          </TouchableOpacity>
        )}
        {isLastPage && buildLines.length < 6 && (
          <Animated.View entering={FadeIn.duration(300)}>
            <TouchableOpacity style={styles.completeButton} onPress={handleBuildToss} activeOpacity={0.8} disabled={buildCurrentCoins !== null}>
              <Text style={styles.completeButtonText}>
                {buildLines.length === 0 ? t('castingMethod.castFirstLine') : t('castingMethod.castNextLine', { n: buildLines.length + 1 })}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
        {isLastPage && buildLines.length === 6 && (
          <Animated.View entering={FadeIn.duration(300)}>
            <TouchableOpacity style={styles.resetButton} onPress={handleBuildReset} activeOpacity={0.8}>
              <Text style={styles.resetButtonText}>{t('castingMethod.castAgain')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
        <View style={styles.dotsRow}>
          {PAGES.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentPage && styles.dotActive]} />
          ))}
        </View>
        <Text style={styles.pageCounter}>{currentPage + 1} / {totalPages}</Text>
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
      backgroundColor: theme.colors.etherealViolet,
      opacity: 1,
    },
    pageCounter: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.compact,
    },
    completeButton: {
      backgroundColor: theme.colors.etherealViolet,
      borderRadius: theme.radius.medium,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 180,
      alignItems: 'center',
      marginBottom: theme.spacing.default,
    },
    completeButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: '#fff',
    },
    resetButton: {
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.goldMuted,
      paddingVertical: 12,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 180,
      alignItems: 'center',
      marginBottom: theme.spacing.default,
    },
    resetButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldMuted,
    },
    doneButton: {
      padding: theme.spacing.tight,
    },
    doneText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
  });
