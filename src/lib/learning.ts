/**
 * Learning System Logic
 * Spaced repetition algorithm (SM-2), flashcard management, and gate progression
 */

import {
  getLearningProgress, saveLearningProgress,
  getGateProgress, saveGateProgress,
  type LearningProgress, type FlashCard,
  type GateProgress, type GateId, type GateState, type ActivityProgress, type MasteryStars, type SageTitle,
} from './storage';
import { trigramData } from './trigram-data';

export type ReviewQuality = 'again' | 'hard' | 'good' | 'easy';

// Re-export types and functions for convenience
export type { LearningProgress, FlashCard as Flashcard, GateProgress, GateId, GateState, ActivityProgress, MasteryStars, SageTitle };
export { getLearningProgress as loadLearningProgress, saveLearningProgress, getGateProgress, saveGateProgress };

/**
 * Initialize flashcards for Level 1 (Trigram Recognition)
 */
export async function initializeFlashcards(): Promise<LearningProgress> {
  const progress = await getLearningProgress();

  // Create flashcards for all 8 trigrams
  const trigramCards: FlashCard[] = Object.keys(trigramData).map((key, index) => {
    const trigram = trigramData[key];
    return {
      id: `trigram-${trigram.name}`,
      type: 'trigram',
      difficulty: 0.5,
      repetitions: 0,
      interval: 0,
      lastReviewed: null,
      easeFactor: 2.5,
      trigramName: trigram.name,
    };
  });

  progress.flashcards = trigramCards;
  await saveLearningProgress(progress);
  return progress;
}

/**
 * Review a flashcard using SM-2 algorithm
 * @param quality 'again' (0) | 'hard' (1) | 'good' (2) | 'easy' (3)
 */
export function reviewCard(
  progress: LearningProgress,
  cardId: string,
  quality: ReviewQuality
): LearningProgress {
  const cardIndex = progress.flashcards.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return progress;

  const card = { ...progress.flashcards[cardIndex] };
  const now = Date.now();

  // Convert quality to numeric value
  const q = qualityToNumber(quality);

  // SM-2 Algorithm
  if (q >= 2) {
    // Correct response
    if (card.repetitions === 0) {
      card.interval = 1;
    } else if (card.repetitions === 1) {
      card.interval = 6;
    } else {
      card.interval = Math.round(card.interval * card.easeFactor);
    }
    card.repetitions += 1;
  } else {
    // Incorrect response
    card.repetitions = 0;
    card.interval = 1;
  }

  // Update ease factor
  card.easeFactor = Math.max(
    1.3,
    card.easeFactor + (0.1 - (3 - q) * (0.08 + (3 - q) * 0.02))
  );

  card.lastReviewed = now;

  // Update progress
  const updatedFlashcards = [...progress.flashcards];
  updatedFlashcards[cardIndex] = card;

  progress.flashcards = updatedFlashcards;
  progress.totalCardsReviewed += 1;
  progress.lastPracticedDate = now;

  // Update level 1 stats
  const level1 = progress.levels[1];
  level1.cardsReviewed += 1;

  // Calculate accuracy (simple average based on quality)
  const qualityScore = q / 3 * 100; // 0-100%
  level1.accuracy = (level1.accuracy * (level1.cardsReviewed - 1) + qualityScore) / level1.cardsReviewed;

  // Check if level 1 is completed (all 8 trigrams reviewed at least 3 times with 80% accuracy)
  const allTrigramsLearned = progress.flashcards.every(c => c.repetitions >= 3);
  if (allTrigramsLearned && level1.accuracy >= 80 && progress.currentLevel === 1) {
    level1.completed = true;
    progress.currentLevel = 2;
  }

  return progress;
}

/**
 * Convert review quality to SM-2 numeric value
 */
function qualityToNumber(quality: ReviewQuality): number {
  switch (quality) {
    case 'again': return 0;
    case 'hard': return 1;
    case 'good': return 2;
    case 'easy': return 3;
    default: return 2;
  }
}

/**
 * Get cards due for review today
 */
export function getDueCards(progress: LearningProgress): FlashCard[] {
  const now = Date.now();
  return progress.flashcards.filter(card => {
    if (card.lastReviewed === null) return true;
    const daysSinceReview = (now - card.lastReviewed) / (1000 * 60 * 60 * 24);
    return daysSinceReview >= card.interval;
  });
}

// =============================
// Gate Progression System
// =============================

const GATE_UNLOCK_THRESHOLD = 0.6; // 60% completion to unlock next gate

/**
 * Calculate completion ratio for a gate (0-1)
 */
export function getGateCompletion(gate: GateState): number {
  const activities = Object.values(gate.activities);
  if (activities.length === 0) return 0;
  const completed = activities.filter(a => a.completed).length;
  return completed / activities.length;
}

/**
 * Calculate total stars earned for a gate
 */
export function getGateStars(gate: GateState): { earned: number; total: number } {
  const activities = Object.values(gate.activities);
  const earned = activities.reduce((sum, a) => sum + a.stars, 0);
  return { earned, total: activities.length * 3 };
}

/**
 * Check and update gate unlock status based on progression.
 * All gates are unlocked — progression is tracked per-activity within each gate.
 */
export function updateGateUnlocks(progress: GateProgress): GateProgress {
  const updated = { ...progress, gates: { ...progress.gates } };

  // All gates always unlocked — activity-level gating handles progression
  for (const gateId of [1, 2, 3, 4, 5] as GateId[]) {
    updated.gates[gateId] = { ...updated.gates[gateId], unlocked: true };
  }

  // Update sage title
  updated.sageTitle = calculateSageTitle(updated);

  return updated;
}

/**
 * Mark an activity as completed and update stars
 */
export function completeActivity(
  progress: GateProgress,
  gateId: GateId,
  activityId: string,
  score: number, // 0-100
): GateProgress {
  const updated = { ...progress, gates: { ...progress.gates } };
  const gate = { ...updated.gates[gateId], activities: { ...updated.gates[gateId].activities } };
  const activity = { ...gate.activities[activityId] };

  activity.completed = true;
  activity.attempts += 1;
  activity.lastAttempted = Date.now();
  activity.bestScore = Math.max(activity.bestScore, score);
  activity.stars = scoreToStars(activity.bestScore);

  gate.activities[activityId] = activity;
  updated.gates[gateId] = gate;

  return updateGateUnlocks(updated);
}

function scoreToStars(score: number): MasteryStars {
  if (score >= 90) return 3;
  if (score >= 70) return 2;
  if (score > 0) return 1;
  return 0;
}

function calculateSageTitle(progress: GateProgress): SageTitle {
  const g1 = getGateCompletion(progress.gates[1]);
  const g2 = getGateCompletion(progress.gates[2]);
  const g3 = getGateCompletion(progress.gates[3]);
  const g4 = getGateCompletion(progress.gates[4]);

  if (g1 >= 1 && g2 >= 1 && g3 >= 1 && g4 >= 1) return 'sage';
  if (g3 >= GATE_UNLOCK_THRESHOLD || g4 >= GATE_UNLOCK_THRESHOLD) return 'adept';
  if (g2 >= GATE_UNLOCK_THRESHOLD) return 'practitioner';
  if (g1 >= GATE_UNLOCK_THRESHOLD) return 'student';
  return 'seeker';
}
