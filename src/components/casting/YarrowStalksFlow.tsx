/**
 * YarrowStalksFlow - Complete yarrow stalk casting experience
 * A more contemplative, traditional approach to I Ching divination
 * Orchestrates 6 divisions to generate a hexagram
 */

import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { YarrowStalks } from './YarrowStalks';
import { HexagramVisual } from '../hexagram/HexagramVisual';
import {
  calculateHexagramNumber,
  calculateFutureHexagram,
  getChangingLines,
} from '../../lib/hexagram-calculator';

interface YarrowStalksFlowProps {
  onComplete: (result: YarrowCastingResult) => void;
  onCancel: () => void;
}

export interface YarrowCastingResult {
  lines: number[]; // Array of 6 values (6, 7, 8, or 9)
  hexagramNumber: number;
  changingLines: number[]; // 1-indexed positions of changing lines
  futureHexagram: number | null;
}

type CastingState = 'ready' | 'casting' | 'complete';

// HexagramLine component for building hexagram visualization
function HexagramLine({ value, isNew, styles }: { value: number; isNew: boolean; styles: any }) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isNew) {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 600,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.1,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [isNew]);

  const isYang = value === 7 || value === 9;
  const isChanging = value === 6 || value === 9;

  return (
    <Animated.View
      style={[
        styles.hexagramLineContainer,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <View style={styles.hexagramLineContent}>
        {isYang ? (
          <Animated.View
            style={[
              styles.solidLine,
              isChanging && styles.changingLine,
              { opacity: isNew ? glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) : 1 },
            ]}
          />
        ) : (
          <View style={styles.brokenLineContainer}>
            <Animated.View
              style={[
                styles.brokenLinePart,
                isChanging && styles.changingLine,
                { opacity: isNew ? glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) : 1 },
              ]}
            />
            <Animated.View
              style={[
                styles.brokenLinePart,
                isChanging && styles.changingLine,
                { opacity: isNew ? glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) : 1 },
              ]}
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}

export function YarrowStalksFlow({ onComplete, onCancel }: YarrowStalksFlowProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const [state, setState] = useState<CastingState>('ready');
  const [currentLine, setCurrentLine] = useState(0);
  const [divisionTrigger, setDivisionTrigger] = useState(0);
  const [lineValues, setLineValues] = useState<number[]>([]);

  const handleStartCasting = () => {
    haptics.medium();
    setState('casting');
    setCurrentLine(1);
    startNextDivision();
  };

  const startNextDivision = () => {
    haptics.selection();
    setDivisionTrigger((prev) => prev + 1);
  };

  const handleDivisionResult = (lineValue: 6 | 7 | 8 | 9) => {
    const newLineValues = [...lineValues, lineValue];
    setLineValues(newLineValues);

    haptics.medium();

    if (newLineValues.length === 6) {
      finishCasting(newLineValues);
    } else {
      // Longer pause between divisions for contemplative feel
      setTimeout(() => {
        setCurrentLine((prev) => prev + 1);
        startNextDivision();
      }, 1000);
    }
  };

  const finishCasting = (lines: number[]) => {
    setState('complete');
    haptics.success();

    const hexagramNumber = calculateHexagramNumber(lines);
    const changingLines = getChangingLines(lines);
    const futureHexagram = calculateFutureHexagram(lines);

    const result: YarrowCastingResult = {
      lines,
      hexagramNumber,
      changingLines,
      futureHexagram,
    };

    // Longer delay for yarrow method - more ceremonial
    setTimeout(() => {
      onComplete(result);
    }, 3000);
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {state === 'ready' && (
        <View style={styles.readyState}>
          <View style={styles.readyContent}>
            <Text style={styles.readyTitle}>{t('yarrowStalks.title')}</Text>
            <Text style={styles.readySubtitle}>
              {t('yarrowStalks.subtitle')}
            </Text>
            <Text style={styles.readyInstructions}>
              {t('yarrowStalks.instructions')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.beginButton}
            onPress={handleStartCasting}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.beginDivination')}
          >
            <Text style={styles.beginButtonText}>{t('yarrowStalks.beginDivination')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.cancelCasting')}
          >
            <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {state === 'casting' && (
        <View style={styles.castingState}>
          <View style={styles.progressHeader}>
            <Text style={styles.lineNumber}>{t('yarrowStalks.lineOf', { current: currentLine })}</Text>
            <Text style={styles.methodLabel}>{t('yarrowStalks.threeDivisions')}</Text>
          </View>

          <YarrowStalks onComplete={handleDivisionResult} trigger={divisionTrigger} />

          <View style={styles.linesBuilt}>
            <Text style={styles.linesBuiltTitle}>{t('yarrowStalks.linesForming')}</Text>
            <View style={styles.hexagramBuilding}>
              {[...lineValues].reverse().map((value, index) => (
                <HexagramLine
                  key={index}
                  value={value}
                  isNew={index === 0}
                  styles={styles}
                />
              ))}
            </View>
          </View>
        </View>
      )}

      {state === 'complete' && (
        <View style={styles.completeState}>
          <Text style={styles.completeTitle}>{t('yarrowStalks.hexagramReceived')}</Text>
          <Text style={styles.completeSubtitle}>{t('yarrowStalks.throughYarrowStalks')}</Text>
          <View style={styles.hexagramDisplay}>
            <HexagramVisual
              hexagramNumber={calculateHexagramNumber(lineValues)}
              size="large"
              changingLines={getChangingLines(lineValues)}
              showChangingDots={getChangingLines(lineValues).length > 0}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  readyState: {
    flex: 1,
    justifyContent: 'space-between',
    padding: theme.spacing.relaxed,
    paddingBottom: theme.spacing.vast,
  },
  readyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  readyTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  readySubtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.spacious,
    textAlign: 'center',
  },
  readyInstructions: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    textAlign: 'center',
    maxWidth: 320,

  },
  beginButton: {
    backgroundColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
    alignItems: 'center',
    ...theme.shadow.md,
  },
  beginButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  cancelButton: {
    paddingVertical: theme.spacing.default,
    alignItems: 'center',
    marginTop: theme.spacing.default,
  },
  cancelButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
  },
  castingState: {
    flex: 1,
    padding: theme.spacing.relaxed,
  },
  progressHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing.spacious,
    paddingTop: theme.spacing.relaxed,
  },
  lineNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldLight,
    letterSpacing: theme.typography.letterSpacing.wider,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.tight,
  },
  methodLabel: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,

  },
  linesBuilt: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: theme.spacing.vast,
  },
  linesBuiltTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textSecondary,
    letterSpacing: theme.typography.letterSpacing.wider,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.default,
  },
  hexagramBuilding: {
    gap: theme.spacing.compact,
  },
  hexagramLineContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 16,
  },
  hexagramLineContent: {
    width: 100,
    height: 8,
    justifyContent: 'center',
  },
  solidLine: {
    height: 8,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: 2,
  },
  changingLine: {
    backgroundColor: theme.colors.goldLight,
  },
  brokenLineContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  brokenLinePart: {
    width: 42,
    height: 8,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: 2,
  },
  completeState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.relaxed,
  },
  completeTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.tight,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  completeSubtitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,

    marginBottom: theme.spacing.vast,
  },
  hexagramDisplay: {
    alignItems: 'center',
    padding: theme.spacing.spacious,
  },
});
