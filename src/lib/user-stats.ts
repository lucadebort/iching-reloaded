/**
 * User Statistics
 * Aggregates data from storage to display in Profile screen
 */

import { getReadings, getLearningProgress } from './storage';

export interface UserStats {
  totalReadings: number;
  dayStreak: number;
  masteryPercentage: number;
  lastReadingDate: string | null;
  hexagramsEncountered: number;
  daysPracticing: number;
}

export async function getUserStats(): Promise<UserStats> {
  const readings = await getReadings();
  const learningProgress = await getLearningProgress();

  // Calculate hexagrams encountered
  const uniqueHexagrams = new Set(readings.map(r => r.hexagramNumber));

  // Calculate days practicing (from first reading to now)
  let daysPracticing = 0;
  if (readings.length > 0) {
    const firstReadingDate = readings[readings.length - 1].timestamp;
    const daysSinceFirst = Math.floor((Date.now() - firstReadingDate) / (1000 * 60 * 60 * 24));
    daysPracticing = daysSinceFirst + 1;
  }

  // Last reading date
  let lastReadingDate: string | null = null;
  if (readings.length > 0) {
    const date = new Date(readings[0].timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      lastReadingDate = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      lastReadingDate = 'Yesterday';
    } else {
      const daysAgo = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
      lastReadingDate = `${daysAgo}d ago`;
    }
  }

  // Calculate mastery percentage (average across all levels)
  const completedLevels = Object.values(learningProgress.levels).filter(l => l.completed).length;
  const masteryPercentage = Math.round((completedLevels / 5) * 100);

  return {
    totalReadings: readings.length,
    dayStreak: learningProgress.streak,
    masteryPercentage,
    lastReadingDate,
    hexagramsEncountered: uniqueHexagrams.size,
    daysPracticing
  };
}
