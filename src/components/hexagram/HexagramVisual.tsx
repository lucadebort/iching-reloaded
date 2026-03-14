/**
 * HexagramVisual - Renders a hexagram with proper I Ching visual representation
 * Shows 6 lines from bottom to top (traditional reading order)
 */

import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { getHexagramLines } from '../../lib/hexagram-lookup';

interface HexagramVisualProps {
  hexagramNumber: number;
  size?: 'tiny' | 'small' | 'medium' | 'large';
  changingLines?: number[]; // 1-indexed line positions (1 = bottom)
  animated?: boolean;
  showChangingDots?: boolean; // Show dots next to changing lines
  futureHexagramNumber?: number; // For animated transition
  animationProgress?: Animated.Value; // 0 = current, 1 = future
  color?: string; // Optional override color
}

function HexagramVisualComponent({
  hexagramNumber,
  size = 'medium',
  changingLines = [],
  animated = false,
  showChangingDots = false,
  futureHexagramNumber,
  animationProgress,
  color,
}: HexagramVisualProps) {
  const { theme: dynamicTheme } = useTheme();
  const currentLines = getHexagramLines(hexagramNumber);
  const futureLines = futureHexagramNumber ? getHexagramLines(futureHexagramNumber) : null;

  // Size configurations
  const sizeConfig = {
    tiny: { lineWidth: 28, lineHeight: 2, gap: 3 },
    small: { lineWidth: 40, lineHeight: 3, gap: 3 },
    medium: { lineWidth: 60, lineHeight: 4, gap: 6 },
    large: { lineWidth: 80, lineHeight: 5, gap: 8 },
  };

  const { lineWidth, lineHeight, gap } = sizeConfig[size];
  const gapInLine = lineWidth * 0.25; // Gap in broken lines

  const styles = createStyles(dynamicTheme);

  // Dot size matches line height for consistent sizing
  const dotSize = lineHeight;
  const dotSpacing = 4;

  const hasAnimation = futureLines && animationProgress && changingLines.length > 0;

  // Animation interpolations for changing lines
  // Current line shrinks to the left (scales down from right)
  const currentLineScale = animationProgress?.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  // Future line grows from right (scales up from right)
  const futureLineScale = animationProgress?.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // To scale from right, we need translateX = width * (1 - scale) / 2
  // For current line: when scale goes 1->0, translateX should go 0 -> -width/2
  const currentLineTranslateX = animationProgress?.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -lineWidth / 2],
  });

  // For future line: when scale goes 0->1, translateX should go width/2 -> 0
  const futureLineTranslateX = animationProgress?.interpolate({
    inputRange: [0, 1],
    outputRange: [lineWidth / 2, 0],
  });

  const dotOpacity = animationProgress?.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  // Render an animated line segment that scales from the right
  const renderAnimatedLine = (
    isYang: boolean, 
    lineColor: string, 
    scaleValue: Animated.AnimatedInterpolation<number>,
    translateValue: Animated.AnimatedInterpolation<number>,
    width: number
  ) => {
    const finalColor = color || lineColor;
    if (isYang) {
      // Solid line - scale from right using scaleX + translateX
      return (
        <Animated.View
          style={[
            styles.line,
            {
              width: width,
              height: lineHeight,
              backgroundColor: finalColor,
              transform: [
                { translateX: translateValue },
                { scaleX: scaleValue },
              ],
            },
          ]}
        />
      );
    } else {
      // Broken line - both segments scale
      const segmentWidth = (width - gapInLine) / 2;
      // For broken line segments, adjust translateX proportionally
      const segmentTranslate = Animated.multiply(
        translateValue,
        segmentWidth / width
      );
      return (
        <View style={[styles.brokenLine, { width: width }]}>
          <Animated.View
            style={[
              styles.line,
              {
                width: segmentWidth,
                height: lineHeight,
                backgroundColor: finalColor,
                transform: [
                  { translateX: segmentTranslate },
                  { scaleX: scaleValue },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.line,
              {
                width: segmentWidth,
                height: lineHeight,
                backgroundColor: finalColor,
                transform: [
                  { translateX: segmentTranslate },
                  { scaleX: scaleValue },
                ],
              },
            ]}
          />
        </View>
      );
    }
  };

  const renderLine = (isYang: boolean, isChanging: boolean, lineColor: string) => {
    if (isYang) {
      return (
        <View
          style={[
            styles.line,
            {
              width: lineWidth,
              height: lineHeight,
              backgroundColor: lineColor,
            },
          ]}
        />
      );
    } else {
      const segmentWidth = Math.round((lineWidth - gapInLine) / 2);
      return (
        <View style={[styles.brokenLine, { width: lineWidth }]}>
          <View
            style={[
              styles.line,
              {
                width: segmentWidth,
                height: lineHeight,
                backgroundColor: lineColor,
              },
            ]}
          />
          <View
            style={[
              styles.line,
              {
                width: segmentWidth,
                height: lineHeight,
                backgroundColor: lineColor,
              },
            ]}
          />
        </View>
      );
    }
  };

  return (
    <View style={[styles.container, { width: lineWidth + (showChangingDots ? dotSize + dotSpacing : 0) }]}>
      {/* Render from top to bottom (but represent bottom to top) */}
      {currentLines.slice().reverse().map((isYang, index) => {
        const linePosition = 6 - index; // Convert to 1-indexed bottom-to-top
        const isChanging = changingLines.includes(linePosition);
        const futureIsYang = futureLines ? futureLines[5 - index] : isYang;

        const lineColor = color || (isChanging
          ? dynamicTheme.colors.goldPrimary
          : dynamicTheme.colors.textPrimary);

        return (
          <View
            key={index}
            style={[
              styles.lineRow,
              { 
                width: lineWidth + (showChangingDots ? dotSize + dotSpacing : 0),
                height: lineHeight, // Fixed height to prevent dots from affecting layout
              },
              index > 0 && { marginTop: gap }
            ]}
          >
            <View style={[styles.lineContainer, { width: lineWidth, height: lineHeight }]}>
              {hasAnimation && isChanging ? (
                // Animated changing line - current shrinks to right, future grows from right
                <View style={[styles.animatedLineContainer, { width: lineWidth }]}>
                  {/* Current line - shrinks to the right */}
                  <View style={styles.lineLayer}>
                    {renderAnimatedLine(isYang, lineColor, currentLineScale!, currentLineTranslateX!, lineWidth)}
                  </View>
                  {/* Future line - grows from the right */}
                  <View style={[styles.lineLayer, styles.lineLayerAbsolute]}>
                    {renderAnimatedLine(futureIsYang, lineColor, futureLineScale!, futureLineTranslateX!, lineWidth)}
                  </View>
                </View>
              ) : (
                // Static line
                renderLine(isYang, isChanging, lineColor)
              )}
            </View>
            {showChangingDots && (
              <Animated.View
                style={[
                  styles.changingDot,
                  {
                    width: dotSize,
                    height: dotSize,
                    borderRadius: dotSize / 2,
                    backgroundColor: isChanging ? dynamicTheme.colors.goldPrimary : 'transparent',
                    marginLeft: dotSpacing,
                    opacity: hasAnimation && isChanging ? dotOpacity : 1,
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lineContainer: {
    alignItems: 'center',
  },
  animatedLineContainer: {
    position: 'relative',
  },
  lineLayer: {
    // Styles applied inline
  },
  lineLayerAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  line: {
    borderRadius: theme.radius.subtle,
  },
  brokenLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  changingDot: {
    // Styles applied inline
  },
});

// Memoize component to prevent unnecessary re-renders
export const HexagramVisual = React.memo(HexagramVisualComponent, (prevProps, nextProps) => {
  return (
    prevProps.hexagramNumber === nextProps.hexagramNumber &&
    prevProps.size === nextProps.size &&
    prevProps.animated === nextProps.animated &&
    prevProps.showChangingDots === nextProps.showChangingDots &&
    prevProps.futureHexagramNumber === nextProps.futureHexagramNumber &&
    prevProps.animationProgress === nextProps.animationProgress &&
    JSON.stringify(prevProps.changingLines) === JSON.stringify(nextProps.changingLines)
  );
});
