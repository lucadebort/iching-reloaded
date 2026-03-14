/**
 * Hexagram Data Loader (locale-aware)
 * Provides lazy loading for hexagram data to improve initial load performance
 *
 * Strategy:
 * - Summaries (number, name, chinese, symbol, pinyin) are loaded immediately (6KB)
 * - Full data (judgment, lines, etc.) is lazy loaded ONLY when needed (~165KB per locale)
 * - Names are localized via i18n hexagramNames keys
 * - Full data and quick meanings use locale-specific data files
 */

import { hexagramData, type HexagramInfo } from './hexagram-data';
import { hexagramSummaries, type HexagramSummary as HexagramSummaryType } from './hexagram-summaries';
import { quickMeanings } from '../data/quick-meanings';
import { logger } from '../utils/logger';
import i18n from '../i18n/config';

// Re-export summary type
export type HexagramSummary = HexagramSummaryType;

// Full hexagram data (lazy loaded)
export type HexagramFullData = HexagramInfo;

// Quick meaning type
export type QuickMeaning = { hexagram: string; lines: string[] };

// Cache keyed by locale for full data
const fullDataCache: { [locale: string]: { [key: number]: HexagramFullData } } = {};

// Cache for Italian data modules (loaded on demand)
let italianDataModule: { [key: number]: HexagramInfo } | null = null;
let italianQuickMeaningsModule: Record<number, QuickMeaning> | null = null;

// English data (always available via static import)
const englishData: { [key: number]: HexagramInfo } = hexagramData;

/** Current locale shortcode (e.g. 'en', 'it') */
function getLocale(): string {
  return i18n.language?.substring(0, 2) || 'en';
}

/** Load Italian hexagram data on demand */
async function loadItalianData(): Promise<{ [key: number]: HexagramInfo }> {
  if (italianDataModule) return italianDataModule;
  try {
    const [part1, part2] = await Promise.all([
      import('./hexagram-data-it'),
      import('./hexagram-data-it-part2'),
    ]);
    italianDataModule = { ...part1.hexagramDataIt, ...part2.hexagramDataItPart2 };
    return italianDataModule;
  } catch (error) {
    logger.warn('[hexagram-loader] Italian data not available, falling back to English');
    return englishData;
  }
}

/** Load Italian quick meanings on demand */
async function loadItalianQuickMeanings(): Promise<Record<number, QuickMeaning>> {
  if (italianQuickMeaningsModule) return italianQuickMeaningsModule;
  try {
    const [part1, part2] = await Promise.all([
      import('../data/quick-meanings-it'),
      import('../data/quick-meanings-it-part2'),
    ]);
    italianQuickMeaningsModule = { ...part1.quickMeaningsIt, ...part2.quickMeaningsItPart2 };
    return italianQuickMeaningsModule;
  } catch (error) {
    logger.warn('[hexagram-loader] Italian quick meanings not available, falling back to English');
    return quickMeanings;
  }
}

/**
 * Get hexagram summary (always available, fast, loaded immediately)
 * Name is localized via i18n hexagramNames
 */
export function getHexagramSummary(number: number): HexagramSummary | undefined {
  const summary = hexagramSummaries[number];
  if (!summary) return undefined;
  const localizedName = i18n.t(`hexagramNames.${number}`, { defaultValue: summary.name });
  if (localizedName === summary.name) return summary;
  return { ...summary, name: localizedName };
}

/**
 * Get full hexagram data (locale-aware, cached)
 */
export async function getHexagramFullData(number: number): Promise<HexagramFullData | undefined> {
  try {
    const locale = getLocale();
    logger.debug(`[hexagram-loader] getHexagramFullData called for: ${number} (${locale})`);

    // Return from cache if already loaded for this locale
    if (fullDataCache[locale]?.[number]) {
      return fullDataCache[locale][number];
    }

    let data: { [key: number]: HexagramInfo };
    if (locale === 'it') {
      data = await loadItalianData();
    } else {
      data = englishData;
    }

    const fullData = data[number];

    if (fullData) {
      if (!fullDataCache[locale]) fullDataCache[locale] = {};
      fullDataCache[locale][number] = fullData;
    } else {
      logger.warn(`[hexagram-loader] No data found for hexagram ${number} (${locale})`);
    }

    return fullData;
  } catch (error) {
    logger.error('[hexagram-loader] Error loading hexagram data:', error);
    return undefined;
  }
}

/**
 * Get quick meaning for a hexagram (locale-aware)
 */
export async function getQuickMeaning(number: number): Promise<QuickMeaning | undefined> {
  const locale = getLocale();
  if (locale === 'it') {
    const itMeanings = await loadItalianQuickMeanings();
    return itMeanings[number] || quickMeanings[number];
  }
  return quickMeanings[number];
}

/**
 * Get quick meanings synchronously (uses cached Italian data or falls back to English)
 */
export function getQuickMeaningsSync(): Record<number, QuickMeaning> {
  const locale = getLocale();
  if (locale === 'it' && italianQuickMeaningsModule) {
    return italianQuickMeaningsModule;
  }
  return quickMeanings;
}

/**
 * Preload hexagram data for multiple hexagrams (useful for reading detail screen)
 */
export async function preloadHexagramData(numbers: number[]): Promise<void> {
  const locale = getLocale();
  let data: { [key: number]: HexagramInfo };

  if (locale === 'it') {
    data = await loadItalianData();
  } else {
    data = englishData;
  }

  if (!fullDataCache[locale]) fullDataCache[locale] = {};

  numbers.forEach(num => {
    if (data[num] && !fullDataCache[locale][num]) {
      fullDataCache[locale][num] = data[num];
    }
  });
}

/**
 * Preload Italian quick meanings (call early so getQuickMeaningsSync works)
 */
export async function preloadQuickMeanings(): Promise<void> {
  const locale = getLocale();
  if (locale === 'it') {
    await loadItalianQuickMeanings();
  }
}

/**
 * Get all hexagram summaries (for Browse screen)
 * Returns lightweight summaries with localized names
 */
export function getAllHexagramSummaries(): HexagramSummary[] {
  return Object.values(hexagramSummaries).map(summary => {
    const localizedName = i18n.t(`hexagramNames.${summary.number}`, { defaultValue: summary.name });
    if (localizedName === summary.name) return summary;
    return { ...summary, name: localizedName };
  });
}

/**
 * Clear cache (useful for testing, memory management, or language change)
 */
export function clearHexagramCache(): void {
  Object.keys(fullDataCache).forEach(key => {
    delete fullDataCache[key];
  });
  italianDataModule = null;
  italianQuickMeaningsModule = null;
}

