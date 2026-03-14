/**
 * "Hexagram Anatomy" — Gate III, Activity 3
 * Interactive hexagram structure explorer.
 * Tap the brackets to learn about upper/lower trigrams and nuclear trigrams.
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackNavigationProp, RootStackParamList } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { haptics } from '../../../design/haptics';
import { completeActivity, getGateProgress, saveGateProgress } from '../../../lib/learning';
import { getHexagramSummary } from '../../../lib/hexagram-loader';
import { hexagramComposition, trigrams, getHexagramLines } from '../../../lib/hexagram-lookup';

// ────────────────────────────────
// Helpers
// ────────────────────────────────

function getRandomHexagramNumber(exclude?: number): number {
  let num: number;
  do {
    num = Math.floor(Math.random() * 64) + 1;
  } while (num === exclude);
  return num;
}

/**
 * Calculate nuclear trigrams from hexagram lines.
 * Nuclear lower = lines 2,3,4 (0-indexed: 1,2,3)
 * Nuclear upper = lines 3,4,5 (0-indexed: 2,3,4)
 */
function getNuclearTrigramKey(lines: boolean[], start: number): string | null {
  if (lines.length < 6) return null;
  const trigramLines = [lines[start], lines[start + 1], lines[start + 2]];
  const key = trigramLines.map(l => l ? '1' : '0').join('');
  const binaryToTrigram: Record<string, string> = {
    '111': 'heaven', '000': 'earth', '100': 'thunder', '010': 'water',
    '001': 'mountain', '011': 'wind', '101': 'fire', '110': 'lake',
  };
  return binaryToTrigram[key] ?? null;
}

type AnatomySection = 'upper' | 'lower' | 'nuclear-upper' | 'nuclear-lower' | null;

// ────────────────────────────────
// Line Display
// ────────────────────────────────

function HexagramLineView({
  isYang,
  width = 160,
  color,
  dimmed,
}: {
  isYang: boolean;
  width?: number;
  color: string;
  dimmed?: boolean;
}) {
  const opacity = dimmed ? 0.3 : 1;

  if (isYang) {
    return (
      <View style={{ width, height: 7, backgroundColor: color, borderRadius: 3.5, opacity }} />
    );
  }
  const segment = (width - 18) / 2;
  return (
    <View style={{ flexDirection: 'row', width, opacity }}>
      <View style={{ width: segment, height: 7, backgroundColor: color, borderRadius: 3.5 }} />
      <View style={{ width: 18 }} />
      <View style={{ width: segment, height: 7, backgroundColor: color, borderRadius: 3.5 }} />
    </View>
  );
}

// ────────────────────────────────
// Bracket Measurements & Colors
// ────────────────────────────────

const LINE_H = 7;
const LINE_GAP = 12;
const LINE_STEP = LINE_H + LINE_GAP;              // 19px per slot
const LINES_TOTAL = 6 * LINE_H + 5 * LINE_GAP;   // 102px total height
const BRACKET_H = 3 * LINE_STEP - LINE_GAP;       // 45px (3 lines, 2 gaps)
const LINE_W = 140;
const BRACKET_THICKNESS = 1.5;
const BRACKET_CAP = 9;
const BRACKET_LABEL_W = 58;
const BRACKET_COL_W = BRACKET_LABEL_W + 4 + BRACKET_CAP; // 71px
const STAGGER = 14; // px inward shift for nuclear trigram brackets

// 4 distinct gold tones (outer → inner → inner → outer)
const SECTION_COLORS: Record<string, string> = {
  upper:           '#d4af37',
  'nuclear-upper': '#b89030',
  'nuclear-lower': '#9c7228',
  lower:           '#7a5520',
};

// ────────────────────────────────
// Bracket Selector Component
// ────────────────────────────────

