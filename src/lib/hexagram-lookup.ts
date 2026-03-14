/**
 * Hexagram visual composition data
 * Maps hexagram numbers to their upper and lower trigrams
 * and line patterns for rendering
 */

export interface TrigramInfo {
  name: string;
  chineseName: string;
  symbol: string;
  lines: [boolean, boolean, boolean]; // true = yang (solid), false = yin (broken)
  element: string;
  direction: string;
  family: string;
  attribute: string;
}

// The 8 trigrams (reading bottom to top)
export const trigrams: { [key: string]: TrigramInfo } = {
  heaven: {
    name: 'Heaven',
    chineseName: '乾 (Qián)',
    symbol: '☰',
    lines: [true, true, true],
    element: 'Metal',
    direction: 'Northwest',
    family: 'Father',
    attribute: 'Creative, Strong'
  },
  earth: {
    name: 'Earth',
    chineseName: '坤 (Kūn)',
    symbol: '☷',
    lines: [false, false, false],
    element: 'Earth',
    direction: 'Southwest',
    family: 'Mother',
    attribute: 'Receptive, Yielding'
  },
  thunder: {
    name: 'Thunder',
    chineseName: '震 (Zhèn)',
    symbol: '☳',
    lines: [true, false, false],
    element: 'Wood',
    direction: 'East',
    family: 'Eldest Son',
    attribute: 'Arousing, Movement'
  },
  water: {
    name: 'Water',
    chineseName: '坎 (Kǎn)',
    symbol: '☵',
    lines: [false, true, false],
    element: 'Water',
    direction: 'North',
    family: 'Middle Son',
    attribute: 'Abysmal, Danger'
  },
  mountain: {
    name: 'Mountain',
    chineseName: '艮 (Gèn)',
    symbol: '☶',
    lines: [false, false, true],
    element: 'Earth',
    direction: 'Northeast',
    family: 'Youngest Son',
    attribute: 'Keeping Still'
  },
  wind: {
    name: 'Wind',
    chineseName: '巽 (Xùn)',
    symbol: '☴',
    lines: [false, true, true],
    element: 'Wood',
    direction: 'Southeast',
    family: 'Eldest Daughter',
    attribute: 'Gentle, Penetrating'
  },
  fire: {
    name: 'Fire',
    chineseName: '離 (Lí)',
    symbol: '☲',
    lines: [true, false, true],
    element: 'Fire',
    direction: 'South',
    family: 'Middle Daughter',
    attribute: 'Clinging, Light'
  },
  lake: {
    name: 'Lake',
    chineseName: '兌 (Duì)',
    symbol: '☱',
    lines: [true, true, false],
    element: 'Metal',
    direction: 'West',
    family: 'Youngest Daughter',
    attribute: 'Joyous, Pleasure'
  }
};

// Hexagram composition (upper trigram, lower trigram)
// King Wen sequence
export const hexagramComposition: { [key: number]: { upper: string; lower: string } } = {
  1: { upper: 'heaven', lower: 'heaven' },
  2: { upper: 'earth', lower: 'earth' },
  3: { upper: 'water', lower: 'thunder' },
  4: { upper: 'mountain', lower: 'water' },
  5: { upper: 'water', lower: 'heaven' },
  6: { upper: 'heaven', lower: 'water' },
  7: { upper: 'earth', lower: 'water' },
  8: { upper: 'water', lower: 'earth' },
  9: { upper: 'wind', lower: 'heaven' },
  10: { upper: 'heaven', lower: 'lake' },
  11: { upper: 'earth', lower: 'heaven' },
  12: { upper: 'heaven', lower: 'earth' },
  13: { upper: 'heaven', lower: 'fire' },
  14: { upper: 'fire', lower: 'heaven' },
  15: { upper: 'earth', lower: 'mountain' },
  16: { upper: 'thunder', lower: 'earth' },
  17: { upper: 'lake', lower: 'thunder' },
  18: { upper: 'mountain', lower: 'wind' },
  19: { upper: 'earth', lower: 'lake' },
  20: { upper: 'wind', lower: 'earth' },
  21: { upper: 'fire', lower: 'thunder' },
  22: { upper: 'mountain', lower: 'fire' },
  23: { upper: 'mountain', lower: 'earth' },
  24: { upper: 'earth', lower: 'thunder' },
  25: { upper: 'heaven', lower: 'thunder' },
  26: { upper: 'mountain', lower: 'heaven' },
  27: { upper: 'mountain', lower: 'thunder' },
  28: { upper: 'lake', lower: 'wind' },
  29: { upper: 'water', lower: 'water' },
  30: { upper: 'fire', lower: 'fire' },
  31: { upper: 'lake', lower: 'mountain' },
  32: { upper: 'thunder', lower: 'wind' },
  33: { upper: 'heaven', lower: 'mountain' },
  34: { upper: 'thunder', lower: 'heaven' },
  35: { upper: 'fire', lower: 'earth' },
  36: { upper: 'earth', lower: 'fire' },
  37: { upper: 'wind', lower: 'fire' },
  38: { upper: 'fire', lower: 'lake' },
  39: { upper: 'water', lower: 'mountain' },
  40: { upper: 'thunder', lower: 'water' },
  41: { upper: 'mountain', lower: 'lake' },
  42: { upper: 'wind', lower: 'thunder' },
  43: { upper: 'lake', lower: 'heaven' },
  44: { upper: 'heaven', lower: 'wind' },
  45: { upper: 'lake', lower: 'earth' },
  46: { upper: 'earth', lower: 'wind' },
  47: { upper: 'lake', lower: 'water' },
  48: { upper: 'water', lower: 'wind' },
  49: { upper: 'lake', lower: 'fire' },
  50: { upper: 'fire', lower: 'wind' },
  51: { upper: 'thunder', lower: 'thunder' },
  52: { upper: 'mountain', lower: 'mountain' },
  53: { upper: 'wind', lower: 'mountain' },
  54: { upper: 'thunder', lower: 'lake' },
  55: { upper: 'thunder', lower: 'fire' },
  56: { upper: 'fire', lower: 'mountain' },
  57: { upper: 'wind', lower: 'wind' },
  58: { upper: 'lake', lower: 'lake' },
  59: { upper: 'wind', lower: 'water' },
  60: { upper: 'water', lower: 'lake' },
  61: { upper: 'wind', lower: 'lake' },
  62: { upper: 'thunder', lower: 'mountain' },
  63: { upper: 'water', lower: 'fire' },
  64: { upper: 'fire', lower: 'water' }
};

/**
 * Get the complete line pattern for a hexagram (bottom to top)
 */
export function getHexagramLines(hexagramNumber: number): boolean[] {
  const composition = hexagramComposition[hexagramNumber];
  if (!composition) return [];

  const lowerTrigram = trigrams[composition.lower];
  const upperTrigram = trigrams[composition.upper];

  return [...lowerTrigram.lines, ...upperTrigram.lines];
}

/**
 * Get trigram info for a hexagram
 */
export function getHexagramTrigrams(hexagramNumber: number) {
  const composition = hexagramComposition[hexagramNumber];
  if (!composition) return null;

  return {
    upper: { ...trigrams[composition.upper], key: composition.upper },
    lower: { ...trigrams[composition.lower], key: composition.lower },
  };
}
