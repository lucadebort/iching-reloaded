# Semantic Color Usage Audit

## Executive Summary

Audit of color usage across the codebase to identify opportunities to use semantic tokens (`textPrimary`, `textSecondary`, `textTertiary`) instead of hardcoded gray values.

**Status**:
- ✅ Hexagram & Reading details already converted
- ⚠️ Many opportunities remain in learning screens
- 🐛 Found bug: Drawing canvas dashed lines invisible in dark mode

---

## Benefits of Semantic Tokens

Using `textPrimary`, `textSecondary`, `textTertiary` instead of `gray100`, `gray200`, etc.:

1. **Automatic Theme Adaptation**: Colors automatically adjust for light/dark/OLED modes
2. **WCAG Compliance**: Semantic tokens guarantee proper contrast ratios
3. **Maintainability**: Change once in colors.ts, applies everywhere
4. **Intent-Driven**: Code communicates purpose ("primary text") vs implementation ("gray100")
5. **Future-Proof**: Easy to add new themes or adjust existing ones

---

## Recommended Semantic Token Mapping

### Text Hierarchy
```typescript
// Primary content - headlines, body text, important info
theme.colors.textPrimary   // Was: gray100 (dark) / gray900 (light)

// Secondary content - descriptions, metadata, labels
theme.colors.textSecondary // Was: gray200 (dark) / gray700 (light)

// Tertiary content - hints, placeholders, subtle info
theme.colors.textTertiary  // Was: gray300-400 (dark) / gray500-600 (light)

// Decorative/disabled - very subtle elements
theme.colors.gray500       // For truly decorative elements
theme.colors.gray400       // For large text/UI only (light mode limitation)
```

---

## Audit Results

### ✅ Already Converted (Good Examples)

#### HexagramDetailScreen.tsx
```typescript
✅ judgment: textPrimary   (was: gray100)
✅ image: textSecondary    (was: gray200)
✅ lineText: textSecondary (was: gray200)
```

#### ReadingDetailScreen.tsx
```typescript
✅ judgment: textPrimary      (was: gray100)
✅ lineText: textSecondary    (was: gray200)
✅ futureJudgment: textSecondary (was: gray200)
✅ notesInput: textPrimary    (was: gray100)
✅ notesText: textPrimary     (was: gray100)
```

---

### 🔧 Opportunities for Improvement

#### 1. CastScreen.tsx
```typescript
// Current
instruction: { color: theme.colors.gray400 }  // Secondary instruction text
footerText: { color: theme.colors.gray500 }   // Subtle quote

// Recommended
instruction: { color: theme.colors.textTertiary }  // Clearer intent
footerText: { color: theme.colors.textTertiary }   // Clearer intent
```

**Rationale**: Instructions and footer quotes are tertiary content - important but not primary.

---

#### 2. ReadingDetailScreen.tsx (remaining)
```typescript
// Current - Good as-is (already semantic where it matters)
placeholderTextColor: theme.colors.gray500  // ✅ Correct for placeholder
changingIntro: { color: theme.colors.gray400 }  // ⚠️ Could be textTertiary
notesPlaceholder: { color: theme.colors.gray500 }  // ✅ Correct for placeholder

// Recommended changes
changingIntro: { color: theme.colors.textTertiary }  // Make it semantic
```

---

#### 3. TrigramIntroductionScreen.tsx (High Priority)

**Current Issues**: Heavy use of `gray100` and `gray300` which won't adapt to light mode

```typescript
// Text content
description: { color: theme.colors.gray100 }        // ❌ Should be textPrimary
qualityText: { color: theme.colors.gray100 }        // ❌ Should be textPrimary
elementDescription: { color: theme.colors.gray300 } // ❌ Should be textSecondary

// Labels and metadata
sectionTitle: { color: theme.colors.gray400 }       // ⚠️ Could be textTertiary
characterLabel: { color: theme.colors.gray500 }     // ✅ OK for label
characterValue: { color: theme.colors.gray300 }     // ❌ Should be textSecondary

// Instructions
instruction: { color: theme.colors.gray400 }        // ⚠️ Could be textTertiary
```

**Recommended**:
```typescript
description: { color: theme.colors.textPrimary }
qualityText: { color: theme.colors.textPrimary }
elementDescription: { color: theme.colors.textSecondary }
characterValue: { color: theme.colors.textSecondary }
sectionTitle: { color: theme.colors.textTertiary }
instruction: { color: theme.colors.textTertiary }
```

---

#### 4. TrigramPracticeScreen.tsx (High Priority)

```typescript
// Current
instructionText: { color: theme.colors.gray400 }     // ❌ Should be textTertiary
progressText: { color: theme.colors.gray500 }        // ✅ OK for metadata
resultText: { color: theme.colors.gray300 }          // ❌ Should be textSecondary
accuracyValue: { color: theme.colors.gray100 }       // ❌ Should be textPrimary
streakLabel: { color: theme.colors.gray400 }         // ⚠️ Could be textTertiary
buttonText: { color: theme.colors.gray400 }          // ⚠️ Could be textTertiary

// Recommended
instructionText: { color: theme.colors.textTertiary }
resultText: { color: theme.colors.textSecondary }
accuracyValue: { color: theme.colors.textPrimary }
streakLabel: { color: theme.colors.textTertiary }
buttonText: { color: theme.colors.textSecondary }
```

---

#### 5. TrigramDrawingPracticeScreen.tsx (High Priority)

