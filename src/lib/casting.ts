/**
 * I Ching Casting Logic
 * Three-coin method and yarrow stalk simulation
 */

export type CastMethod = 'coin' | 'yarrow';
export type LineType = 6 | 7 | 8 | 9; // old yin, young yang, young yin, old yang

export interface HexagramResult {
  present: {
    lines: LineType[];
    number: number;
    name: string;
    chinese: string;
  };
  changingLines: number[]; // Indices of changing lines (0-5)
  future: {
    lines: LineType[];
    number: number;
    name: string;
    chinese: string;
  } | null;
}

/**
 * Cast a single line using three-coin method
 * - 3 heads (yang) = 9 (old yang, changing to yin)
 * - 2 heads, 1 tail = 7 (young yang, stable)
 * - 1 head, 2 tails = 8 (young yin, stable)
 * - 3 tails (yin) = 6 (old yin, changing to yang)
 */
export const castCoinLine = (): LineType => {
  let heads = 0;

  for (let i = 0; i < 3; i++) {
    if (Math.random() < 0.5) heads++;
  }

  switch (heads) {
    case 3: return 9; // Old yang (changing)
    case 2: return 7; // Young yang (stable)
    case 1: return 8; // Young yin (stable)
    case 0: return 6; // Old yin (changing)
    default: return 7;
  }
};

/**
 * Yarrow stalk method (simplified probability simulation)
 * Matches traditional probabilities:
 * - 6 (old yin): 1/16
 * - 7 (young yang): 5/16
 * - 8 (young yin): 7/16
 * - 9 (old yang): 3/16
 */
export const castYarrowLine = (): LineType => {
  const random = Math.random();

  if (random < 1/16) return 6;       // Old yin
  if (random < 6/16) return 7;       // Young yang
  if (random < 13/16) return 8;      // Young yin
  return 9;                          // Old yang
};

/**
 * Cast all 6 lines (bottom to top)
 */
export const castHexagram = (method: CastMethod = 'coin'): LineType[] => {
  const castFn = method === 'coin' ? castCoinLine : castYarrowLine;
  const lines: LineType[] = [];

  for (let i = 0; i < 6; i++) {
    lines.push(castFn());
  }

  return lines;
};

/**
 * Identify changing lines (6 or 9)
 */
export const getChangingLines = (lines: LineType[]): number[] => {
  const changing: number[] = [];
  lines.forEach((line, index) => {
    if (line === 6 || line === 9) {
      changing.push(index);
    }
  });
  return changing;
};

/**
 * Transform lines (6→7, 9→8)
 */
export const transformLines = (lines: LineType[]): LineType[] => {
  return lines.map(line => {
    if (line === 6) return 7; // Old yin becomes young yang
    if (line === 9) return 8; // Old yang becomes young yin
    return line;
  });
};

/**
 * Convert line types to boolean array (for lookup)
 * 7,9 = yang = true
 * 6,8 = yin = false
 */
export const linesToBoolean = (lines: LineType[]): boolean[] => {
  return lines.map(line => line === 7 || line === 9);
};

/**
 * Convert boolean array to King Wen sequence number
 * (Simplified - actual lookup table needed for all 64)
 */
export const getHexagramNumber = (lines: boolean[]): number => {
  // Binary conversion (placeholder - replace with actual King Wen lookup)
  const binary = lines.reverse().map(l => l ? '1' : '0').join('');
  const decimal = parseInt(binary, 2);

  // For now, return 1-64 range (needs proper King Wen mapping)
  return (decimal % 64) + 1;
};

/**
 * Get hexagram name by number (placeholder)
 */
export const getHexagramName = (number: number): { name: string; chinese: string } => {
  // Placeholder - replace with actual hexagram data
  const hexagrams: Record<number, { name: string; chinese: string }> = {
    1: { name: 'The Creative', chinese: '乾' },
    2: { name: 'The Receptive', chinese: '坤' },
    // ... Add all 64
  };

  return hexagrams[number] || { name: 'Unknown', chinese: '?' };
};
