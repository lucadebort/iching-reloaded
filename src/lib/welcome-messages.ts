/**
 * Welcome Messages - Dynamic greetings for the Profile screen
 * Provides contextual, time-aware, and personalized welcome messages
 *
 * Uses i18n.t() directly (not the useTranslation hook) since this is
 * a plain utility module, not a React component.
 */

import { type User } from '../contexts/AuthContext';
import { getHexagramSummary } from './hexagram-loader';
import i18n from '../i18n';

// Use loosely-typed t() since this module calls with dynamic key strings
const t = i18n.t.bind(i18n) as (key: string, options?: Record<string, unknown>) => string;

// Time-of-day greeting keys (mapped to data.welcome.*)
const TIME_GREETING_KEYS = {
  earlyMorning: [
    'data.welcome.earlyRiser',
    'data.welcome.dawnSeeker',
    'data.welcome.morningWisdom',
  ],
  morning: [
    'data.welcome.goodMorning',
    'data.welcome.aNewDay',
    'data.welcome.morningLight',
  ],
  afternoon: [
    'data.welcome.goodAfternoon',
    'data.welcome.theDayContinues',
    'data.welcome.afternoonReflections',
  ],
  evening: [
    'data.welcome.goodEvening',
    'data.welcome.eveningContemplation',
    'data.welcome.twilightDescends',
  ],
  night: [
    'data.welcome.nightOwl',
    'data.welcome.inTheStillness',
    'data.welcome.oracleRestsNot',
  ],
};

// Returning user greeting keys
const RETURNING_GREETING_KEYS = [
  'data.welcome.welcomeBack',
  'data.welcome.pathContinues',
  'data.welcome.returnToOracle',
  'data.welcome.journeyResumes',
  'data.welcome.wayOpens',
  'data.welcome.coinsSpeak',
  'data.welcome.oracleAwaits',
  'data.welcome.presenceNoted',
];

// Anonymous user greeting keys
const ANONYMOUS_GREETING_KEYS = [
  'data.welcome.seeker',
  'data.welcome.traveler',
  'data.welcome.questioner',
  'data.welcome.wanderer',
  'data.welcome.studentOfTheWay',
];

// Wisdom addition keys
const WISDOM_ADDITION_KEYS = [
  'data.welcome.wisdomThings',
  'data.welcome.wisdomStillness',
  'data.welcome.wisdomChange',
  'data.welcome.wisdomSage',
  'data.welcome.wisdomPossibility',
  'data.welcome.wisdomRiver',
  'data.welcome.wisdomAccept',
];

// Subtitle prefix keys
const SUBTITLE_PREFIX_KEYS = [
  'data.welcome.resonatingWith',
  'data.welcome.lastConsulted',
  'data.welcome.currentEnergy',
  'data.welcome.inTheSpiritOf',
  'data.welcome.guidedBy',
];

/**
 * Get time of day period
 */
function getTimePeriod(): keyof typeof TIME_GREETING_KEYS {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 7) return 'earlyMorning';
  if (hour >= 7 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Get first name from full name
 */
function getFirstName(fullName: string | null): string | null {
  if (!fullName) return null;
  const parts = fullName.trim().split(' ');
  return parts[0] || null;
}

/**
 * Select random item from array
 */
function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Get a seeded random number based on date (consistent greeting per day)
 */
function getDailyRandom(seed: number = 0): () => number {
  const today = new Date();
  const dateSeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate() + seed;
  let state = dateSeed;
  
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

function seededRandomItem<T>(arr: T[], random: () => number): T {
  return arr[Math.floor(random() * arr.length)];
}

export interface WelcomeMessage {
  greeting: string;
  subtitle: string | null;
}

export interface SubtitleInfo {
  text: string;
  hexagramNumber?: number;
  hexagramName?: string;
  hexagramChinese?: string;
}

/**
 * Generate a welcome message for the user
 * Uses a daily seed so the greeting is consistent throughout the day
 */
export function getWelcomeMessage(
  user: User | null,
  isAuthenticated: boolean,
  lastHexagramNumber?: number | null
): WelcomeMessage {
  const random = getDailyRandom(user?.id?.charCodeAt(0) || 0);
  const timePeriod = getTimePeriod();

  if (isAuthenticated && user) {
    const firstName = getFirstName(user.fullName);

    // Decide between time-based or returning greeting (70% returning, 30% time-based)
    const useTimeGreeting = random() < 0.3;

    let baseGreeting: string;
    if (useTimeGreeting) {
      const key = seededRandomItem(TIME_GREETING_KEYS[timePeriod], random);
      baseGreeting = t(key);
    } else {
      const key = seededRandomItem(RETURNING_GREETING_KEYS, random);
      baseGreeting = t(key);
    }

    // Format with name
    if (firstName) {
      // Sometimes use "Welcome back, dear Anastasia" format
      const useDearFormat = random() > 0.5;
      const nameDisplay = useDearFormat
        ? t('data.welcome.dearName', { name: firstName })
        : firstName;
      const greeting = `${baseGreeting}, ${nameDisplay}`;
      return { greeting, subtitle: null };
    }

    return { greeting: baseGreeting, subtitle: null };
  }

  // Anonymous user - use time-based or generic greeting
  const useTimeGreeting = random() < 0.5;
  if (useTimeGreeting) {
    const key = seededRandomItem(TIME_GREETING_KEYS[timePeriod], random);
    const greeting = t(key);
    const anonKey = seededRandomItem(ANONYMOUS_GREETING_KEYS, random);
    const anonymous = t(anonKey);
    return { greeting: `${greeting}, ${anonymous.toLowerCase()}`, subtitle: null };
  }

  return { greeting: t('data.welcome.you'), subtitle: t('data.welcome.defaultSubtitle') };
}

/**
 * Generate subtitle based on last hexagram reading
 */
export function getLastReadingSubtitle(
  lastHexagramNumber: number | null | undefined,
  lastReadingTimestamp?: number | null
): SubtitleInfo {
  if (!lastHexagramNumber || lastHexagramNumber < 1 || lastHexagramNumber > 64) {
    return { text: t('data.welcome.defaultSubtitle') };
  }

  const summary = getHexagramSummary(lastHexagramNumber);
  if (!summary) {
    return { text: t('data.welcome.defaultSubtitle') };
  }

  // Format: "Resonating with: 44 · Coming to Meet"
  // Or: "Last consulted: 44 · Coming to Meet"

  // Use daily random for consistency
  const random = getDailyRandom(lastHexagramNumber);
  const prefixKey = seededRandomItem(SUBTITLE_PREFIX_KEYS, random);
  const prefix = t(prefixKey);

  // Get localized hexagram name
  const localizedName = t(`data.hexagramNames.${lastHexagramNumber}`, { defaultValue: summary.name });

  return {
    text: `${prefix}: ${summary.symbol} ${lastHexagramNumber} · ${localizedName}`,
    hexagramNumber: lastHexagramNumber,
    hexagramName: localizedName,
    hexagramChinese: summary.chinese,
  };
}

/**
 * Get a wisdom quote for variety (can be shown occasionally)
 */
export function getWisdomQuote(): string {
  const random = getDailyRandom();
  const key = seededRandomItem(WISDOM_ADDITION_KEYS, random);
  return t(key);
}

/**
 * Export greeting lists for testing/customization
 */
export const greetingConfig = {
  TIME_GREETING_KEYS,
  RETURNING_GREETING_KEYS,
  ANONYMOUS_GREETING_KEYS,
  WISDOM_ADDITION_KEYS,
};
