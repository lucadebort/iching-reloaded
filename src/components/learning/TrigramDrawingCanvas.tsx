import { View, Text, StyleSheet, Animated, GestureResponderEvent } from 'react-native';
import { useRef, useState, forwardRef, useImperativeHandle, useCallback } from 'react';
import Svg, { Path, Line } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { sounds } from '../../design/sounds';
import React from 'react';

// Create animated Path component
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  type: 'unbroken' | 'broken' | null;
}

export interface TrigramDrawingCanvasRef {
  clear: () => void;
  undo: () => void;
  canUndo: () => boolean;
  check: () => string | null;
  canCheck: () => boolean;
}

interface TrigramDrawingCanvasProps {
  onComplete?: (binary: string) => void;
  expectedBinary?: string;
  onClear?: () => void;
  onLineComplete?: (completedCount: number) => void;
  onInvalidStroke?: () => void;
}

const LINE_HEIGHT = 80;
const LINE_SPACING = 32;
const CANVAS_HEIGHT = LINE_HEIGHT * 3 + LINE_SPACING * 2 + 80;
const CANVAS_WIDTH = 280;
const LINE_PADDING = 20;
const LINE_WIDTH = CANVAS_WIDTH - (LINE_PADDING * 2);
const BROKEN_GAP = 40;

