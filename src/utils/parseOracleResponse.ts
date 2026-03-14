/**
 * Parse Oracle response into structured sections.
 *
 * New responses use fixed markers: ---VISION---, ---COUNSEL---, ---ESSENCE---
 * Old responses (pre-2026-03) use English headers: **The Atmosphere**, **The Directive**, **The Mantra**
 */

export type OracleSectionType = 'vision' | 'counsel' | 'essence' | 'unknown';

export interface OracleSection {
  type: OracleSectionType;
  header: string;
  content: string;
}

// Marker-based parsing: canonical English + known translated variants
// The prompt instructs the AI to use English markers, but Haiku sometimes translates them
const SECTION_MARKER_PATTERNS: { pattern: RegExp; type: OracleSectionType }[] = [
  { pattern: /---\s*(?:VISION|VISIONE|DIE VISION)\s*---/i, type: 'vision' },
  { pattern: /---\s*(?:COUNSEL|CONSIGLIO|DER RAT)\s*---/i, type: 'counsel' },
  { pattern: /---\s*(?:ESSENCE|ESSENZA|DIE ESSENZ)\s*---/i, type: 'essence' },
];

// Legacy English header fallback (for old saved readings)
const LEGACY_HEADERS: { pattern: RegExp; type: OracleSectionType }[] = [
  { pattern: /\*\*The Atmosphere\*\*|^The Atmosphere$/im, type: 'vision' },
  { pattern: /\*\*The Directive\*\*|^The Directive$/im, type: 'counsel' },
  { pattern: /\*\*The Mantra\*\*|^The Mantra$/im, type: 'essence' },
];

/**
 * Strip markdown formatting from text (bold, italic, headers)
 */
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')  // **bold** → bold
    .replace(/\*(.+?)\*/g, '$1')       // *italic* → italic
    .replace(/^#{1,3}\s+/gm, '')       // ### headers → text
    .replace(/^[-*]\s+/gm, '')         // - bullets → text
    .trim();
}

/**
 * Try parsing with ---MARKER--- format (handles translated variants)
 */
function parseWithMarkers(text: string): OracleSection[] | null {
  const positions: { type: OracleSectionType; index: number; markerLength: number }[] = [];

  for (const { pattern, type } of SECTION_MARKER_PATTERNS) {
    const match = text.match(pattern);
    if (match && match.index !== undefined) {
      positions.push({ type, index: match.index, markerLength: match[0].length });
    }
  }

  if (positions.length === 0) return null;

  positions.sort((a, b) => a.index - b.index);

  const sections: OracleSection[] = [];
  for (let i = 0; i < positions.length; i++) {
    const current = positions[i];
    const next = positions[i + 1];
    const contentStart = current.index + current.markerLength;
    const contentEnd = next ? next.index : text.length;
    const content = stripMarkdown(text.slice(contentStart, contentEnd));

    if (content) {
      sections.push({ type: current.type, header: '', content });
    }
  }

  return sections.length > 0 ? sections : null;
}

/**
 * Try parsing with legacy **English Header** format (backward compat)
 */
function parseWithLegacyHeaders(text: string): OracleSection[] | null {
  const positions: { type: OracleSectionType; index: number; matchLength: number }[] = [];

  for (const { pattern, type } of LEGACY_HEADERS) {
    const match = text.match(pattern);
    if (match && match.index !== undefined) {
      positions.push({ type, index: match.index, matchLength: match[0].length });
    }
  }

  if (positions.length === 0) return null;

  positions.sort((a, b) => a.index - b.index);

  const sections: OracleSection[] = [];
  for (let i = 0; i < positions.length; i++) {
    const current = positions[i];
    const next = positions[i + 1];
    const contentStart = current.index + current.matchLength;
    const contentEnd = next ? next.index : text.length;
    const content = stripMarkdown(text.slice(contentStart, contentEnd));

    if (content) {
      sections.push({ type: current.type, header: '', content });
    }
  }

  return sections.length > 0 ? sections : null;
}

/**
 * Parse the Oracle response text into typed sections.
 * Tries new markers first, falls back to legacy headers, then treats as single block.
 */
export function parseOracleResponse(text: string): OracleSection[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Try new marker format first
  const markerSections = parseWithMarkers(text);
  if (markerSections) return markerSections;

  // Fall back to legacy English headers
  const legacySections = parseWithLegacyHeaders(text);
  if (legacySections) return legacySections;

  // No sections found — treat entire text as a single unknown section
  if (text.trim()) {
    return [{ type: 'unknown', header: '', content: stripMarkdown(text) }];
  }

  return [];
}

/**
 * Get total character count across all sections (for timing calculations)
 */
export function getTotalCharacterCount(sections: OracleSection[]): number {
  return sections.reduce((total, section) => {
    return total + section.header.length + section.content.length;
  }, 0);
}