function BracketSelector({
  label, side, topOffset, active, sectionKey, inset, onPress,
}: {
  label: string;
  side: 'left' | 'right';
  topOffset: number;
  active: boolean;
  sectionKey: string;
  inset?: number;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const activeColor = SECTION_COLORS[sectionKey] ?? theme.colors.goldPrimary;
  const color = active ? activeColor : theme.colors.border;
  const offset = inset ?? 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.65}
      accessibilityRole="button"
      style={{
        position: 'absolute',
        top: topOffset,
        height: BRACKET_H,
        [side]: offset,
        zIndex: active ? 10 : 1,
        flexDirection: side === 'left' ? 'row' : 'row-reverse',
        alignItems: 'center',
        width: BRACKET_COL_W,
      }}
    >
      {/* Text label */}
      <Text
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={{
          width: BRACKET_LABEL_W,
          fontSize: 10,
          lineHeight: 14,
          fontFamily: theme.typography.fontFamily.sans,
          textAlign: side === 'left' ? 'right' : 'left',
          color,
        }}
      >
        {label}
      </Text>
      <View style={{ width: 4 }} />
      {/* Bracket shape [ or ] */}
      <View
        style={{
          width: BRACKET_CAP,
          height: BRACKET_H,
          borderTopWidth: BRACKET_THICKNESS,
          borderBottomWidth: BRACKET_THICKNESS,
          borderTopColor: color,
          borderBottomColor: color,
          ...(side === 'left'
            ? { borderLeftWidth: BRACKET_THICKNESS, borderLeftColor: color }
            : { borderRightWidth: BRACKET_THICKNESS, borderRightColor: color }
          ),
        }}
      />
    </TouchableOpacity>
  );
}

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function HexagramAnatomyScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'HexagramAnatomy'>>();
  const initialHex = route.params?.hexagramNumber;

  const [hexNumber, setHexNumber] = useState<number>(initialHex ?? getRandomHexagramNumber());
  const [activeSection, setActiveSection] = useState<AnatomySection>(null);
  const [hasExplored, setHasExplored] = useState(false);

  const hexagram = useMemo(() => getHexagramSummary(hexNumber), [hexNumber]);
  const composition = useMemo(() => hexagramComposition[hexNumber], [hexNumber]);
  const lines = useMemo(() => getHexagramLines(hexNumber), [hexNumber]);
  const upperTrigram = useMemo(() => composition ? trigrams[composition.upper] : null, [composition]);
  const lowerTrigram = useMemo(() => composition ? trigrams[composition.lower] : null, [composition]);

  const nuclearLowerKey = useMemo(() => getNuclearTrigramKey(lines, 1), [lines]);
  const nuclearUpperKey = useMemo(() => getNuclearTrigramKey(lines, 2), [lines]);
  const nuclearLower = useMemo(() => nuclearLowerKey ? trigrams[nuclearLowerKey] : null, [nuclearLowerKey]);
  const nuclearUpper = useMemo(() => nuclearUpperKey ? trigrams[nuclearUpperKey] : null, [nuclearUpperKey]);

  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleSectionPress = useCallback((section: AnatomySection) => {
    haptics.selection();
    setActiveSection(prev => prev === section ? null : section);
    setHasExplored(true);
  }, []);

  const handleComplete = useCallback(async () => {
    haptics.ritual();
    try {
      const progress = await getGateProgress();
      const updated = completeActivity(progress, 3, 'hexagram-anatomy', 100);
      await saveGateProgress(updated);
    } catch {
      // Non-fatal
    }
    navigation.goBack();
  }, [navigation]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const getLineState = (lineIndex: number): { highlighted: boolean; dimmed: boolean } => {
    if (!activeSection) return { highlighted: false, dimmed: false };
    switch (activeSection) {
      case 'lower':
        return { highlighted: lineIndex < 3, dimmed: lineIndex >= 3 };
      case 'upper':
        return { highlighted: lineIndex >= 3, dimmed: lineIndex < 3 };
      case 'nuclear-lower':
        return {
          highlighted: lineIndex >= 1 && lineIndex <= 3,
          dimmed: lineIndex < 1 || lineIndex > 3,
        };
      case 'nuclear-upper':
        return {
          highlighted: lineIndex >= 2 && lineIndex <= 4,
          dimmed: lineIndex < 2 || lineIndex > 4,
        };
      default:
        return { highlighted: false, dimmed: false };
    }
  };

  const sectionColor = activeSection ? (SECTION_COLORS[activeSection] ?? theme.colors.goldPrimary) : theme.colors.goldPrimary;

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
          <Text style={styles.topTitle} maxFontSizeMultiplier={1.2}>{t('anatomy.pageTitle')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle} maxFontSizeMultiplier={1.2}>{t('anatomy.pageTitle')}</Text>
          <Text style={styles.pageSubtitle} maxFontSizeMultiplier={1.3}>{t('anatomy.pageSubtitle')}</Text>
        </View>

        {/* Hexagram Number */}
        <Animated.View key={`num-${hexNumber}`} entering={FadeInDown.duration(400)} style={styles.header}>
          <Text style={styles.hexagramNumber} maxFontSizeMultiplier={1.2}>
            {t('anatomy.hexagramNumber', { number: hexNumber })}
          </Text>
        </Animated.View>

        {/* Hexagram Area: bracket selectors + lines */}
        <View style={styles.hexagramArea}>
          {/* Left: Upper Trigram (outer) + Nuclear Lower (inner) */}
          <View style={styles.bracketColumn}>
            <BracketSelector
              label={t('anatomy.upperTrigram')}
              side="left"
              topOffset={0}
              inset={0}
              active={activeSection === 'upper'}
              sectionKey="upper"
              onPress={() => handleSectionPress('upper')}
            />
            <BracketSelector
              label={t('anatomy.nuclearLower')}
              side="left"
              topOffset={2 * LINE_STEP}
              inset={STAGGER}
              active={activeSection === 'nuclear-lower'}
              sectionKey="nuclear-lower"
              onPress={() => handleSectionPress('nuclear-lower')}
            />
          </View>

          {/* Lines */}
          <View style={styles.linesContainer}>
            {[...lines].reverse().map((isYang, reverseIndex) => {
              const lineIndex = lines.length - 1 - reverseIndex;
              const { highlighted, dimmed } = getLineState(lineIndex);
              const lineColor = highlighted && activeSection
                ? sectionColor
                : theme.colors.goldMuted;
              return (
                <HexagramLineView
                  key={lineIndex}
                  isYang={isYang}
                  color={lineColor}
                  dimmed={dimmed}
                  width={LINE_W}
                />
              );
            })}
          </View>

          {/* Right: Nuclear Upper (inner) + Lower Trigram (outer) */}
          <View style={styles.bracketColumn}>
            <BracketSelector
              label={t('anatomy.nuclearUpper')}
              side="right"
              topOffset={LINE_STEP}
              inset={STAGGER}
              active={activeSection === 'nuclear-upper'}
              sectionKey="nuclear-upper"
              onPress={() => handleSectionPress('nuclear-upper')}
            />
            <BracketSelector
              label={t('anatomy.lowerTrigram')}
              side="right"
              topOffset={3 * LINE_STEP}
              inset={0}
              active={activeSection === 'lower'}
              sectionKey="lower"
              onPress={() => handleSectionPress('lower')}
            />
          </View>
        </View>

        {/* Hexagram Name + Chinese · Pinyin */}
        <Animated.View key={`name-${hexNumber}`} entering={FadeIn.duration(400)} style={styles.nameSection}>
          <Text style={styles.hexagramName} maxFontSizeMultiplier={1.2}>{hexagram?.name}</Text>
          <View style={styles.chinesePinyinRow}>
            <Text style={styles.hexagramChinese} maxFontSizeMultiplier={1.2}>{hexagram?.chinese}</Text>
            <Text style={styles.separator} maxFontSizeMultiplier={1.2}> · </Text>
            <Text style={styles.hexagramPinyin} maxFontSizeMultiplier={1.3}>{hexagram?.pinyin}</Text>
          </View>
        </Animated.View>

        {/* Info Panel */}
        {activeSection && (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={[styles.infoPanel, { borderLeftColor: sectionColor }]}
          >
            {activeSection === 'upper' && upperTrigram && (
              <>
                <Text style={styles.infoPanelLabel} maxFontSizeMultiplier={1.2}>
                  {t('anatomy.upperTrigram')}  ·  {t('anatomy.linesRange', { from: 4, to: 6 })}
                </Text>
                <Text style={styles.infoPanelTitle} maxFontSizeMultiplier={1.2}>
                  {upperTrigram.symbol}  {upperTrigram.name}
                </Text>
                <Text style={styles.infoPanelSubtitle} maxFontSizeMultiplier={1.3}>
                  {upperTrigram.chineseName}  ·  {upperTrigram.element}
                </Text>
                <Text style={styles.infoPanelDesc} maxFontSizeMultiplier={1.3}>
                  {t('anatomy.sectionDesc.upper')}
                </Text>
              </>
            )}
            {activeSection === 'lower' && lowerTrigram && (
              <>
                <Text style={styles.infoPanelLabel} maxFontSizeMultiplier={1.2}>
                  {t('anatomy.lowerTrigram')}  ·  {t('anatomy.linesRange', { from: 1, to: 3 })}
                </Text>
                <Text style={styles.infoPanelTitle} maxFontSizeMultiplier={1.2}>
                  {lowerTrigram.symbol}  {lowerTrigram.name}
                </Text>
                <Text style={styles.infoPanelSubtitle} maxFontSizeMultiplier={1.3}>
                  {lowerTrigram.chineseName}  ·  {lowerTrigram.element}
                </Text>
                <Text style={styles.infoPanelDesc} maxFontSizeMultiplier={1.3}>
                  {t('anatomy.sectionDesc.lower')}
                </Text>
              </>
            )}
            {activeSection === 'nuclear-lower' && nuclearLower && (
              <>
                <Text style={styles.infoPanelLabel} maxFontSizeMultiplier={1.2}>
                  {t('anatomy.nuclearLower')}  ·  {t('anatomy.linesRange', { from: 2, to: 4 })}
                </Text>
                <Text style={styles.infoPanelTitle} maxFontSizeMultiplier={1.2}>
                  {nuclearLower.symbol}  {nuclearLower.name}
                </Text>
                <Text style={styles.infoPanelSubtitle} maxFontSizeMultiplier={1.3}>
                  {nuclearLower.chineseName}  ·  {nuclearLower.element}
                </Text>
                <Text style={styles.infoPanelDesc} maxFontSizeMultiplier={1.3}>
                  {t('anatomy.sectionDesc.nuclearLower')}
                </Text>
              </>
            )}
            {activeSection === 'nuclear-upper' && nuclearUpper && (
              <>
                <Text style={styles.infoPanelLabel} maxFontSizeMultiplier={1.2}>
                  {t('anatomy.nuclearUpper')}  ·  {t('anatomy.linesRange', { from: 3, to: 5 })}
                </Text>
                <Text style={styles.infoPanelTitle} maxFontSizeMultiplier={1.2}>
                  {nuclearUpper.symbol}  {nuclearUpper.name}
                </Text>
                <Text style={styles.infoPanelSubtitle} maxFontSizeMultiplier={1.3}>
                  {nuclearUpper.chineseName}  ·  {nuclearUpper.element}
                </Text>
                <Text style={styles.infoPanelDesc} maxFontSizeMultiplier={1.3}>
                  {t('anatomy.sectionDesc.nuclearUpper')}
                </Text>
              </>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {/* Complete button — appears only after tapping a bracket */}
      {hasExplored && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.nextSection}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleComplete}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.nextButtonText} maxFontSizeMultiplier={1.2}>
              {t('anatomy.complete')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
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

    // Page header
    pageHeader: {
      alignItems: 'center',
      paddingTop: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.relaxed,
      gap: 6,
    },
    pageTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.widest,
    },
    pageSubtitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      textAlign: 'center',
    },

    // Hexagram number
    header: {
      alignItems: 'center',
      paddingTop: theme.spacing.default,
    },
    hexagramNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },

    // Hexagram area (bracket selectors + lines side by side)
    hexagramArea: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'center',
      marginTop: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.default,
    },
    bracketColumn: {
      width: BRACKET_COL_W + STAGGER,  // 85px — wider to allow stagger offset
      height: LINES_TOTAL,
      position: 'relative',
    },
    linesContainer: {
      gap: LINE_GAP,
      alignItems: 'center',
    },

    // Name section (below lines)
    nameSection: {
      alignItems: 'center',
      marginTop: theme.spacing.default,
      gap: 4,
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

    // Info panel
    infoPanel: {
      marginTop: theme.spacing.relaxed,
      marginHorizontal: theme.spacing.relaxed,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.goldPrimary,
      padding: theme.spacing.default,
    },
    infoPanelLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: theme.spacing.compact,
    },
    infoPanelTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      marginBottom: 2,
    },
    infoPanelSubtitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.compact,
    },
    infoPanelDesc: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      lineHeight: 22,
    },

    // Bottom button
    nextSection: {
      alignItems: 'center',
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.relaxed,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    nextButton: {
      borderRadius: theme.radius.medium,
      paddingVertical: 14,
      paddingHorizontal: theme.spacing.spacious,
      minWidth: 200,
      alignItems: 'center',
      backgroundColor: theme.colors.goldPrimary,
    },
    nextButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.background,
    },
  });