const TrigramDrawingCanvas = forwardRef<TrigramDrawingCanvasRef, TrigramDrawingCanvasProps>(
  ({ onComplete, onClear, onLineComplete, onInvalidStroke }, ref) => {
    const { theme: dynamicTheme } = useTheme();
    const { t } = useTranslation();
    const [strokes, setStrokes] = useState<Stroke[]>([]);
    const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
    const [completedLines, setCompletedLines] = useState<('unbroken' | 'broken')[]>([]);
    const [invalidStroke, setInvalidStroke] = useState<Point[]>([]);
    const [history, setHistory] = useState<{ strokes: Stroke[], completedLines: ('unbroken' | 'broken')[] }[]>([]);

    const straightenAnimation = useRef(new Animated.Value(0)).current;
    const invalidStrokeOpacity = useRef(new Animated.Value(1)).current;
    const currentStrokeRef = useRef<Point[]>([]);
    const canvasRef = useRef<View>(null);

    const saveToHistory = () => {
      setHistory(prev => [...prev, { strokes: [...strokes], completedLines: [...completedLines] }]);
    };

    useImperativeHandle(ref, () => ({
      clear: () => {
        setStrokes([]);
        setCurrentStroke([]);
        setCompletedLines([]);
        setHistory([]);
        currentStrokeRef.current = [];
        if (onClear) onClear();
      },
      undo: () => {
        if (history.length > 0) {
          const previousState = history[history.length - 1];
          setStrokes(previousState.strokes);
          setCompletedLines(previousState.completedLines);
          setHistory(prev => prev.slice(0, -1));
          const completedCount = previousState.completedLines.filter(Boolean).length;
          if (onLineComplete) onLineComplete(completedCount);
          if (onClear) onClear();
        }
      },
      canUndo: () => history.length > 0,
      check: () => {
        if (completedLines.filter(Boolean).length === 3) {
          return completedLines.map(line => line === 'unbroken' ? '1' : '0').join('');
        }
        return null;
      },
      canCheck: () => completedLines.filter(Boolean).length === 3,
    }), [completedLines, strokes, history, onClear, onLineComplete]);

    const getLineSlot = (avgY: number): number => {
      const linePositions = [
        LINE_HEIGHT / 2 + 40 + (LINE_HEIGHT + LINE_SPACING) * 2,
        LINE_HEIGHT / 2 + 40 + LINE_HEIGHT + LINE_SPACING,
        LINE_HEIGHT / 2 + 40,
      ];
      let closestLine = 0;
      let minDistance = Math.abs(avgY - linePositions[0]);
      for (let i = 1; i < linePositions.length; i++) {
        const distance = Math.abs(avgY - linePositions[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestLine = i;
        }
      }
      return closestLine;
    };

    const isValidStroke = (points: Point[]): boolean => {
      if (points.length < 3) return false;
      const xValues = points.map(p => p.x);
      const yValues = points.map(p => p.y);
      const minX = Math.min(...xValues);
      const maxX = Math.max(...xValues);
      const minY = Math.min(...yValues);
      const maxY = Math.max(...yValues);
      const coverage = maxX - minX;
      const verticalSpread = maxY - minY;
      if (coverage < LINE_WIDTH * 0.10) return false;
      if (verticalSpread > LINE_HEIGHT * 0.20) return false;
      let directionChanges = 0;
      let lastDirection: 'up' | 'down' | null = null;
      for (let i = 1; i < points.length; i++) {
        const yDiff = points[i].y - points[i - 1].y;
        if (Math.abs(yDiff) > 3) {
          const currentDirection: 'up' | 'down' = yDiff > 0 ? 'down' : 'up';
          if (lastDirection && currentDirection !== lastDirection) directionChanges++;
          lastDirection = currentDirection;
        }
      }
      if (directionChanges > 3) return false;
      return true;
    };

    const analyzeStroke = (points: Point[]): 'unbroken' | 'broken' => {
      if (points.length < 2) return 'unbroken';
      const xValues = points.map(p => p.x);
      const yValues = points.map(p => p.y);
      const minX = Math.min(...xValues);
      const maxX = Math.max(...xValues);
      const minY = Math.min(...yValues);
      const maxY = Math.max(...yValues);
      const coverage = maxX - minX;
      const verticalSpread = maxY - minY;
      if (verticalSpread > LINE_HEIGHT * 0.25) return 'broken';
      const centerX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
      const canvasCenter = CANVAS_WIDTH / 2;
      if (coverage < LINE_WIDTH * 0.6 && (centerX < canvasCenter || centerX > canvasCenter)) {
        return 'broken';
      }
      return 'unbroken';
    };

    const processStrokeEnd = useCallback((strokePoints: Point[]) => {
      if (strokePoints.length < 2) {
        setCurrentStroke([]);
        currentStrokeRef.current = [];
        return;
      }

      if (!isValidStroke(strokePoints)) {
        setInvalidStroke(strokePoints);
        setCurrentStroke([]);
        currentStrokeRef.current = [];
        invalidStrokeOpacity.setValue(1);
        haptics.warning();
        Animated.timing(invalidStrokeOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            setInvalidStroke([]);
            invalidStrokeOpacity.setValue(1);
          }
        });
        if (onInvalidStroke) onInvalidStroke();
        return;
      }

      const avgY = strokePoints.reduce((sum, p) => sum + p.y, 0) / strokePoints.length;
      const lineSlot = getLineSlot(avgY);
      const strokeType = analyzeStroke(strokePoints);

      if (completedLines[lineSlot]) {
        haptics.warning();
        setCurrentStroke([]);
        currentStrokeRef.current = [];
        return;
      }

      const existingStrokesForLine = strokes.filter(s => {
        const sAvgY = s.points.reduce((sum, p) => sum + p.y, 0) / s.points.length;
        return getLineSlot(sAvgY) === lineSlot;
      });

      if (strokeType === 'broken' && existingStrokesForLine.length === 0) {
        haptics.selection();
        saveToHistory();
        setStrokes(prev => [...prev, { points: strokePoints, type: strokeType }]);
        setCurrentStroke([]);
        currentStrokeRef.current = [];
      } else if (strokeType === 'broken' && existingStrokesForLine.length === 1) {
        // Sacred haptic & sound: Yin line (broken, receptive energy)
        haptics.yinLine();
        sounds.yinLine();
        const newCompleted = [...completedLines];
        newCompleted[lineSlot] = 'broken';
        setCompletedLines(newCompleted);
        Animated.spring(straightenAnimation, {
          toValue: 1,
          useNativeDriver: false,
          tension: 40,
          friction: 7,
        }).start(() => straightenAnimation.setValue(0));
        setStrokes(prev => [...prev, { points: strokePoints, type: strokeType }]);
        setCurrentStroke([]);
        currentStrokeRef.current = [];
        const completedCount = newCompleted.filter(Boolean).length;
        if (onLineComplete) onLineComplete(completedCount);
        if (completedCount === 3) {
          // Sacred completion: All three lines drawn
          setTimeout(() => {
            haptics.trigramComplete();
            if (onComplete) {
              const binary = newCompleted.map(line => line === 'unbroken' ? '1' : '0').join('');
              onComplete(binary);
            }
          }, 300);
        }
      } else if (strokeType === 'unbroken') {
        // Sacred haptic & sound: Yang line (unbroken, creative energy)
        haptics.yangLine();
        sounds.yangLine();
        saveToHistory();
        const newCompleted = [...completedLines];
        newCompleted[lineSlot] = 'unbroken';
        setCompletedLines(newCompleted);
        Animated.spring(straightenAnimation, {
          toValue: 1,
          useNativeDriver: false,
          tension: 40,
          friction: 7,
        }).start(() => straightenAnimation.setValue(0));
        setStrokes(prev => [...prev, { points: strokePoints, type: strokeType }]);
        setCurrentStroke([]);
        currentStrokeRef.current = [];
        const completedCount = newCompleted.filter(Boolean).length;
        if (onLineComplete) onLineComplete(completedCount);
        if (completedCount === 3) {
          // Sacred completion: All three lines drawn
          setTimeout(() => {
            haptics.trigramComplete();
            if (onComplete) {
              const binary = newCompleted.map(line => line === 'unbroken' ? '1' : '0').join('');
              onComplete(binary);
            }
          }, 300);
        }
      }
    }, [completedLines, strokes, onComplete, onLineComplete, onInvalidStroke, invalidStrokeOpacity, straightenAnimation]);

    // Touch handlers using React Native's built-in responder system
    const handleTouchStart = useCallback((event: GestureResponderEvent) => {
      const { locationX, locationY } = event.nativeEvent;
      currentStrokeRef.current = [{ x: locationX, y: locationY }];
      setCurrentStroke([{ x: locationX, y: locationY }]);
    }, []);

    const handleTouchMove = useCallback((event: GestureResponderEvent) => {
      const { locationX, locationY } = event.nativeEvent;
      currentStrokeRef.current = [...currentStrokeRef.current, { x: locationX, y: locationY }];
      setCurrentStroke([...currentStrokeRef.current]);
    }, []);

    const handleTouchEnd = useCallback(() => {
      processStrokeEnd(currentStrokeRef.current);
    }, [processStrokeEnd]);

    const pointsToPath = (points: Point[]): string => {
      if (points.length === 0) return '';
      let path = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        path += ` L ${points[i].x} ${points[i].y}`;
      }
      return path;
    };

    const getLineY = (slot: number): number => {
      return LINE_HEIGHT / 2 + 40 + (2 - slot) * (LINE_HEIGHT + LINE_SPACING);
    };

    const styles = createStyles(dynamicTheme);

    return (
      <View style={styles.container}>
        <View style={styles.canvasRow}>
          <View style={styles.indicators}>
            {[t('drawingCanvas.lineFirst'), t('drawingCanvas.lineSecond'), t('drawingCanvas.lineThird')].map((label, index) => (
              <View key={index} style={[styles.indicator, { top: getLineY(index) - 10 }]}>
                <Text style={styles.indicatorText}>{label}</Text>
              </View>
            ))}
          </View>

          <View
            ref={canvasRef}
            style={styles.canvas}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={handleTouchStart}
            onResponderMove={handleTouchMove}
            onResponderRelease={handleTouchEnd}
            onResponderTerminate={handleTouchEnd}
          >
            <Svg width={CANVAS_WIDTH} height={CANVAS_HEIGHT}>
              {[0, 1, 2].map(slot => (
                <Line
                  key={`guide-${slot}`}
                  x1={LINE_PADDING}
                  y1={getLineY(slot)}
                  x2={LINE_PADDING + LINE_WIDTH}
                  y2={getLineY(slot)}
                  stroke={dynamicTheme.colors.goldMuted}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  opacity={completedLines[slot] ? 0 : 0.4}
                />
              ))}

              {invalidStroke.length > 0 && (
                <AnimatedPath
                  d={pointsToPath(invalidStroke)}
                  stroke={dynamicTheme.colors.textTertiary}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  opacity={invalidStrokeOpacity}
                />
              )}

              {currentStroke.length > 0 && (
                <Path
                  d={pointsToPath(currentStroke)}
                  stroke={dynamicTheme.colors.goldLight}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  opacity={0.8}
                />
              )}

              {strokes.filter(s => {
                const avgY = s.points.reduce((sum, p) => sum + p.y, 0) / s.points.length;
                const slot = getLineSlot(avgY);
                return !completedLines[slot];
              }).map((stroke, index) => (
                <Path
                  key={`stroke-${index}`}
                  d={pointsToPath(stroke.points)}
                  stroke={dynamicTheme.colors.goldMuted}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  opacity={0.6}
                />
              ))}

              {completedLines.map((lineType, slot) => {
                if (!lineType) return null;
                const y = getLineY(slot);
                if (lineType === 'unbroken') {
                  return (
                    <Line
                      key={`line-${slot}`}
                      x1={LINE_PADDING}
                      y1={y}
                      x2={LINE_PADDING + LINE_WIDTH}
                      y2={y}
                      stroke={dynamicTheme.colors.goldPrimary}
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  );
                } else {
                  return (
                    <React.Fragment key={`line-${slot}`}>
                      <Line
                        x1={LINE_PADDING}
                        y1={y}
                        x2={LINE_PADDING + (LINE_WIDTH - BROKEN_GAP) / 2}
                        y2={y}
                        stroke={dynamicTheme.colors.goldPrimary}
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                      <Line
                        x1={LINE_PADDING + (LINE_WIDTH + BROKEN_GAP) / 2}
                        y1={y}
                        x2={LINE_PADDING + LINE_WIDTH}
                        y2={y}
                        stroke={dynamicTheme.colors.goldPrimary}
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                    </React.Fragment>
                  );
                }
              })}
            </Svg>
          </View>
        </View>
      </View>
    );
  }
);

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 48,
  },
  indicators: {
    width: 40,
    height: CANVAS_HEIGHT,
    position: 'relative',
    marginRight: 8,
  },
  indicator: {
    position: 'absolute',
    width: 40,
    height: 20,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  indicatorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  canvas: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
  },
});

export default TrigramDrawingCanvas;
