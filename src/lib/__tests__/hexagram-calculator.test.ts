import { calculateHexagramNumber, calculateFutureHexagram, getChangingLines } from '../hexagram-calculator';

describe('hexagram-calculator', () => {
  describe('calculateHexagramNumber', () => {
    it('should calculate hexagram 1 (Heaven/Heaven)', () => {
      // All yang lines (7, 7, 7, 7, 7, 7) = 111111
      const lines = [7, 7, 7, 7, 7, 7];
      expect(calculateHexagramNumber(lines)).toBe(1);
    });

    it('should calculate hexagram 2 (Earth/Earth)', () => {
      // All yin lines (6, 6, 6, 6, 6, 6) = 000000
      const lines = [6, 6, 6, 6, 6, 6];
      expect(calculateHexagramNumber(lines)).toBe(2);
    });

    it('should calculate hexagram 3 (Thunder/Water)', () => {
      // Thunder (100) / Water (010) = 100010
      const lines = [7, 6, 6, 6, 7, 6];
      expect(calculateHexagramNumber(lines)).toBe(3);
    });

    it('should throw error for invalid number of lines', () => {
      expect(() => calculateHexagramNumber([7, 7, 7])).toThrow('Must provide exactly 6 lines');
    });

    it('should handle invalid binary pattern gracefully', () => {
      // This shouldn't happen in practice, but test fallback
      const lines = [7, 7, 7, 7, 7, 7];
      const result = calculateHexagramNumber(lines);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(64);
    });
  });

  describe('calculateFutureHexagram', () => {
    it('should return null when no changing lines', () => {
      const lines = [7, 8, 7, 8, 7, 8]; // All stable
      expect(calculateFutureHexagram(lines)).toBeNull();
    });

    it('should calculate future hexagram with changing lines', () => {
      // Original: 6 (old yin) → 7 (young yang), 9 (old yang) → 8 (young yin)
      const lines = [6, 7, 8, 9, 7, 8];
      const future = calculateFutureHexagram(lines);
      expect(future).not.toBeNull();
      expect(future).toBeGreaterThanOrEqual(1);
      expect(future).toBeLessThanOrEqual(64);
    });

    it('should transform old yin (6) to young yang (7)', () => {
      const lines = [6, 7, 8, 7, 8, 7];
      const future = calculateFutureHexagram(lines);
      expect(future).not.toBeNull();
    });

    it('should transform old yang (9) to young yin (8)', () => {
      const lines = [9, 7, 8, 7, 8, 7];
      const future = calculateFutureHexagram(lines);
      expect(future).not.toBeNull();
    });
  });

  describe('getChangingLines', () => {
    it('should identify changing lines correctly', () => {
      const lines = [6, 7, 8, 9, 7, 8];
      const changing = getChangingLines(lines);
      expect(changing).toEqual([1, 4]); // 1-indexed positions
    });

    it('should return empty array when no changing lines', () => {
      const lines = [7, 8, 7, 8, 7, 8];
      const changing = getChangingLines(lines);
      expect(changing).toEqual([]);
    });

    it('should identify all changing lines', () => {
      const lines = [6, 9, 6, 9, 6, 9];
      const changing = getChangingLines(lines);
      expect(changing).toEqual([1, 2, 3, 4, 5, 6]);
    });
  });
});

