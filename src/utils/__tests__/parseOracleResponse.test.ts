import { parseOracleResponse, getTotalCharacterCount, type OracleSection } from '../parseOracleResponse';

describe('parseOracleResponse', () => {
  // ── Edge cases ──────────────────────────────────────────────
  describe('edge cases', () => {
    it('returns empty array for empty string', () => {
      expect(parseOracleResponse('')).toEqual([]);
    });

    it('returns empty array for whitespace-only string', () => {
      expect(parseOracleResponse('   \n\n  ')).toEqual([]);
    });

    it('returns empty array for null/undefined', () => {
      expect(parseOracleResponse(null as any)).toEqual([]);
      expect(parseOracleResponse(undefined as any)).toEqual([]);
    });

    it('returns empty array for non-string', () => {
      expect(parseOracleResponse(42 as any)).toEqual([]);
    });
  });

  // ── New marker format ───────────────────────────────────────
  describe('marker format (---SECTION---)', () => {
    it('parses all three English markers', () => {
      const text = [
        '---VISION---',
        'The path ahead is clear.',
        '---COUNSEL---',
        'Move with intention.',
        '---ESSENCE---',
        'Stillness in motion.',
      ].join('\n');

      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(3);
      expect(sections[0]).toEqual({ type: 'vision', header: '', content: 'The path ahead is clear.' });
      expect(sections[1]).toEqual({ type: 'counsel', header: '', content: 'Move with intention.' });
      expect(sections[2]).toEqual({ type: 'essence', header: '', content: 'Stillness in motion.' });
    });

    it('parses Italian translated markers', () => {
      const text = [
        '---VISIONE---',
        'Il cammino è chiaro.',
        '---CONSIGLIO---',
        'Muoviti con intenzione.',
        '---ESSENZA---',
        'Quiete nel movimento.',
      ].join('\n');

      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(3);
      expect(sections[0].type).toBe('vision');
      expect(sections[1].type).toBe('counsel');
      expect(sections[2].type).toBe('essence');
    });

    it('parses German translated markers', () => {
      const text = [
        '---DIE VISION---',
        'Der Weg ist klar.',
        '---DER RAT---',
        'Handle mit Absicht.',
        '---DIE ESSENZ---',
        'Stille in Bewegung.',
      ].join('\n');

      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(3);
      expect(sections[0].type).toBe('vision');
      expect(sections[1].type).toBe('counsel');
      expect(sections[2].type).toBe('essence');
    });

    it('is case-insensitive', () => {
      const text = '---vision---\nLower case works.\n---Counsel---\nMixed case too.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(2);
    });

    it('handles extra whitespace around marker keywords', () => {
      const text = '--- VISION ---\nContent here.\n--- ESSENCE ---\nMore content.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(2);
      expect(sections[0].type).toBe('vision');
      expect(sections[1].type).toBe('essence');
    });

    it('strips markdown from content', () => {
      const text = [
        '---VISION---',
        '**Bold text** and *italic text*.',
        '### A header',
        '- A bullet point',
      ].join('\n');

      const sections = parseOracleResponse(text);
      expect(sections[0].content).toBe('Bold text and italic text.\nA header\nA bullet point');
    });

    it('handles partial sections (only vision + essence)', () => {
      const text = '---VISION---\nSome vision.\n---ESSENCE---\nSome essence.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(2);
      expect(sections[0].type).toBe('vision');
      expect(sections[1].type).toBe('essence');
    });

    it('handles single section', () => {
      const text = '---COUNSEL---\nJust counsel, nothing else.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(1);
      expect(sections[0].type).toBe('counsel');
    });

    it('ignores text before the first marker', () => {
      const text = 'Some preamble text.\n---VISION---\nActual content.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(1);
      expect(sections[0].content).toBe('Actual content.');
    });

    it('skips empty sections', () => {
      const text = '---VISION---\n\n---COUNSEL---\nSome counsel.\n---ESSENCE---\n';
      const sections = parseOracleResponse(text);
      // Vision and Essence are empty after trim, so only counsel remains
      expect(sections.every(s => s.content.length > 0)).toBe(true);
    });
  });

  // ── Legacy header format ────────────────────────────────────
  describe('legacy format (**English Headers**)', () => {
    it('parses all three legacy headers', () => {
      const text = [
        '**The Atmosphere**',
        'A time of great change.',
        '**The Directive**',
        'Trust the process.',
        '**The Mantra**',
        'I embrace transformation.',
      ].join('\n');

      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(3);
      expect(sections[0]).toEqual({ type: 'vision', header: '', content: 'A time of great change.' });
      expect(sections[1]).toEqual({ type: 'counsel', header: '', content: 'Trust the process.' });
      expect(sections[2]).toEqual({ type: 'essence', header: '', content: 'I embrace transformation.' });
    });

    it('maps legacy headers to correct section types', () => {
      const text = '**The Atmosphere**\nV\n**The Directive**\nC\n**The Mantra**\nE';
      const sections = parseOracleResponse(text);
      expect(sections.map(s => s.type)).toEqual(['vision', 'counsel', 'essence']);
    });

    it('handles legacy headers without bold markdown', () => {
      const text = 'The Atmosphere\nContent A.\nThe Directive\nContent B.';
      const sections = parseOracleResponse(text);
      // Plain text headers (without **) should match via the ^The Atmosphere$ pattern
      expect(sections).toHaveLength(2);
    });
  });

  // ── Fallback: unknown single block ──────────────────────────
  describe('fallback (no recognized sections)', () => {
    it('returns single unknown section for plain text', () => {
      const text = 'Just some oracle wisdom without any sections or headers.';
      const sections = parseOracleResponse(text);
      expect(sections).toHaveLength(1);
      expect(sections[0].type).toBe('unknown');
      expect(sections[0].content).toBe(text);
    });

    it('strips markdown from fallback text', () => {
      const text = '**Bold wisdom** and *italic insights*.';
      const sections = parseOracleResponse(text);
      expect(sections[0].content).toBe('Bold wisdom and italic insights.');
    });
  });

  // ── Priority: markers over legacy ───────────────────────────
  describe('format priority', () => {
    it('prefers marker format when both are present', () => {
      const text = [
        '---VISION---',
        'Marker vision.',
        '**The Atmosphere**',
        'Legacy atmosphere.',
        '---ESSENCE---',
        'Marker essence.',
      ].join('\n');

      const sections = parseOracleResponse(text);
      // Should parse with markers, so "The Atmosphere" is just content inside the vision section
      expect(sections[0].type).toBe('vision');
      expect(sections[0].content).toContain('Marker vision');
    });
  });
});

describe('getTotalCharacterCount', () => {
  it('returns 0 for empty array', () => {
    expect(getTotalCharacterCount([])).toBe(0);
  });

  it('sums header and content lengths', () => {
    const sections: OracleSection[] = [
      { type: 'vision', header: 'abc', content: '12345' },
      { type: 'counsel', header: '', content: '123' },
    ];
    expect(getTotalCharacterCount(sections)).toBe(3 + 5 + 0 + 3);
  });

  it('works with real parsed sections', () => {
    const text = '---VISION---\nHello.\n---COUNSEL---\nWorld.';
    const sections = parseOracleResponse(text);
    const count = getTotalCharacterCount(sections);
    expect(count).toBe('Hello.'.length + 'World.'.length);
  });
});
