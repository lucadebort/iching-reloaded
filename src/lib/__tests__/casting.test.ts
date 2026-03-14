import {
  castCoinLine,
  castYarrowLine,
  castHexagram,
  getChangingLines,
  transformLines,
  linesToBoolean,
  type LineType,
} from '../casting';

describe('getChangingLines', () => {
  it('returns empty array when no changing lines', () => {
    const lines: LineType[] = [7, 8, 7, 8, 7, 8];
    expect(getChangingLines(lines)).toEqual([]);
  });

  it('identifies old yin (6) as changing', () => {
    const lines: LineType[] = [6, 7, 8, 7, 8, 7];
    expect(getChangingLines(lines)).toEqual([0]);
  });

  it('identifies old yang (9) as changing', () => {
    const lines: LineType[] = [7, 8, 7, 9, 8, 7];
    expect(getChangingLines(lines)).toEqual([3]);
  });

  it('identifies multiple changing lines', () => {
    const lines: LineType[] = [6, 7, 9, 6, 8, 9];
    expect(getChangingLines(lines)).toEqual([0, 2, 3, 5]);
  });

  it('identifies all lines as changing', () => {
    const lines: LineType[] = [6, 9, 6, 9, 6, 9];
    expect(getChangingLines(lines)).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe('transformLines', () => {
  it('transforms old yin (6) to young yang (7)', () => {
    const lines: LineType[] = [6, 7, 8, 7, 8, 7];
    expect(transformLines(lines)[0]).toBe(7);
  });

  it('transforms old yang (9) to young yin (8)', () => {
    const lines: LineType[] = [7, 9, 8, 7, 8, 7];
    expect(transformLines(lines)[1]).toBe(8);
  });

  it('leaves stable lines unchanged', () => {
    const lines: LineType[] = [7, 8, 7, 8, 7, 8];
    expect(transformLines(lines)).toEqual([7, 8, 7, 8, 7, 8]);
  });

  it('transforms all changing lines at once', () => {
    const lines: LineType[] = [6, 9, 6, 9, 6, 9];
    expect(transformLines(lines)).toEqual([7, 8, 7, 8, 7, 8]);
  });

  it('does not mutate the original array', () => {
    const lines: LineType[] = [6, 9, 7, 8, 6, 9];
    const original = [...lines];
    transformLines(lines);
    expect(lines).toEqual(original);
  });
});

describe('linesToBoolean', () => {
  it('maps yang lines (7, 9) to true', () => {
    const lines: LineType[] = [7, 9, 7, 9, 7, 9];
    expect(linesToBoolean(lines)).toEqual([true, true, true, true, true, true]);
  });

  it('maps yin lines (6, 8) to false', () => {
    const lines: LineType[] = [6, 8, 6, 8, 6, 8];
    expect(linesToBoolean(lines)).toEqual([false, false, false, false, false, false]);
  });

  it('maps mixed lines correctly', () => {
    const lines: LineType[] = [7, 6, 9, 8, 7, 6];
    expect(linesToBoolean(lines)).toEqual([true, false, true, false, true, false]);
  });
});

describe('castCoinLine', () => {
  it('always returns a valid line type (6, 7, 8, or 9)', () => {
    for (let i = 0; i < 200; i++) {
      const line = castCoinLine();
      expect([6, 7, 8, 9]).toContain(line);
    }
  });

  it('produces all four line types over many iterations', () => {
    const results = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      results.add(castCoinLine());
    }
    expect(results).toEqual(new Set([6, 7, 8, 9]));
  });
});

describe('castYarrowLine', () => {
  it('always returns a valid line type (6, 7, 8, or 9)', () => {
    for (let i = 0; i < 200; i++) {
      const line = castYarrowLine();
      expect([6, 7, 8, 9]).toContain(line);
    }
  });

  it('produces all four line types over many iterations', () => {
    const results = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      results.add(castYarrowLine());
    }
    expect(results).toEqual(new Set([6, 7, 8, 9]));
  });

  it('produces yin (8) more often than yang (7) — yarrow probability', () => {
    const counts: Record<number, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
    const N = 10000;
    for (let i = 0; i < N; i++) {
      counts[castYarrowLine()]++;
    }
    // Yarrow: 8 has probability 7/16 ≈ 43.75%, 7 has 5/16 ≈ 31.25%
    expect(counts[8]).toBeGreaterThan(counts[7]);
  });
});

describe('castHexagram', () => {
  it('returns exactly 6 lines', () => {
    expect(castHexagram('coin')).toHaveLength(6);
    expect(castHexagram('yarrow')).toHaveLength(6);
  });

  it('defaults to coin method', () => {
    const lines = castHexagram();
    expect(lines).toHaveLength(6);
    lines.forEach(line => expect([6, 7, 8, 9]).toContain(line));
  });

  it('all lines are valid types', () => {
    for (let i = 0; i < 50; i++) {
      const lines = castHexagram('coin');
      lines.forEach(line => expect([6, 7, 8, 9]).toContain(line));
    }
  });
});
