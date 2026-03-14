/**
 * Hexagram Calculator
 * Converts line values (6, 7, 8, 9) to hexagram numbers using King Wen sequence
 */

import { logger } from '../utils/logger';

/**
 * Convert line values to hexagram number
 * @param lines Array of 6 line values (6=old yin, 7=young yang, 8=young yin, 9=old yang)
 * @returns Hexagram number (1-64)
 */
export function calculateHexagramNumber(lines: number[]): number {
  if (lines.length !== 6) {
    throw new Error('Must provide exactly 6 lines');
  }

  // Convert to binary: odd numbers (7, 9) = yang (1), even numbers (6, 8) = yin (0)
  const binary = lines.map((value) => (value % 2 === 1 ? '1' : '0')).join('');

  logger.debug('[calculateHexagramNumber] Input lines:', lines);
  logger.debug('[calculateHexagramNumber] Binary (bottom→top):', binary);

  // King Wen sequence lookup table
  // Format: 'bottomToTop' -> hexagram number
  // Binary string format: [bottom trigram (lines 1-3)][upper trigram (lines 4-6)]
  // Trigram codes: Heaven=111, Earth=000, Water=010, Fire=101, Thunder=100, Wind=011, Mountain=001, Lake=110
  const lookup: { [key: string]: number } = {
    // Lower trigram: Heaven (☰ 111)
    '111111': 1,   // ䷀ The Creative (Heaven/Heaven)
    '111000': 11,  // ䷊ Peace (Heaven/Earth)
    '111100': 34,  // ䷡ The Power of the Great (Heaven/Thunder)
    '111010': 5,   // ䷄ Waiting (Heaven/Water)
    '111001': 26,  // ䷙ The Taming Power of the Great (Heaven/Mountain)
    '111011': 9,   // ䷈ The Taming Power of the Small (Heaven/Wind)
    '111101': 14,  // ䷍ Possession in Great Measure (Heaven/Fire)
    '111110': 43,  // ䷪ Breakthrough (Heaven/Lake)

    // Lower trigram: Earth (☷ 000)
    '000111': 12,  // ䷋ Standstill (Earth/Heaven)
    '000000': 2,   // ䷁ The Receptive (Earth/Earth)
    '000100': 16,  // ䷏ Enthusiasm (Earth/Thunder)
    '000010': 8,   // ䷇ Holding Together (Earth/Water)
    '000001': 23,  // ䷖ Splitting Apart (Earth/Mountain)
    '000011': 20,  // ䷓ Contemplation (Earth/Wind)
    '000101': 35,  // ䷢ Progress (Earth/Fire)
    '000110': 45,  // ䷬ Gathering Together (Earth/Lake)

    // Lower trigram: Thunder (☳ 100)
    '100111': 25,  // ䷘ Innocence (Thunder/Heaven)
    '100000': 24,  // ䷗ Return (Thunder/Earth)
    '100100': 51,  // ䷲ The Arousing (Thunder/Thunder)
    '100010': 3,   // ䷂ Difficulty at the Beginning (Thunder/Water)
    '100001': 27,  // ䷚ The Corners of the Mouth (Thunder/Mountain)
    '100011': 42,  // ䷩ Increase (Thunder/Wind)
    '100101': 21,  // ䷔ Biting Through (Thunder/Fire)
    '100110': 17,  // ䷐ Following (Thunder/Lake)

    // Lower trigram: Water (☵ 010)
    '010111': 6,   // ䷅ Conflict (Water/Heaven)
    '010000': 7,   // ䷆ The Army (Water/Earth)
    '010100': 40,  // ䷧ Deliverance (Water/Thunder)
    '010010': 29,  // ䷜ The Abysmal (Water/Water)
    '010001': 4,   // ䷃ Youthful Folly (Water/Mountain)
    '010011': 59,  // ䷺ Dispersion (Water/Wind)
    '010101': 64,  // ䷿ Before Completion (Water/Fire)
    '010110': 47,  // ䷮ Oppression (Water/Lake)

    // Lower trigram: Mountain (☶ 001)
    '001111': 33,  // ䷠ Retreat (Mountain/Heaven)
    '001000': 15,  // ䷎ Modesty (Mountain/Earth)
    '001100': 62,  // ䷽ Preponderance of the Small (Mountain/Thunder)
    '001010': 39,  // ䷦ Obstruction (Mountain/Water)
    '001001': 52,  // ䷳ Keeping Still (Mountain/Mountain)
    '001011': 53,  // ䷴ Development (Mountain/Wind)
    '001101': 56,  // ䷷ The Wanderer (Mountain/Fire)
    '001110': 31,  // ䷞ Influence (Mountain/Lake)

    // Lower trigram: Wind (☴ 011)
    '011111': 44,  // ䷫ Coming to Meet (Wind/Heaven)
    '011000': 46,  // ䷭ Pushing Upward (Wind/Earth)
    '011100': 32,  // ䷟ Duration (Wind/Thunder)
    '011010': 48,  // ䷯ The Well (Wind/Water)
    '011001': 18,  // ䷑ Work on What Has Been Spoiled (Wind/Mountain)
    '011011': 57,  // ䷸ The Gentle (Wind/Wind)
    '011101': 50,  // ䷱ The Caldron (Wind/Fire)
    '011110': 28,  // ䷛ Preponderance of the Great (Wind/Lake)

    // Lower trigram: Fire (☲ 101)
    '101111': 13,  // ䷌ Fellowship with Men (Fire/Heaven)
    '101000': 36,  // ䷣ Darkening of the Light (Fire/Earth)
    '101100': 55,  // ䷶ Abundance (Fire/Thunder)
    '101010': 63,  // ䷾ After Completion (Fire/Water)
    '101001': 22,  // ䷕ Grace (Fire/Mountain)
    '101011': 37,  // ䷤ The Family (Fire/Wind)
    '101101': 30,  // ䷝ The Clinging (Fire/Fire)
    '101110': 49,  // ䷰ Revolution (Fire/Lake)

    // Lower trigram: Lake (☱ 110)
    '110111': 10,  // ䷉ Treading (Lake/Heaven)
    '110000': 19,  // ䷒ Approach (Lake/Earth)
    '110100': 54,  // ䷵ The Marrying Maiden (Lake/Thunder)
    '110010': 60,  // ䷻ Limitation (Lake/Water)
    '110001': 41,  // ䷨ Decrease (Lake/Mountain)
    '110011': 61,  // ䷼ Inner Truth (Lake/Wind)
    '110101': 38,  // ䷥ Opposition (Lake/Fire)
    '110110': 58,  // ䷹ The Joyous (Lake/Lake)
  };

  const hexagramNumber = lookup[binary];

  if (!hexagramNumber) {
    logger.error('[calculateHexagramNumber] Invalid binary pattern:', binary, 'from lines:', lines);
    return 1; // Fallback to hexagram 1
  }

  logger.debug('[calculateHexagramNumber] Result: Hexagram', hexagramNumber);
  return hexagramNumber;
}

