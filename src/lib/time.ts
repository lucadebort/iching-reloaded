/**
 * Time Formatting Utilities
 * Formats timestamps for display in the app
 */

import i18n from '../i18n/config';

/**
 * Format timestamp as relative time (e.g., "2h ago", "3 days ago")
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) {
    return i18n.t('time.justNow');
  } else if (minutes < 60) {
    return i18n.t('time.minutesAgo', { count: minutes });
  } else if (hours < 24) {
    return i18n.t('time.hoursAgo', { count: hours });
  } else if (days < 7) {
    return days === 1 ? i18n.t('time.oneDayAgo') : i18n.t('time.daysAgo', { count: days });
  } else if (weeks < 4) {
    return weeks === 1 ? i18n.t('time.oneWeekAgo') : i18n.t('time.weeksAgo', { count: weeks });
  } else if (months < 12) {
    return months === 1 ? i18n.t('time.oneMonthAgo') : i18n.t('time.monthsAgo', { count: months });
  } else {
    return years === 1 ? i18n.t('time.oneYearAgo') : i18n.t('time.yearsAgo', { count: years });
  }
}

/**
 * Format timestamp as full date/time using locale-aware formatting
 */
export function formatFullDateTime(timestamp: number): string {
  const locale = i18n.language === 'it' ? 'it-IT' : 'en-US';
  const date = new Date(timestamp);
  return date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Format timestamp as date only using locale-aware formatting
 */
export function formatDate(timestamp: number): string {
  const locale = i18n.language === 'it' ? 'it-IT' : 'en-US';
  const date = new Date(timestamp);
  return date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
