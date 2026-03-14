import React from 'react';
import Svg, { Line, Circle, G } from 'react-native-svg';
import { useTheme } from '../../../contexts/ThemeContext';
import { withOpacity } from '../../../design/theme';

/**
 * Minimalist hexagram illustration — 6 stacked lines (yin/yang mix)
 * with subtle outer circle. Represents the study path in Learn.
 * Geist/Anthropic style.
 */
export function HexagramIllustration({ size = 120 }: { size?: number }) {
  const { theme } = useTheme();
  const strokeColor = theme.colors.goldMuted;
  const cx = size / 2;

  // Hexagram 63 (After Completion): alternating yang/yin from bottom = yang,yin,yang,yin,yang,yin
  // 1=yang (solid), 0=yin (broken)
  const lines = [1, 0, 1, 0, 1, 0]; // bottom to top
  const lineCount = 6;
  const lineW = size * 0.55;
  const halfW = lineW / 2;
  const gap = size * 0.065;
  const totalH = (lineCount - 1) * gap;
  const startY = (size - totalH) / 2;
  const brokenGap = size * 0.07;
  const dotR = size * 0.018;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Faint outer circle */}
      <Circle
        cx={cx}
        cy={size / 2}
        r={size * 0.44}
        stroke={strokeColor}
        strokeWidth={0.4}
        fill={withOpacity(theme.colors.goldPrimary, theme.opacity.faint)}
        opacity={0.25}
      />

      {/* 6 hexagram lines */}
      {lines.map((isYang, i) => {
        const y = startY + (lineCount - 1 - i) * gap;
        // Bottom lines slightly more opaque (foundation of learning)
        const opacity = 0.45 + i * 0.09;

        if (isYang) {
          return (
            <G key={i}>
              <Line
                x1={cx - halfW}
                y1={y}
                x2={cx + halfW}
                y2={y}
                stroke={strokeColor}
                strokeWidth={size * 0.025}
                strokeLinecap="round"
                opacity={opacity}
              />
              {/* Small dot at right end */}
              <Circle cx={cx + halfW} cy={y} r={dotR} fill={strokeColor} opacity={opacity * 0.5} />
            </G>
          );
        } else {
          return (
            <G key={i}>
              <Line
                x1={cx - halfW}
                y1={y}
                x2={cx - brokenGap / 2}
                y2={y}
                stroke={strokeColor}
                strokeWidth={size * 0.025}
                strokeLinecap="round"
                opacity={opacity}
              />
              <Line
                x1={cx + brokenGap / 2}
                y1={y}
                x2={cx + halfW}
                y2={y}
                stroke={strokeColor}
                strokeWidth={size * 0.025}
                strokeLinecap="round"
                opacity={opacity}
              />
            </G>
          );
        }
      })}
    </Svg>
  );
}
