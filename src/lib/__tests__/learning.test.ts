import { reviewCard, getDueCards, initializeFlashcards, type LearningProgress, type Flashcard } from '../learning';

describe('learning (SM-2 algorithm)', () => {
  const createMockProgress = (): LearningProgress => ({
    flashcards: [],
    lastReviewDate: Date.now(),
  });

  describe('initializeFlashcards', () => {
    it('should create flashcards for all 8 trigrams', async () => {
      const progress = await initializeFlashcards();
      expect(progress.flashcards.length).toBe(8);
      
      const trigramCards = progress.flashcards.filter(card => card.type === 'trigram');
      expect(trigramCards.length).toBe(8);
    });

    it('should initialize cards with correct structure', async () => {
      const progress = await initializeFlashcards();
      const card = progress.flashcards[0];
      
      expect(card).toHaveProperty('id');
      expect(card).toHaveProperty('type');
      expect(card).toHaveProperty('trigramName');
      expect(card).toHaveProperty('easeFactor');
      expect(card).toHaveProperty('interval');
      expect(card).toHaveProperty('repetitions');
      expect(card).toHaveProperty('lastReviewed');
    });
  });

  describe('reviewCard', () => {
    let progress: LearningProgress;
    let card: Flashcard;

    beforeEach(async () => {
      progress = await initializeFlashcards();
      card = progress.flashcards[0];
    });

    it('should update card after "again" review', () => {
      const updated = reviewCard(progress, card.id, 'again');
      const updatedCard = updated.flashcards.find(c => c.id === card.id)!;
      
      expect(updatedCard.repetitions).toBe(0);
      expect(updatedCard.easeFactor).toBeLessThan(card.easeFactor);
      expect(updatedCard.interval).toBe(1);
    });

    it('should update card after "good" review', () => {
      const updated = reviewCard(progress, card.id, 'good');
      const updatedCard = updated.flashcards.find(c => c.id === card.id)!;
      
      expect(updatedCard.repetitions).toBeGreaterThan(card.repetitions);
      expect(updatedCard.interval).toBeGreaterThan(card.interval);
    });

    it('should update card after "easy" review', () => {
      const updated = reviewCard(progress, card.id, 'easy');
      const updatedCard = updated.flashcards.find(c => c.id === card.id)!;
      
      expect(updatedCard.repetitions).toBeGreaterThan(card.repetitions);
      expect(updatedCard.interval).toBeGreaterThan(card.interval);
      expect(updatedCard.easeFactor).toBeGreaterThanOrEqual(card.easeFactor);
    });

    it('should not modify original progress object', () => {
      const originalInterval = card.interval;
      reviewCard(progress, card.id, 'good');
      
      // Original should be unchanged
      expect(card.interval).toBe(originalInterval);
    });
  });

  describe('getDueCards', () => {
    it('should return cards due for review', async () => {
      const progress = await initializeFlashcards();
      
      // Cards with null lastReviewed should be due
      const due = getDueCards(progress);
      expect(due.length).toBeGreaterThan(0);
      expect(due).toContainEqual(progress.flashcards[0]);
    });

    it('should not return cards not due yet', async () => {
      const progress = await initializeFlashcards();
      
      // Set a card to have been reviewed just now with a long interval
      const card = progress.flashcards[0];
      card.lastReviewed = Date.now();
      card.interval = 30; // 30 days
      
      const due = getDueCards(progress);
      expect(due).not.toContainEqual(card);
    });

    it('should return empty array when no cards are due', async () => {
      const progress = await initializeFlashcards();
      
      // Set all cards to have been reviewed just now with long intervals
      progress.flashcards.forEach(card => {
        card.lastReviewed = Date.now();
        card.interval = 30; // 30 days
      });
      
      const due = getDueCards(progress);
      expect(due).toEqual([]);
    });
  });
});

