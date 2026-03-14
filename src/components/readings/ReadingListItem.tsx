import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, withOpacity } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../hexagram/HexagramVisual';
import { getHexagramSummary } from '../../lib/hexagram-loader';
import { animationSync } from '../../utils/animationSync';
import { HexagramContextMenu } from '../ui/ContextMenuWrapper';
import type { Reading } from '../../lib/storage';
import { useTranslation } from 'react-i18next';

interface ReadingListItemProps {
  reading: Reading;
  onPress: (reading: Reading) => void;
  showDate?: boolean;
  formatDate?: (timestamp: number) => string;
}

function ReadingListItemComponent({ reading, onPress, showDate = true, formatDate }: ReadingListItemProps) {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  
  // Use the global synchronized animated value
  const animatedValue = animationSync.getAnimatedValue();

  // Get future hexagram data if available
  const futureHexagramData = reading.futureHexagram
    ? getHexagramSummary(reading.futureHexagram)
    : null;

  // Get current hexagram data for pinyin
  const currentHexagramData = getHexagramSummary(reading.hexagramNumber);

  const hasTransition = reading.changingLines.length > 0 && !!futureHexagramData;

  const handlePress = () => {
    haptics.selection();
    onPress(reading);
  };

  const defaultFormatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return t('readingItem.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('readingItem.yesterday');
    } else {
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  };

  const dateFormatter = formatDate || defaultFormatDate;

  const styles = createStyles(dynamicTheme);

  const hexName = currentHexagramData?.name || reading.hexagramName;
  const accessibilityLabel = `${reading.hexagramNumber}. ${hexName}, ${currentHexagramData?.chinese} ${currentHexagramData?.pinyin}${reading.changingLines.length > 0 ? `, → ${futureHexagramData?.name || ''}` : ''}`;
  const accessibilityHint = t('readingItem.a11yHint');

  // Animation interpolations
  const currentOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const futureOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const currentTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const futureTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  return (
    <HexagramContextMenu
      hexagramNumber={reading.hexagramNumber}
      hexagramName={reading.hexagramName}
      changingLines={reading.changingLines}
      futureHexagramNumber={reading.futureHexagram}
      onViewDetails={handlePress}
    >
      <View
        style={styles.readingItem}
      >
      <View style={[styles.hexagramContainer, !hasTransition && { paddingRight: 6 }]}>
        <HexagramVisual
          hexagramNumber={reading.hexagramNumber}
          size="tiny"
          changingLines={reading.changingLines}
          showChangingDots={hasTransition}
          futureHexagramNumber={hasTransition && reading.futureHexagram ? reading.futureHexagram : undefined}
          animationProgress={hasTransition ? animatedValue : undefined}
        />
      </View>
      <View style={styles.readingHeader}>
        <View style={styles.readingInfo}>
          {hasTransition ? (
            <View style={styles.animatedTextContainer}>
              <Animated.View
                style={[
                  styles.animatedRow,
                  {
                    opacity: currentOpacity,
                    transform: [{ translateX: currentTranslateX }],
                    position: 'absolute',
                  }
                ]}
              >
                <Text style={styles.readingNumber} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {reading.hexagramNumber}. {currentHexagramData?.chinese} · {currentHexagramData?.pinyin}
                </Text>
                <Text style={styles.transitionArrow} maxFontSizeMultiplier={1.3}> →</Text>
              </Animated.View>
              <Animated.Text
                style={[
                  styles.readingNumber,
                  {
                    opacity: futureOpacity,
                    transform: [{ translateX: futureTranslateX }],
                  }
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {reading.futureHexagram}. {futureHexagramData?.chinese} · {futureHexagramData?.pinyin}
              </Animated.Text>
            </View>
          ) : (
            <View style={styles.staticTextContainer}>
              <Text style={styles.readingNumber} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {reading.hexagramNumber}. {currentHexagramData?.chinese} · {currentHexagramData?.pinyin}
              </Text>
            </View>
          )}
          {hasTransition ? (
            <View style={styles.animatedTextContainer}>
              <Animated.Text
                style={[
                  styles.readingName,
                  {
                    opacity: currentOpacity,
                    transform: [{ translateX: currentTranslateX }],
                    position: 'absolute',
                  }
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {currentHexagramData?.name || reading.hexagramName}
              </Animated.Text>
              <Animated.Text
                style={[
                  styles.readingName,
                  {
                    opacity: futureOpacity,
                    transform: [{ translateX: futureTranslateX }],
                  }
                ]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {futureHexagramData?.name}
              </Animated.Text>
            </View>
          ) : (
            <View style={styles.staticTextContainer}>
              <Text style={styles.readingName} numberOfLines={1} maxFontSizeMultiplier={1.3}>{currentHexagramData?.name || reading.hexagramName}</Text>
            </View>
          )}
          {reading.aiInterpretation ? (
            <View style={styles.oracleBadge}>
              <Ionicons name="sparkles" size={9} color={dynamicTheme.colors.goldPrimary} />
              <Text style={styles.oracleBadgeText} maxFontSizeMultiplier={1}>{t('readingItem.oracleBadge')}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.readingMeta}>
          {showDate && (
            <View style={styles.dateContainer}>
              <Text style={styles.readingDate} maxFontSizeMultiplier={1.2}>
                {dateFormatter(reading.timestamp)}
              </Text>
              <Text style={styles.readingTime} maxFontSizeMultiplier={1.2}>
                {formatTime(reading.timestamp)}
              </Text>
            </View>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textSecondary} />
      </View>
    </HexagramContextMenu>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  readingItem: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.compact,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.default,
  },
  hexagramContainer: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readingHeader: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readingInfo: {
    flex: 1,
    paddingRight: theme.spacing.compact,
  },
  animatedTextContainer: {
    position: 'relative',
    height: 22,
    overflow: 'hidden',
  },
  staticTextContainer: {
    height: 22,
    justifyContent: 'center',
  },
  animatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readingNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.tight / 2,
  },
  transitionArrow: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    fontWeight: theme.typography.fontWeight.regular,
    marginBottom: theme.spacing.tight / 2,
  },
  readingName: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  readingMeta: {
    alignItems: 'flex-end',
    gap: theme.spacing.tight,
  },
  dateContainer: {
    alignItems: 'flex-end',
  },
  readingDate: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  readingTime: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    marginTop: 2,
  },
  oracleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
    backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.subtle),
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.radius.round,
    marginTop: theme.spacing.tight,
  },
  oracleBadgeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: 9,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wide,
    textTransform: 'uppercase',
  },
});

// Memoize component to prevent unnecessary re-renders
export const ReadingListItem = React.memo(ReadingListItemComponent, (prevProps, nextProps) => {
  // Only re-render if reading data or callbacks change
  return (
    prevProps.reading.id === nextProps.reading.id &&
    prevProps.reading.hexagramNumber === nextProps.reading.hexagramNumber &&
    prevProps.reading.hexagramName === nextProps.reading.hexagramName &&
    prevProps.reading.hexagramChinese === nextProps.reading.hexagramChinese &&
    prevProps.reading.timestamp === nextProps.reading.timestamp &&
    prevProps.reading.changingLines.length === nextProps.reading.changingLines.length &&
    !!prevProps.reading.aiInterpretation === !!nextProps.reading.aiInterpretation &&
    prevProps.showDate === nextProps.showDate &&
    prevProps.onPress === nextProps.onPress &&
    prevProps.formatDate === nextProps.formatDate
  );
});
