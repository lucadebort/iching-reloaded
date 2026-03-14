import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import Svg, { Line } from 'react-native-svg';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface ValidationResultViewProps {
  isCorrect: boolean;
  drawnBinary: string;
  expectedBinary: string;
  drawnName?: string;
  expectedName: string;
}

// Simple SVG trigram renderer
function TrigramSymbol({ binary, size = 48 }: { binary: string; size?: number }) {
  const { theme: dynamicTheme } = useTheme();
  const lineSpacing = size / 4;
  const lineY = [size - lineSpacing, size / 2, lineSpacing];
  const lineWidth = size * 0.8;
  const gap = lineWidth * 0.3;

  const styles = createStyles(dynamicTheme);

  return (
    <Svg width={size} height={size} style={styles.trigramSymbol}>
      {binary.split('').map((bit, index) => {
        if (bit === '1') {
          // Unbroken line (yang)
          return (
            <Line
              key={index}
              x1={(size - lineWidth) / 2}
              y1={lineY[index]}
              x2={(size + lineWidth) / 2}
              y2={lineY[index]}
              stroke={dynamicTheme.colors.goldPrimary}
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        } else {
          // Broken line (yin)
          return (
            <React.Fragment key={index}>
              <Line
                x1={(size - lineWidth) / 2}
                y1={lineY[index]}
                x2={(size - gap) / 2}
                y2={lineY[index]}
                stroke={dynamicTheme.colors.goldPrimary}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Line
                x1={(size + gap) / 2}
                y1={lineY[index]}
                x2={(size + lineWidth) / 2}
                y2={lineY[index]}
                stroke={dynamicTheme.colors.goldPrimary}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </React.Fragment>
          );
        }
      })}
    </Svg>
  );
}

export default function ValidationResultView({
  isCorrect,
  drawnBinary,
  expectedBinary,
  drawnName,
  expectedName,
}: ValidationResultViewProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(dynamicTheme);

  if (isCorrect) {
    return (
      <View style={styles.validationContainer}>
        <Text style={[styles.resultTitle, { color: dynamicTheme.colors.goldPrimary }]}>
          {t('validationResult.correct')}
        </Text>

        <TrigramSymbol binary={drawnBinary} size={64} />

        <Text style={styles.trigramLabel}>{expectedName}</Text>

        <Text style={styles.feedbackText}>{t('validationResult.beautifulWork')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.validationContainer}>
      <Text style={[styles.resultTitle, { color: dynamicTheme.colors.error }]}>
        {t('validationResult.notQuite')}
      </Text>

      <View style={styles.comparisonRow}>
        <View style={styles.comparisonColumn}>
          <Text style={styles.comparisonLabel}>{t('validationResult.youDrew')}</Text>
          <TrigramSymbol binary={drawnBinary} />
          {drawnName && <Text style={styles.trigramLabel}>{drawnName}</Text>}
        </View>

        <View style={styles.comparisonColumn}>
          <Text style={styles.comparisonLabel}>{t('validationResult.expected')}</Text>
          <TrigramSymbol binary={expectedBinary} />
          <Text style={styles.trigramLabel}>{expectedName}</Text>
        </View>
      </View>

      <Text style={styles.feedbackText}>
        {t('validationResult.closeTryAgain')}
      </Text>
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  validationContainer: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
    marginHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.default,
    alignItems: 'center',
  },
  resultTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    marginBottom: theme.spacing.default,
  },
  comparisonRow: {
    flexDirection: 'row',
    gap: theme.spacing.spacious,
    marginBottom: theme.spacing.default,
  },
  comparisonColumn: {
    alignItems: 'center',
  },
  comparisonLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    marginBottom: theme.spacing.compact,
  },
  trigramSymbol: {
    marginBottom: theme.spacing.tight,
  },
  trigramLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  feedbackText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,

  },
});
