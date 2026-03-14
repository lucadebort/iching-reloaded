import {
  getGateCompletion,
  getGateStars,
  updateGateUnlocks,
  completeActivity,
} from '../learning';
import type { GateProgress, GateState, ActivityProgress, GateId, MasteryStars } from '../storage';

// ── Test helpers ────────────────────────────────────────────

function makeActivity(overrides: Partial<ActivityProgress> = {}): ActivityProgress {
  return {
    completed: false,
    stars: 0,
    bestScore: 0,
    attempts: 0,
    lastAttempted: null,
    ...overrides,
  };
}

function makeGate(activities: Record<string, Partial<ActivityProgress>>, unlocked = true): GateState {
  const mapped: Record<string, ActivityProgress> = {};
  for (const [key, overrides] of Object.entries(activities)) {
    mapped[key] = makeActivity(overrides);
  }
  return { unlocked, activities: mapped };
}

function makeProgress(gates: Partial<Record<GateId, GateState>> = {}): GateProgress {
  const defaultGate = makeGate({ a: {}, b: {}, c: {} }, false);
  return {
    gates: {
      1: gates[1] ?? makeGate({ a: {}, b: {}, c: {} }),
      2: gates[2] ?? { ...defaultGate },
      3: gates[3] ?? { ...defaultGate },
      4: gates[4] ?? { ...defaultGate },
      5: gates[5] ?? makeGate({ a: {}, b: {} }),
    },
    sageTitle: 'seeker',
    dailyHexagramDay: 0,
    studiedHexagrams: [],
  };
}

// ── getGateCompletion ─────────────────────────────────────

describe('getGateCompletion', () => {
  it('returns 0 for no activities', () => {
    const gate: GateState = { unlocked: true, activities: {} };
    expect(getGateCompletion(gate)).toBe(0);
  });

  it('returns 0 when nothing completed', () => {
    const gate = makeGate({ a: {}, b: {}, c: {} });
    expect(getGateCompletion(gate)).toBe(0);
  });

  it('returns 1 when all completed', () => {
    const gate = makeGate({
      a: { completed: true },
      b: { completed: true },
      c: { completed: true },
    });
    expect(getGateCompletion(gate)).toBe(1);
  });

  it('returns correct ratio for partial completion', () => {
    const gate = makeGate({
      a: { completed: true },
      b: {},
      c: { completed: true },
      d: {},
    });
    expect(getGateCompletion(gate)).toBe(0.5);
  });

  it('returns 1/3 for one of three completed', () => {
    const gate = makeGate({
      a: { completed: true },
      b: {},
      c: {},
    });
    expect(getGateCompletion(gate)).toBeCloseTo(1 / 3);
  });
});

// ── getGateStars ──────────────────────────────────────────

describe('getGateStars', () => {
  it('returns 0 earned, correct total for empty activities', () => {
    const gate = makeGate({ a: {}, b: {}, c: {} });
    expect(getGateStars(gate)).toEqual({ earned: 0, total: 9 });
  });

  it('sums earned stars correctly', () => {
    const gate = makeGate({
      a: { stars: 3 as MasteryStars },
      b: { stars: 1 as MasteryStars },
      c: { stars: 2 as MasteryStars },
    });
    expect(getGateStars(gate)).toEqual({ earned: 6, total: 9 });
  });

  it('max stars is 3 per activity', () => {
    const gate = makeGate({
      a: { stars: 3 as MasteryStars },
      b: { stars: 3 as MasteryStars },
    });
    expect(getGateStars(gate)).toEqual({ earned: 6, total: 6 });
  });

  it('handles empty activities record', () => {
    const gate: GateState = { unlocked: true, activities: {} };
    expect(getGateStars(gate)).toEqual({ earned: 0, total: 0 });
  });
});

// ── updateGateUnlocks ─────────────────────────────────────

