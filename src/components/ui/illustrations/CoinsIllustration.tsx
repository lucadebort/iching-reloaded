import React from 'react';
import Svg, { Circle, Line, G, Path } from 'react-native-svg';
import { useTheme } from '../../../contexts/ThemeContext';
import { withOpacity } from '../../../design/theme';

/**
 * Minimalist three-coin illustration — 3 circles arranged in a triangle
 * with yin-yang motif inside each. Geist/Anthropic style.
 */
export function CoinsIllustration({ size = 120 }: { size?: number }) {
  const { theme } = useTheme();
  const cx = size / 2;
  const cy = size / 2;
  const coinR = size * 0.15;
  const strokeColor = theme.colors.goldMuted;
  const fillColor = withOpacity(theme.colors.goldPrimary, theme.opacity.faint);

  // Triangle arrangement (top, bottom-left, bottom-right)
  const spread = size * 0.22;
  const coins = [
    { x: cx, y: cy - spread * 0.7 },
    { x: cx - spread, y: cy + spread * 0.5 },
    { x: cx + spread, y: cy + spread * 0.5 },
  ];

  // Simple yin-yang path inside a coin
  const yinYangPath = (coinX: number, coinY: number, r: number) => {
    const hr = r * 0.4; // half radius for the S-curve
    // S-curve dividing the circle
    return `M ${coinX} ${coinY - hr}
            A ${hr * 0.5} ${hr * 0.5} 0 0 1 ${coinX} ${coinY}
            A ${hr * 0.5} ${hr * 0.5} 0 0 0 ${coinX} ${coinY + hr}`;
  };

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Subtle connecting lines between coins */}
      {coins.map((coin, i) => {
        const next = coins[(i + 1) % 3];
        return (
          <Line
            key={`connect-${i}`}
            x1={coin.x}
            y1={coin.y}
            x2={next.x}
            y2={next.y}
            stroke={strokeColor}
            strokeWidth={0.3}
            opacity={0.2}
            strokeDasharray="2,4"
          />
        );
      })}

      {/* Three coins */}
      {coins.map((coin, i) => (
        <G key={`coin-${i}`}>
          {/* Outer ring */}
          <Circle
            cx={coin.x}
            cy={coin.y}
            r={coinR}
            stroke={strokeColor}
            strokeWidth={0.8}
            fill={fillColor}
          />

          {/* Inner square hole (traditional Chinese coin) */}
          <G opacity={0.5}>
            {/* Square represented by 4 lines */}
            {(() => {
              const sq = coinR * 0.25;
              return (
                <>
                  <Line x1={coin.x - sq} y1={coin.y - sq} x2={coin.x + sq} y2={coin.y - sq} stroke={strokeColor} strokeWidth={0.6} />
                  <Line x1={coin.x + sq} y1={coin.y - sq} x2={coin.x + sq} y2={coin.y + sq} stroke={strokeColor} strokeWidth={0.6} />
                  <Line x1={coin.x + sq} y1={coin.y + sq} x2={coin.x - sq} y2={coin.y + sq} stroke={strokeColor} strokeWidth={0.6} />
                  <Line x1={coin.x - sq} y1={coin.y + sq} x2={coin.x - sq} y2={coin.y - sq} stroke={strokeColor} strokeWidth={0.6} />
                </>
              );
            })()}
          </G>

          {/* Subtle decorative ring */}
          <Circle
            cx={coin.x}
            cy={coin.y}
            r={coinR * 0.7}
            stroke={strokeColor}
            strokeWidth={0.3}
            fill="none"
            opacity={0.3}
          />
        </G>
      ))}

      {/* Central subtle dot */}
      <Circle cx={cx} cy={cy + spread * 0.1} r={1.5} fill={strokeColor} opacity={0.3} />
    </Svg>
  );
}
