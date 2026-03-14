# Learning Gates Activity Design Document

## Overview

This document specifies the design and implementation for the 7 unimplemented Learning Gate activities. Each activity follows the established patterns from the existing implemented activities (BalanceGameScreen, TheLinesScreen, TimelineScreen, etc.).

## Common Patterns

All activities share:
- `ScreenContainer` with `edges={['top']}`
- `useTheme()` for design tokens
- `useNavigation<RootStackNavigationProp>()` for navigation
- Back button (left arrow) in top bar
- `completeActivity()` + `saveGateProgress()` for progress tracking
- Star system: >= 90% = 3 stars, >= 70% = 2 stars, > 0% = 1 star
- `haptics` feedback on interactions
- Reanimated animations (`FadeIn`, `FadeInUp`, etc.)
- Result screen with stars, score, message, and "Continue" button

---

## 1. Trigram Match (Gate II) — `trigram-match`

**Concept:** Memory card matching game. 16 cards (8 pairs): each trigram paired with its element/nature name.

**Mechanics:**
- 4x4 grid of face-down cards
- Tap to flip a card (reveals trigram symbol OR element name)
- Match trigram with its element (e.g., Qian <-> Heaven)
- Matched pairs stay face-up with gold highlight
- Track: moves count, time, matches found
- Score: based on efficiency (fewer moves = higher score)

**Data:** 8 trigrams from `trigram-data.ts` (Qian/Heaven, Kun/Earth, Kan/Water, Li/Fire, Zhen/Thunder, Xun/Wind, Gen/Mountain, Dui/Lake)

**Completion:** All 8 pairs matched. Score = max(0, 100 - (moves - 8) * 5). 8 moves is perfect (one successful match attempt per pair).

---

## 2. Daily Hexagram (Gate III) — `daily-hexagram`

**Concept:** One hexagram per day for contemplation. Deterministic based on date (day-of-year mod 64).

**Mechanics:**
- Show today's hexagram: symbol, Chinese, pinyin, name
- Display the Judgment text
- Show upper/lower trigrams composition
- "Mark as Studied" button that tracks progress
- Counter: "X of 64 hexagrams studied"
- Uses `studiedHexagrams` array in GateProgress

**Completion:** Auto-completes on first study. Stars based on total studied: >= 32 = 3 stars, >= 16 = 2 stars, >= 1 = 1 star.

---

## 3. Name That Hexagram (Gate III) — `name-hexagram`

**Concept:** 4-choice quiz. Show a hexagram symbol, pick its name from 4 options.

**Mechanics:**
- 10 questions per round
- Show hexagram symbol prominently
- 4 answer buttons (1 correct, 3 random distractors)
- Immediate feedback: correct (green) / wrong (red + show correct)
- Progress bar at top
- Score: correct answers / total questions

**Data:** `hexagramSummaries` for all 64 hexagram names and symbols.

---

## 4. Hexagram Anatomy (Gate III) — `hexagram-anatomy`

**Concept:** Interactive hexagram structure explorer. Tap different parts to learn.

**Mechanics:**
- Random hexagram (or passed via params)
- Large hexagram display with 6 lines
- Tap zones: Upper Trigram, Lower Trigram, Nuclear Trigram (lines 2-4 and 3-5)
- Each tap reveals info card with trigram name, element, attribute
- Line position labels (1-6 from bottom)
- "Next Hexagram" button to explore another
- Navigate through 5 hexagrams to complete

**Data:** `hexagramComposition`, `hexagramSummaries`, `trigrams` from hexagram-lookup.ts

---

## 5. Transformation Game (Gate IV) — `transformation-game`

**Concept:** Given a hexagram with marked changing lines, identify the resulting (future) hexagram.

**Mechanics:**
- Show original hexagram with changing lines highlighted (gold dots)
- User mentally transforms: old yang (9) -> yin, old yin (6) -> yang
- 4-choice quiz for the resulting hexagram
- 8 questions per round
- Progressively harder: 1 changing line -> 2 -> 3

**Data:** `hexagramComposition`, `getHexagramLines()`, `calculateHexagramNumber()`

---

## 6. Line Positions (Gate IV) — `line-positions`

**Concept:** Learn the symbolic meaning of each of the 6 positions in a hexagram.

**Mechanics:**
- Scrollable lesson with 6 sections (one per line position)
- Each section: position number, traditional name, symbolic meaning
- Interactive: tap a position to see it highlighted on a sample hexagram
- Positions: 1=Beginning/Foundation, 2=Official/Inner, 3=Transition/Danger, 4=Minister/Near Power, 5=Ruler/Culmination, 6=Sage/Beyond
- Complete by scrolling through all positions

**Data:** Traditional I Ching line position meanings (hardcoded content).

---

## 7. Reading Simulator (Gate IV) — `reading-simulator`

**Concept:** Practice interpreting a complete reading with guided steps.

**Mechanics:**
- Present a scenario (life question) + hexagram + changing lines
- Guided analysis steps:
  1. Identify the hexagram and its general meaning
  2. Read the Judgment
  3. Identify changing lines and their texts
  4. Determine the future hexagram
  5. Synthesize an interpretation
- Multiple-choice at each step
- 3 scenarios per session

**Data:** Pre-built scenarios with hexagram data from `hexagram-data.ts`

---

## File Structure

```
src/features/learning/activities/
  TrigramMatchScreen.tsx       (Gate II)
  DailyHexagramScreen.tsx      (Gate III)
  NameThatHexagramScreen.tsx   (Gate III)
  HexagramAnatomyScreen.tsx    (Gate III)
  TransformationGameScreen.tsx (Gate IV)
  LinePositionsScreen.tsx      (Gate IV)
  ReadingSimulatorScreen.tsx   (Gate IV)
```

## Route Updates (App.tsx)

Replace `ComingSoonScreen` with actual screen components for:
- TrigramMatch
- DailyHexagram
- NameThatHexagram
- HexagramAnatomy
- TransformationGame
- LinePositions
- ReadingSimulator
