import React from 'react';
import Svg, { Circle, Line, G } from 'react-native-svg';
import { useTheme } from '../../../contexts/ThemeContext';
import { withOpacity } from '../../../design/theme';

/**
 * Minimalist bagua illustration — 8 trigrams arranged in a circle
 * with subtle geometric connections. Geist/Anthropic style.
 */
export function BaguaIllustration({ size = 120 }: { size?: number }) {
  const { theme } = useTheme();
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.42;
  const innerR = size * 0.18;
  const strokeColor = theme.colors.goldMuted;
  const fillColor = withOpacity(theme.colors.goldPrimary, theme.opacity.faint);

  // 8 positions around the circle (45° apart)
  const positions = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 8 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * outerR,
      y: cy + Math.sin(angle) * outerR,
    };
  });

  // Binary patterns for the 8 trigrams (top to bottom: bit0=top, bit2=bottom)
  const trigramBinaries = ['111', '000', '010', '101', '100', '011', '001', '110'];
  const lineLen = size * 0.06;
  const lineGap = lineLen * 0.5;
  const lineSpacing = size * 0.025;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Central circle */}
      <Circle cx={cx} cy={cy} r={innerR} stroke={strokeColor} strokeWidth={0.5} fill={fillColor} opacity={0.5} />

      {/* Outer connecting circle (very faint) */}
      <Circle cx={cx} cy={cy} r={outerR} stroke={strokeColor} strokeWidth={0.3} fill="none" opacity={0.2} />

      {/* Radial lines from center to each trigram position */}
      {positions.map((pos, i) => (
        <Line
          key={`radial-${i}`}
          x1={cx + ((pos.x - cx) * innerR) / outerR}
          y1={cy + ((pos.y - cy) * innerR) / outerR}
          x2={pos.x}
          y2={pos.y}
          stroke={strokeColor}
          strokeWidth={0.3}
          opacity={0.15}
        />
      ))}

      {/* Mini trigrams at each position */}
      {positions.map((pos, i) => {
        const binary = trigramBinaries[i];
        const angle = (i * Math.PI * 2) / 8 - Math.PI / 2;
        // Rotate trigram lines perpendicular to radial direction
        const perpAngle = angle + Math.PI / 2;
        const dx = Math.cos(perpAngle);
        const dy = Math.sin(perpAngle);

        return (
          <G key={`trigram-${i}`}>
            {/* Dot at position */}
            <Circle cx={pos.x} cy={pos.y} r={1.5} fill={strokeColor} opacity={0.6} />

            {/* Three lines of the trigram (offset from center point) */}
            {binary.split('').map((bit, lineIdx) => {
              const offset = (lineIdx - 1) * lineSpacing;
              const lx = pos.x + Math.cos(angle) * offset;
              const ly = pos.y + Math.sin(angle) * offset;

              if (bit === '1') {
                // Solid line (yang)
                return (
                  <Line
                    key={`line-${i}-${lineIdx}`}
                    x1={lx - dx * lineLen}
                    y1={ly - dy * lineLen}
                    x2={lx + dx * lineLen}
                    y2={ly + dy * lineLen}
                    stroke={strokeColor}
                    strokeWidth={1}
                    strokeLinecap="round"
                    opacity={0.7}
                  />
                );
              } else {
                // Broken line (yin) — two segments with gap
                return (
                  <G key={`line-${i}-${lineIdx}`}>
                    <Line
                      x1={lx - dx * lineLen}
                      y1={ly - dy * lineLen}
                      x2={lx - dx * lineGap}
                      y2={ly - dy * lineGap}
                      stroke={strokeColor}
                      strokeWidth={1}
                      strokeLinecap="round"
                      opacity={0.7}
                    />
                    <Line
                      x1={lx + dx * lineGap}
                      y1={ly + dy * lineGap}
                      x2={lx + dx * lineLen}
                      y2={ly + dy * lineLen}
                      stroke={strokeColor}
                      strokeWidth={1}
                      strokeLinecap="round"
                      opacity={0.7}
                    />
                  </G>
                );
              }
            })}
          </G>
        );
      })}
    </Svg>
  );
}
