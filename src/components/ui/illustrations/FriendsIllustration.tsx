import React from 'react';
import Svg, { Line, Circle, G } from 'react-native-svg';
import { useTheme } from '../../../contexts/ThemeContext';

/**
 * Minimalist friends illustration — two people (circles with trigram lines)
 * connected through a central meeting point.
 * Represents the affinity between two souls sharing hexagram readings.
 * Geist/Anthropic style, consistent with JournalIllustration etc.
 */
export function FriendsIllustration({ size = 120 }: { size?: number }) {
  const { theme } = useTheme();
  const color = theme.colors.goldMuted;
  const s = size;

  // Node positions — slightly below center to leave room for trigram lines above
  const nodeY = s * 0.58;
  const leftX = s * 0.27;
  const rightX = s * 0.73;
  const nodeR = s * 0.09;

  // Central meeting dot
  const midX = s * 0.5;
  const midY = nodeY;

  // Trigram lines above each node
  const lineW = s * 0.13;
  const lineH = s * 0.013;
  const lineGap = s * 0.028;
  // top of the 3-line stack, just above node outline
  const stackBottom = nodeY - nodeR - s * 0.028;

  // Renders one trigram stack (3 lines, alternating yang/yin)
  // pattern: array of booleans bottom→top, true=yang, false=yin
  function TrigramLines({ cx, pattern }: { cx: number; pattern: boolean[] }) {
    const breakW = s * 0.025;
    return (
      <>
        {pattern.map((isYang, i) => {
          const y = stackBottom - i * lineGap;
          const opacity = 0.35 + i * 0.07;
          if (isYang) {
            return (
              <Line
                key={i}
                x1={cx - lineW / 2}
                y1={y}
                x2={cx + lineW / 2}
                y2={y}
                stroke={color}
                strokeWidth={lineH}
                strokeLinecap="round"
                opacity={opacity}
              />
            );
          }
          const seg = (lineW - breakW) / 2;
          return (
            <G key={i}>
              <Line
                x1={cx - lineW / 2}
                y1={y}
                x2={cx - lineW / 2 + seg}
                y2={y}
                stroke={color}
                strokeWidth={lineH}
                strokeLinecap="round"
                opacity={opacity}
              />
              <Line
                x1={cx + lineW / 2 - seg}
                y1={y}
                x2={cx + lineW / 2}
                y2={y}
                stroke={color}
                strokeWidth={lineH}
                strokeLinecap="round"
                opacity={opacity}
              />
            </G>
          );
        })}
      </>
    );
  }

  return (
    <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      {/* Faint enclosing circle */}
      <Circle
        cx={s / 2}
        cy={s / 2}
        r={s * 0.43}
        stroke={color}
        strokeWidth={0.3}
        fill="none"
        opacity={0.15}
      />

      {/* Connecting line between the two nodes */}
      <Line
        x1={leftX + nodeR + s * 0.02}
        y1={nodeY}
        x2={rightX - nodeR - s * 0.02}
        y2={nodeY}
        stroke={color}
        strokeWidth={0.6}
        opacity={0.28}
      />

      {/* Left person node */}
      <Circle cx={leftX} cy={nodeY} r={nodeR} stroke={color} strokeWidth={0.8} fill="none" opacity={0.55} />
      <Circle cx={leftX} cy={nodeY} r={nodeR * 0.28} fill={color} opacity={0.5} />

      {/* Right person node */}
      <Circle cx={rightX} cy={nodeY} r={nodeR} stroke={color} strokeWidth={0.8} fill="none" opacity={0.55} />
      <Circle cx={rightX} cy={nodeY} r={nodeR * 0.28} fill={color} opacity={0.5} />

      {/* Central meeting dot — slightly larger, more prominent */}
      <Circle cx={midX} cy={midY} r={s * 0.033} fill={color} opacity={0.72} />

      {/* Trigram lines above left node — different from right (different hexagrams) */}
      <TrigramLines cx={leftX} pattern={[true, false, true]} />

      {/* Trigram lines above right node */}
      <TrigramLines cx={rightX} pattern={[false, true, true]} />
    </Svg>
  );
}
