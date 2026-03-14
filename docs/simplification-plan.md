# App Simplification Plan

## The Problem

The app doesn't communicate, doesn't orient, doesn't make newcomers curious.
Tester Elisa (iPhone 12 mini, no I Ching knowledge) completed the full journey and still couldn't answer "What is the I Ching and why should I care?"

## 5 Ideas

### 1. First cast = onboarding
Kill the 4 slide onboarding. First cast is annotated with contextual one-liners that vanish after first use.
- On globe: "The I Ching is humanity's oldest book of wisdom. You ask a question. It answers."
- Before casting: "Three coins, six times. Each combination creates a line — solid or broken."
- At result: "This is your hexagram — one of 64 archetypal situations. It's a mirror, not a prediction."

### 2. Progressive reading
First cast shows ONLY: hexagram name, Judgment, Oracle AI interpretation.
No trigrams, no changing lines, no "Structure." Those appear after completing the relevant Learn gate.
Complexity is earned, not suffered.

### 3. Summary card
After every cast, before full reading, a bottom sheet:
- Hexagram name
- One-line essence ("Nourishment. Inner resources.")
- One human sentence ("Tend to what feeds your spirit.")
- [Read the full reading →]

### 4. Curiosity, not curriculum
Replace rigid 5-gate Learn with contextual "why?" links:
- After trigrams in reading: "Why two halves? →"
- After changing lines: "Why do lines change? →"
- After cast: "How did coins become an oracle? →"
Each opens a 30-second micro-lesson, not a 5-minute gate.

### 5. Living home screen
CastScreen becomes alive:
- Last hexagram visible (small, top)
- Current solar term / season
- Daily wisdom fragment from a random hexagram
- "Consult the Oracle" button stays protagonist

## Priority Combination
- Ideas 1 + 3: highest impact, solve Elisa's problem directly
- Idea 2: most courageous, more work
- Ideas 4 + 5: future iterations

## Technical Fix (ship now regardless)
- Contemplate keyboard overlap on iPhone 12 mini: add ScrollView, hide circle when keyboard open, reduce padding