```typescript
// Current
instructionText: { color: theme.colors.gray400 }     // ❌ Should be textTertiary
progressText: { color: theme.colors.gray500 }        // ✅ OK for metadata
resultText: { color: theme.colors.gray300 }          // ❌ Should be textSecondary
accuracyValue: { color: theme.colors.gray100 }       // ❌ Should be textPrimary
streakLabel: { color: theme.colors.gray400 }         // ⚠️ Could be textTertiary

// Recommended - same as TrigramPracticeScreen
```

---

#### 6. LearnScreen.tsx

```typescript
// Current
sectionDescription: { color: theme.colors.gray400 }  // ⚠️ Could be textTertiary
cardDescription: { color: theme.colors.gray500 }     // ✅ OK for subtle descriptions

// Recommended
sectionDescription: { color: theme.colors.textTertiary }
```

---

### 🐛 Critical Bug Found

#### TrigramDrawingCanvas.tsx - Line 375

**Issue**: Dashed guide lines invisible in dark mode

```typescript
// Current - WRONG! Uses static theme
stroke={theme.colors.border}  // ❌ BUG: Static import, doesn't update

// Should be
stroke={dynamicTheme.colors.border}  // ✅ Dynamic theme from useTheme()
```

**Impact**: Guide lines show in light mode but are invisible in dark mode, confusing users.

**Also found** (lines 386, 399, 417, 440, 454):
- `theme.colors.gray400` → should be `dynamicTheme.colors.gray400`
- `theme.colors.goldLight` → should be `dynamicTheme.colors.goldLight`
- `theme.colors.goldMuted` → should be `dynamicTheme.colors.goldMuted`
- `theme.colors.goldPrimary` → should be `dynamicTheme.colors.goldPrimary`

---

## Priority Recommendations

### 🔥 Critical (Do Immediately)
1. **Fix TrigramDrawingCanvas.tsx** - Guide lines not visible in dark mode
   - Change all `theme.colors.X` to `dynamicTheme.colors.X` in SVG elements

### 📈 High Priority (Learning Screens)
2. **TrigramIntroductionScreen.tsx** - Convert all gray100/300 to semantic tokens
3. **TrigramPracticeScreen.tsx** - Convert all gray100/300/400 to semantic tokens
4. **TrigramDrawingPracticeScreen.tsx** - Convert all gray100/300/400 to semantic tokens

### 📊 Medium Priority (Polish)
5. **CastScreen.tsx** - Convert gray400/500 instructions to textTertiary
6. **LearnScreen.tsx** - Convert gray400 descriptions to textTertiary
7. **ReadingDetailScreen.tsx** - Convert remaining gray400 to textTertiary

---

## Implementation Guide

### Pattern to Follow

```typescript
// ❌ Old way (hardcoded)
const styles = StyleSheet.create({
  text: {
    color: theme.colors.gray100,  // Static, won't adapt
  },
});

// ✅ New way (semantic)
const styles = StyleSheet.create({
  text: {
    color: theme.colors.textPrimary,  // Semantic, adapts automatically
  },
});
```

### When to Keep Gray Values

Keep `gray400`, `gray500`, etc. for:
- **Placeholders**: `placeholderTextColor={theme.colors.gray500}`
- **Borders**: `borderColor: theme.colors.border` (already semantic!)
- **Backgrounds**: `backgroundColor: theme.colors.surface`
- **True decorative elements**: Very subtle UI chrome
- **Metadata badges**: Small labels, counts, timestamps

### When to Use Semantic Tokens

Use `textPrimary`, `textSecondary`, `textTertiary` for:
- **Body text**: Paragraphs, descriptions, content
- **Headings**: Section titles, card titles
- **Labels**: Form labels, setting names
- **Instructions**: Help text, onboarding copy
- **Results**: Status messages, feedback text
- **Button text**: Action button labels

---

## Expected Impact

After implementing these changes:

### Light Mode
- All text will be properly dark and readable
- No more faded gray text on light backgrounds
- Hierarchy will be clear: dark → medium → light

### Dark Mode
- All text properly light and readable
- Consistent with current implementation
- Hierarchy maintained: bright → medium → dim

### OLED Mode
- Maximum contrast on pure black
- Battery-efficient while readable
- Same hierarchy as dark mode but more dramatic

### Accessibility
- All semantic tokens guarantee WCAG AA compliance
- 4.5:1+ contrast for normal text
- 7.0:1+ (AAA) for primary content
- No more contrast failures

---

## Files Requiring Changes

### Critical (Bug Fix)
- [ ] `src/components/learning/TrigramDrawingCanvas.tsx` (line 375 + others)

### High Priority (Learning Flow)
- [ ] `src/features/learning/TrigramIntroductionScreen.tsx`
- [ ] `src/features/learning/TrigramPracticeScreen.tsx`
- [ ] `src/features/learning/TrigramDrawingPracticeScreen.tsx`

### Medium Priority (Polish)
- [ ] `src/features/cast/CastScreen.tsx`
- [ ] `src/features/cast/ReadingDetailScreen.tsx` (changingIntro only)
- [ ] `src/features/learning/LearnScreen.tsx`

---

## Conclusion

The semantic token approach you've identified is exactly right. It's a best practice that makes the codebase:
- More maintainable
- More accessible
- More adaptable to new themes
- Self-documenting (intent is clear)

The learning screens are the biggest opportunity, and fixing the drawing canvas bug is critical for user experience.
