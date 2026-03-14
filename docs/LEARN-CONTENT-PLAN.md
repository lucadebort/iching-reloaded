# Learn Section — Content Plan

## Current State Analysis

### What Works Well
- **Gate I (Yin & Yang)**: Excellent progression — lesson → game → bridge. 3 activities, solid.
- **Gate II (Trigrams)**: Strong variety — intro → flashcards → drawing → memory → combinator. 4 activities.
- **Gate IV (Change)**: Best content depth — transformation quiz, line positions, reading simulator. 3 activities with rich pedagogical value.
- **Progress system**: Gate unlock at 60%, star ratings, sage titles — all motivating.
- **Aesthetic quality**: Every screen is polished, contemplative, on-brand.

### What's Weak
- **Gate III (Hexagrams)**: Only 3 activities. DailyHexagram is 1-per-day gated (slow). NameThatHexagram is a simple name quiz. HexagramAnatomy is good but limited to 5 random hexagrams.
- **Gate V (Tradition)**: Only 2 activities. Timeline + Sages are both passive reading — no exercises.
- **ReadingSimulator**: Only 4 scenarios (shows 3 per session). Needs more variety.
- **No spaced repetition**: SM-2 code exists in learning.ts but appears unused. No review incentive after completing activities.

### What's Missing (the real gaps)
1. **The Casting Method** — How to physically cast a reading (3 coins, yarrow). The app teaches what hexagrams are but not how to create one by hand.
2. **The Art of Asking** — How to formulate questions. The Oracle tab lets users type anything, but nobody teaches the discipline of asking well.
3. **Reading the Text** — The I Ching has a specific text structure (Judgment, Image, Line texts). Users see AI interpretations but never learn to read the original.
4. **The Bridge to Practice** — No connection between Learn and Cast. A user could complete all 5 gates and still not understand how to interpret a reading themselves.

---

## Proposed Revised Structure

The 5-gate structure is sound. I propose **strengthening Gates III-V** and adding the missing pedagogical bridge.

### Gate I — "The Dual Nature" (unchanged)
3 activities. No changes needed.

| # | Activity | Type | Status |
|---|----------|------|--------|
| 1 | The Two Forces | Lesson (carousel) | ✓ Keep |
| 2 | The Balance | Game (swipe) | ✓ Keep |
| 3 | The Lines | Exercise (build) | ✓ Keep |

### Gate II — "The Eight Symbols" (unchanged)
4 activities. No changes needed.

| # | Activity | Type | Status |
|---|----------|------|--------|
| 1 | Study the Trigrams | Flashcards | ✓ Keep |
| 2 | Draw the Trigrams | Exercise (build) | ✓ Keep |
| 3 | Trigram Match | Game (memory) | ✓ Keep |
| 4 | Hexagram Combinator | Explorer | ✓ Keep |

### Gate III — "The Sixty-Four" (expand: 3 → 5 activities)

| # | Activity | Type | Status |
|---|----------|------|--------|
| 1 | Daily Hexagram | Contemplation | ✓ Keep (improve) |
| 2 | Name That Hexagram | Quiz | ✓ Keep |
| 3 | Hexagram Anatomy | Explorer | ✓ Keep |
| 4 | **Hexagram Pairs** | Lesson + Exercise | **NEW** |
| 5 | **Reading the Text** | Lesson + Exercise | **NEW** |

**Hexagram Pairs** — The 64 hexagrams form 32 pairs. Each hexagram is paired with its inverse (flipped upside-down) or its complement (all lines reversed). This is fundamental to understanding the system's symmetry.
- Format: Show a hexagram, ask "What is its pair?" (visual drag or multiple choice)
- Teach inverse vs complement distinction
- ~10 pairs per session, progressing from easy (1↔2, Creative↔Receptive) to harder ones
- Visual: animated hexagram flip/reversal to show the relationship

**Reading the Text** — Teach the structure of a single hexagram's classical text.
- Format: Guided walkthrough of 3 random hexagrams per session
- Show: Judgment → Image → 6 Line texts
- For each section, explain what it is and what to look for
- Exercise: Given a Judgment text, identify the core advice (multiple choice)
- Bridges to Gate IV's Reading Simulator by building text literacy

### Gate IV — "The Way of Change" (expand: 3 → 5 activities)

| # | Activity | Type | Status |
|---|----------|------|--------|
| 1 | Transformation Game | Quiz | ✓ Keep |
| 2 | Line Positions | Lesson | ✓ Keep (fix i18n) |
| 3 | **The Casting Method** | Lesson + Interactive | **NEW** |
| 4 | **The Art of Asking** | Lesson + Exercise | **NEW** |
| 5 | Reading Simulator | Scenario quiz | ✓ Keep (expand scenarios) |