/**
 * Calculate future hexagram from changing lines
 * @param lines Original line values with changing lines (6 or 9)
 * @returns Future hexagram number, or null if no changing lines
 */
export function calculateFutureHexagram(lines: number[]): number | null {
  const hasChangingLines = lines.some((value) => value === 6 || value === 9);

  if (!hasChangingLines) {
    logger.debug('[calculateFutureHexagram] No changing lines');
    return null;
  }

  // Transform changing lines: 6 (old yin) → 7 (young yang), 9 (old yang) → 8 (young yin)
  const futureLines = lines.map((value) => {
    if (value === 6) return 7;
    if (value === 9) return 8;
    return value;
  });

  logger.debug('[calculateFutureHexagram] Original lines:', lines);
  logger.debug('[calculateFutureHexagram] Transformed lines:', futureLines);

  return calculateHexagramNumber(futureLines);
}

/**
 * Identify which lines are changing
 * @param lines Line values
 * @returns 1-indexed array of changing line positions (bottom = 1, top = 6)
 */
export function getChangingLines(lines: number[]): number[] {
  const changingLines: number[] = [];
  lines.forEach((value, index) => {
    if (value === 6 || value === 9) {
      changingLines.push(index + 1); // Convert to 1-indexed
    }
  });
  return changingLines;
}
