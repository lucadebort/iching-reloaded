/**
 * HexagramPreview - Compact preview for 3D Touch / Context Menu
 * Shows hexagram summary in a preview card
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { HexagramVisual } from '../hexagram/HexagramVisual';
import { getHexagramSummary } from '../../lib/hexagram-loader';

interface HexagramPreviewProps {
  hexagramNumber: number;
  changingLines?: number[];
  futureHexagramNumber?: number | null;
}

export function HexagramPreview({ 
  hexagramNumber, 
  changingLines = [],
  futureHexagramNumber 
}: HexagramPreviewProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(dynamicTheme);
  
  const hexagram = getHexagramSummary(hexagramNumber);
  const futureHexagram = futureHexagramNumber ? getHexagramSummary(futureHexagramNumber) : null;
  
  if (!hexagram) return null;
  
  return (
    <View style={styles.container}>
      {/* Header with hexagram info */}
      <View style={styles.header}>
        <View style={styles.hexagramVisualContainer}>
          <HexagramVisual 
            hexagramNumber={hexagramNumber} 
            size="medium"
            changingLines={changingLines}
            showChangingDots={changingLines.length > 0}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.number}>{t('hexagramPreview.hexagramN', { number: hexagramNumber })}</Text>
          <Text style={styles.chinese}>{hexagram.chinese} · {hexagram.pinyin}</Text>
          <Text style={styles.name}>{hexagram.name}</Text>
        </View>
      </View>
      
      {/* Judgment preview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('hexagramPreview.judgment')}</Text>
        <Text style={styles.judgmentText} numberOfLines={3}>
          {hexagram.judgment}
        </Text>
      </View>
      
      {/* Transition preview if applicable */}
      {futureHexagram && changingLines.length > 0 && (
        <View style={styles.transitionSection}>
          <View style={styles.transitionDivider} />
          <View style={styles.transitionContent}>
            <Text style={styles.transitionLabel}>{t('hexagramPreview.transformsTo')}</Text>
            <View style={styles.futureHexagram}>
              <HexagramVisual hexagramNumber={futureHexagramNumber!} size="tiny" />
              <Text style={styles.futureText}>
                {futureHexagramNumber}. {futureHexagram.chinese} · {futureHexagram.pinyin}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const createStyles = (dynamicTheme: any) => StyleSheet.create({
  container: {
    backgroundColor: dynamicTheme.colors.background,
    borderRadius: theme.radius.large,
    padding: theme.spacing.default,
    width: 280,
    minHeight: 200,
  },
  header: {
    flexDirection: 'row',
    marginBottom: theme.spacing.default,
  },
  hexagramVisualContainer: {
    marginRight: theme.spacing.default,
  },
  headerText: {
    flex: 1,
    justifyContent: 'center',
  },
  number: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: dynamicTheme.colors.textSecondary,
    marginBottom: 2,
  },
  chinese: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: dynamicTheme.colors.text,
    marginBottom: 2,
  },
  name: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: dynamicTheme.colors.textTertiary,
  },
  section: {
    marginTop: theme.spacing.compact,
  },
  sectionTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: dynamicTheme.colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: theme.spacing.tight,
  },
  judgmentText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: dynamicTheme.colors.textTertiary,
    lineHeight: 18,
  },
  transitionSection: {
    marginTop: theme.spacing.default,
  },
  transitionDivider: {
    height: 1,
    backgroundColor: dynamicTheme.colors.border,
    marginBottom: theme.spacing.compact,
  },
  transitionContent: {
    alignItems: 'center',
  },
  transitionLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: dynamicTheme.colors.textSecondary,
    marginBottom: theme.spacing.tight,
  },
  futureHexagram: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact,
  },
  futureText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: dynamicTheme.colors.text,
  },
});