**The Casting Method** — Teach the 3-coin method step by step.
- Format: Interactive simulation
- Page 1: History — why we cast (connecting fate to the present moment)
- Page 2: The 3 coins — heads=3, tails=2. Sum determines line type (6,7,8,9)
- Page 3: Interactive coin toss — user "throws" 3 coins (tap to flip), sees the sum, learns which line it produces (6=old yin, 7=young yang, 8=young yin, 9=old yang)
- Page 4: Build a full hexagram — 6 throws, building from bottom up (mirrors TheLines from Gate I)
- Page 5: The reading is revealed — show the hexagram they just built and its name
- Optional: Brief mention of the yarrow stalk method (contemplative reading, not interactive)

**The Art of Asking** — The discipline of formulating questions for the I Ching.
- Format: Lesson with exercises
- Teach: Open vs closed questions, present-focused vs future-focused, sincere inquiry vs idle curiosity
- Bad examples: "Will I get rich?" → Why this doesn't work
- Good examples: "What should I attend to in my career right now?" → Why this works
- Exercise: Given 4 phrased questions, identify the best one for consulting the Oracle
- Exercise: Given a vague question, select the better rephrasing
- Connects directly to the Cast tab — after completing this, users ask better questions

### Gate V — "The Living Tradition" (expand: 2 → 3 activities)

| # | Activity | Type | Status |
|---|----------|------|--------|
| 1 | The Timeline | Reading | ✓ Keep (fix i18n) |
| 2 | Voices of the Sages | Reading + Reflection | ✓ Keep |
| 3 | **Schools of Thought** | Lesson | **NEW** |

**Schools of Thought** — How different traditions interpret the I Ching.
- Format: Swipe cards (similar to YinYangLesson)
- Card 1: The Divinatory tradition (Shang/Zhou) — the Oracle as voice of Heaven
- Card 2: The Confucian tradition — moral philosophy, self-cultivation
- Card 3: The Daoist tradition — naturalness, wu-wei, flowing with change
- Card 4: The Neo-Confucian tradition (Zhu Xi) — cosmological principles, li and qi
- Card 5: The Western tradition (Wilhelm/Jung) — synchronicity, the unconscious, archetypes
- Card 6: Your own path — the I Ching adapts to the reader
- No quiz/score — purely contemplative, like the Sages activity

---

## Fixes & Improvements to Existing Activities

### Must Fix (i18n / bugs)
1. **LinePositions**: Move 6 position descriptions (name, subtitle, body, principle) to i18n
2. **Timeline**: Move 9 event texts (era, year, title, subtitle, body, quotes) to i18n
3. **ReadingSimulator**: Move 4 scenarios (situation, step questions/options/explanations) to i18n. Fix hardcoded "Continue" button
4. **sagesData.ts**: Remove dead `SAGES` export (the old array with full English text). Only `SAGE_DEFS` is used

### Should Improve
5. **ReadingSimulator**: Add 4-6 more scenarios (total 8-10). New scenario themes: health/wellness, family conflict, spiritual practice, financial decision, moving/relocation, starting studies
6. **DailyHexagram**: Add a reflection prompt at the bottom ("What in your life does this hexagram speak to today?") with a text input that saves to AsyncStorage. Not scored — purely contemplative
7. **SagesScreen**: Show per-sage read progress (currently hardcoded `readCount={0}`)
8. **Timeline**: Require expanding at least 5/9 events before allowing completion (currently triggers on scroll-to-bottom)

### Nice to Have
9. **Review Mode**: After completing all activities in a gate, unlock a "Review" button that shuffles questions from all completed quizzes (BalanceGame, NameThatHexagram, TransformationGame). Uses spaced repetition intervals
10. **Learning → Cast connection**: After completing Gate IV, show a subtle prompt in the Cast tab: "You've learned how to read the Oracle. Now ask your own question."

---

## Implementation Priority

### Phase 1 — Fixes (1-2 days)
- i18n: LinePositions, Timeline, ReadingSimulator content
- Bug: ReadingSimulator "Continue" button
- Cleanup: Remove dead SAGES array

### Phase 2 — Gate IV additions (highest value)
- **The Casting Method** — teaches the physical ritual, bridges learning to doing
- **The Art of Asking** — directly improves the Oracle experience
- Add 4-6 more ReadingSimulator scenarios

### Phase 3 — Gate III additions
- **Reading the Text** — teaches text literacy
- **Hexagram Pairs** — teaches structural relationships
- DailyHexagram reflection prompt

### Phase 4 — Gate V addition
- **Schools of Thought** — purely contemplative, builds philosophical depth

### Phase 5 — Quality of life
- SagesScreen read progress
- Timeline completion improvement
- Review Mode (spaced repetition)

---

## Summary

| Gate | Current | Proposed | Change |
|------|---------|----------|--------|
| I | 3 activities | 3 activities | — |
| II | 4 activities | 4 activities | — |
| III | 3 activities | 5 activities | +2 new |
| IV | 3 activities | 5 activities | +2 new |
| V | 2 activities | 3 activities | +1 new |
| **Total** | **15** | **20** | **+5 new activities** |

The 5 new activities fill the pedagogical gaps:
1. **Hexagram Pairs** → structural understanding
2. **Reading the Text** → text literacy
3. **The Casting Method** → the physical ritual
4. **The Art of Asking** → question discipline
5. **Schools of Thought** → philosophical depth
