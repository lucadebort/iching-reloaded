import {
  trigrams,
  hexagramComposition,
  getHexagramLines,
  getHexagramTrigrams,
} from '../hexagram-lookup';

describe('trigrams data', () => {
  it('has exactly 8 trigrams', () => {
    expect(Object.keys(trigrams)).toHaveLength(8);
  });

  it('each trigram has 3 boolean lines', () => {
    for (const [key, trigram] of Object.entries(trigrams)) {
      expect(trigram.lines).toHaveLength(3);
      trigram.lines.forEach(line => {
        expect(typeof line).toBe('boolean');
      });
    }
  });

  it('heaven is all yang', () => {
    expect(trigrams.heaven.lines).toEqual([true, true, true]);
  });

  it('earth is all yin', () => {
    expect(trigrams.earth.lines).toEqual([false, false, false]);
  });
});

describe('hexagramComposition', () => {
  it('has all 64 hexagrams', () => {
    expect(Object.keys(hexagramComposition)).toHaveLength(64);
  });

  it('every entry references valid trigrams', () => {
    const validTrigrams = Object.keys(trigrams);
    for (let i = 1; i <= 64; i++) {
      const comp = hexagramComposition[i];
      expect(comp).toBeDefined();
      expect(validTrigrams).toContain(comp.upper);
      expect(validTrigrams).toContain(comp.lower);
    }
  });

  // Verify well-known hexagrams
  it('hexagram 1 (The Creative) is heaven over heaven', () => {
    expect(hexagramComposition[1]).toEqual({ upper: 'heaven', lower: 'heaven' });
  });

  it('hexagram 2 (The Receptive) is earth over earth', () => {
    expect(hexagramComposition[2]).toEqual({ upper: 'earth', lower: 'earth' });
  });

  it('hexagram 29 (The Abysmal) is water over water', () => {
    expect(hexagramComposition[29]).toEqual({ upper: 'water', lower: 'water' });
  });

  it('hexagram 30 (The Clinging) is fire over fire', () => {
    expect(hexagramComposition[30]).toEqual({ upper: 'fire', lower: 'fire' });
  });

  it('hexagram 63 (After Completion) is water over fire', () => {
    expect(hexagramComposition[63]).toEqual({ upper: 'water', lower: 'fire' });
  });

  it('hexagram 64 (Before Completion) is fire over water', () => {
    expect(hexagramComposition[64]).toEqual({ upper: 'fire', lower: 'water' });
  });
});

describe('getHexagramLines', () => {
  it('returns 6 booleans for valid hexagrams', () => {
    for (let i = 1; i <= 64; i++) {
      const lines = getHexagramLines(i);
      expect(lines).toHaveLength(6);
      lines.forEach(line => expect(typeof line).toBe('boolean'));
    }
  });

  it('returns empty array for invalid hexagram number', () => {
    expect(getHexagramLines(0)).toEqual([]);
    expect(getHexagramLines(65)).toEqual([]);
    expect(getHexagramLines(-1)).toEqual([]);
  });

  it('hexagram 1 (heaven/heaven) is all yang', () => {
    expect(getHexagramLines(1)).toEqual([true, true, true, true, true, true]);
  });

  it('hexagram 2 (earth/earth) is all yin', () => {
    expect(getHexagramLines(2)).toEqual([false, false, false, false, false, false]);
  });

  it('hexagram 11 (earth/heaven) has yang bottom, yin top', () => {
    // Lower: heaven [T,T,T], Upper: earth [F,F,F]
    expect(getHexagramLines(11)).toEqual([true, true, true, false, false, false]);
  });

  it('hexagram 12 (heaven/earth) has yin bottom, yang top', () => {
    // Lower: earth [F,F,F], Upper: heaven [T,T,T]
    expect(getHexagramLines(12)).toEqual([false, false, false, true, true, true]);
  });

  it('hexagram 29 (water/water) matches kan trigram doubled', () => {
    // Water: [F,T,F] → doubled: [F,T,F,F,T,F]
    expect(getHexagramLines(29)).toEqual([false, true, false, false, true, false]);
  });

  it('hexagram 30 (fire/fire) matches li trigram doubled', () => {
    // Fire: [T,F,T] → doubled: [T,F,T,T,F,T]
    expect(getHexagramLines(30)).toEqual([true, false, true, true, false, true]);
  });

  it('lines are [lower₁, lower₂, lower₃, upper₁, upper₂, upper₃]', () => {
    // Hexagram 3: upper=water [F,T,F], lower=thunder [T,F,F]
    expect(getHexagramLines(3)).toEqual([true, false, false, false, true, false]);
  });

  // Complementary pairs should be inverses
  it('hexagrams 1 and 2 are complementary (all inverted)', () => {
    const h1 = getHexagramLines(1);
    const h2 = getHexagramLines(2);
    expect(h1.map(l => !l)).toEqual(h2);
  });

  it('hexagrams 11 and 12 are inverses', () => {
    const h11 = getHexagramLines(11);
    const h12 = getHexagramLines(12);
    expect(h11.map(l => !l)).toEqual(h12);
  });
});

describe('getHexagramTrigrams', () => {
  it('returns null for invalid hexagram number', () => {
    expect(getHexagramTrigrams(0)).toBeNull();
    expect(getHexagramTrigrams(65)).toBeNull();
  });

  it('returns upper and lower trigram info for valid hexagrams', () => {
    for (let i = 1; i <= 64; i++) {
      const result = getHexagramTrigrams(i);
      expect(result).not.toBeNull();
      expect(result!.upper).toHaveProperty('name');
      expect(result!.upper).toHaveProperty('lines');
      expect(result!.upper).toHaveProperty('key');
      expect(result!.lower).toHaveProperty('name');
      expect(result!.lower).toHaveProperty('lines');
      expect(result!.lower).toHaveProperty('key');
    }
  });

  it('hexagram 1 has heaven upper and lower', () => {
    const result = getHexagramTrigrams(1)!;
    expect(result.upper.key).toBe('heaven');
    expect(result.lower.key).toBe('heaven');
    expect(result.upper.name).toBe('Heaven');
    expect(result.lower.name).toBe('Heaven');
  });

  it('hexagram 3 has water upper, thunder lower', () => {
    const result = getHexagramTrigrams(3)!;
    expect(result.upper.key).toBe('water');
    expect(result.lower.key).toBe('thunder');
  });

  it('returns copies, not references to the original trigram data', () => {
    const result = getHexagramTrigrams(1)!;
    result.upper.name = 'MODIFIED';
    // Original should be unchanged
    expect(trigrams.heaven.name).toBe('Heaven');
  });
});