describe('updateGateUnlocks', () => {
  it('gate 1 and 5 are always unlocked', () => {
    const progress = makeProgress();
    const updated = updateGateUnlocks(progress);
    expect(updated.gates[1].unlocked).toBe(true);
    expect(updated.gates[5].unlocked).toBe(true);
  });

  it('gate 2 unlocks when gate 1 reaches 60%', () => {
    const progress = makeProgress({
      1: makeGate({
        a: { completed: true },
        b: { completed: true },
        c: {},  // 2/3 = 66% > 60%
      }),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.gates[2].unlocked).toBe(true);
  });

  it('gate 2 stays locked when gate 1 is below 60%', () => {
    const progress = makeProgress({
      1: makeGate({
        a: { completed: true },
        b: {},
        c: {},
        d: {},  // 1/4 = 25% < 60%
      }),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.gates[2].unlocked).toBe(false);
  });

  it('gate 3 unlocks via chain: gate 1 → gate 2 → gate 3', () => {
    const progress = makeProgress({
      1: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),  // 66%
      2: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),  // 66%
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.gates[2].unlocked).toBe(true);
    expect(updated.gates[3].unlocked).toBe(true);
  });

  it('gate 4 requires gate 3 at 60%', () => {
    const progress = makeProgress({
      1: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
      2: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
      3: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.gates[4].unlocked).toBe(true);
  });

  it('does not mutate original progress', () => {
    const progress = makeProgress();
    const original2Unlocked = progress.gates[2].unlocked;
    updateGateUnlocks(progress);
    expect(progress.gates[2].unlocked).toBe(original2Unlocked);
  });

  // ── Sage titles ──

  it('assigns seeker when no gates completed', () => {
    const updated = updateGateUnlocks(makeProgress());
    expect(updated.sageTitle).toBe('seeker');
  });

  it('assigns student when gate 1 ≥ 60%', () => {
    const progress = makeProgress({
      1: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.sageTitle).toBe('student');
  });

  it('assigns practitioner when gate 2 ≥ 60%', () => {
    const progress = makeProgress({
      1: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
      2: makeGate({ a: { completed: true }, b: { completed: true }, c: {} }),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.sageTitle).toBe('practitioner');
  });

  it('assigns sage when all gates 1-4 are 100%', () => {
    const fullGate = (keys: string[]) => makeGate(
      Object.fromEntries(keys.map(k => [k, { completed: true }]))
    );
    const progress = makeProgress({
      1: fullGate(['a', 'b', 'c']),
      2: fullGate(['a', 'b', 'c']),
      3: fullGate(['a', 'b', 'c']),
      4: fullGate(['a', 'b', 'c']),
    });
    const updated = updateGateUnlocks(progress);
    expect(updated.sageTitle).toBe('sage');
  });
});

// ── completeActivity ──────────────────────────────────────

describe('completeActivity', () => {
  it('marks activity as completed', () => {
    const progress = makeProgress({
      1: makeGate({ myActivity: {} }),
    });
    const updated = completeActivity(progress, 1, 'myActivity', 80);
    expect(updated.gates[1].activities.myActivity.completed).toBe(true);
  });

  it('increments attempts', () => {
    const progress = makeProgress({
      1: makeGate({ myActivity: { attempts: 2 } }),
    });
    const updated = completeActivity(progress, 1, 'myActivity', 50);
    expect(updated.gates[1].activities.myActivity.attempts).toBe(3);
  });

  it('keeps bestScore as highest', () => {
    const progress = makeProgress({
      1: makeGate({ myActivity: { bestScore: 85 } }),
    });
    // Lower score should not overwrite
    const updated1 = completeActivity(progress, 1, 'myActivity', 70);
    expect(updated1.gates[1].activities.myActivity.bestScore).toBe(85);

    // Higher score should overwrite
    const updated2 = completeActivity(progress, 1, 'myActivity', 95);
    expect(updated2.gates[1].activities.myActivity.bestScore).toBe(95);
  });

  it('assigns stars based on score: ≥90 → 3, ≥70 → 2, >0 → 1, 0 → 0', () => {
    const test = (score: number, expectedStars: MasteryStars) => {
      const p = makeProgress({ 1: makeGate({ act: {} }) });
      const updated = completeActivity(p, 1, 'act', score);
      expect(updated.gates[1].activities.act.stars).toBe(expectedStars);
    };

    test(100, 3);
    test(95, 3);
    test(90, 3);
    test(89, 2);
    test(70, 2);
    test(69, 1);
    test(1, 1);
    test(0, 0);
  });

  it('sets lastAttempted timestamp', () => {
    const now = Date.now();
    const progress = makeProgress({ 1: makeGate({ act: {} }) });
    const updated = completeActivity(progress, 1, 'act', 50);
    expect(updated.gates[1].activities.act.lastAttempted).toBeGreaterThanOrEqual(now);
  });

  it('triggers gate unlock check after completion', () => {
    // Gate 1 has 2/3 activities done. Completing the third should unlock gate 2.
    const progress = makeProgress({
      1: makeGate({
        a: { completed: true },
        b: { completed: true },
        c: {},
      }),
    });
    // Complete 'c' — now 3/3 = 100% > 60%, should unlock gate 2
    const updated = completeActivity(progress, 1, 'c', 80);
    expect(updated.gates[2].unlocked).toBe(true);
  });

  it('does not mutate original progress', () => {
    const progress = makeProgress({ 1: makeGate({ act: {} }) });
    const originalCompleted = progress.gates[1].activities.act.completed;
    completeActivity(progress, 1, 'act', 90);
    expect(progress.gates[1].activities.act.completed).toBe(originalCompleted);
  });
});
