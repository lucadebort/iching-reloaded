import React from 'react';
import Svg, { Line, Circle, G } from 'react-native-svg';
import { useTheme } from '../../../contexts/ThemeContext';
import { withOpacity } from '../../../design/theme';

/**
 * Minimalist journal illustration — vertical timeline with entry nodes.
 * Represents the accumulation of readings over time in Journal.
 * Geist/Anthropic style.
 */
export function JournalIllustration({ size = 120 }: { size?: number }) {
  const { theme } = useTheme();
  const strokeColor = theme.colors.goldMuted;
  const cx = size * 0.35;

  const entries = 5;
  const topY = size * 0.15;
  const bottomY = size * 0.85;
  const step = (bottomY - topY) / (entries - 1);

  // Entry line widths — older entries (bottom) are longer
  const entryWidths = [0.45, 0.38, 0.30, 0.22, 0.14];

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Vertical spine */}
      <Line
        x1={cx}
        y1={topY}
        x2={cx}
        y2={bottomY}
        stroke={strokeColor}
        strokeWidth={0.6}
        opacity={0.25}
      />

      {/* Entry nodes + horizontal lines */}
      {Array.from({ length: entries }, (_, i) => {
        const y = topY + i * step;
        const lineW = entryWidths[i] * size;
        // Bottom entries (older) are more visible; top (newest) are faint
        const opacity = 0.7 - i * 0.1;
        const dotR = i === 0 ? size * 0.028 : size * 0.02;

        return (
          <G key={i}>
            {/* Node dot */}
            <Circle
              cx={cx}
              cy={y}
              r={dotR}
              fill={strokeColor}
              opacity={opacity}
            />
            {/* Horizontal entry line to the right */}
            <Line
              x1={cx + size * 0.05}
              y1={y}
              x2={cx + size * 0.05 + lineW}
              y2={y}
              stroke={strokeColor}
              strokeWidth={i === 0 ? size * 0.022 : size * 0.016}
              strokeLinecap="round"
              opacity={opacity * 0.8}
            />
          </G>
        );
      })}

      {/* Faint circle suggesting cyclical time */}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={size * 0.43}
        stroke={strokeColor}
        strokeWidth={0.3}
        fill={withOpacity(theme.colors.goldPrimary, theme.opacity.faint)}
        opacity={0.15}
      />
    </Svg>
  );
}
