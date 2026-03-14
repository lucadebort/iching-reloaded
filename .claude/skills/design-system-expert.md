---
name: design-system-expert
description: "Expert-level design system creation, architecture, and documentation for codebases. Use when building design tokens, component libraries, design system documentation, icon systems, theming strategies, or any systematic design infrastructure. Triggers on requests involving design tokens (including W3C DTCG format), component APIs, design system architecture, Style Dictionary / style-dictionary, semantic naming, component documentation, accessibility patterns, theming, multi-brand systems, design system governance, CSS custom properties, Tailwind theme configuration, or token-driven styling. Also trigger when the user mentions Carbon, Material, Radix, Spectrum, Lightning, Polaris, or any established design system as a reference. Even if the user doesn't say 'design system' explicitly — if they ask to systematize colors, spacing, typography, or components across a codebase, use this skill."
---

# Design System Expert

Build design systems that are semantic, scalable, and engineered for real codebases.

## Before you start

Determine where the user is. Ask yourself (don't ask the user unless genuinely ambiguous):

```
Is there an existing codebase?
├─ YES → Audit first (see Audit workflow)
│   ├─ Are there existing tokens/variables? → Migrate to DTCG
│   └─ Hardcoded values everywhere? → Extract → Rationalize → Tokenize
└─ NO → Greenfield (see Greenfield workflow)
    └─ Start with Token Architecture, then Components
```

Then determine the **implementation target**:

```
What's the styling approach?
├─ CSS Custom Properties → Generate :root declarations + theme switching
├─ Tailwind CSS → Generate tailwind.config token extension
├─ CSS-in-JS (styled-components, Emotion, Stitches) → Generate theme object
├─ Vanilla CSS / Sass → Generate Sass variables or CSS custom properties
└─ Multiple targets → Use Style Dictionary with multi-platform output
```

If in doubt, default to **CSS Custom Properties** — they're framework-agnostic, natively supported, and the most portable choice.

## Philosophy

A design system is a language, not a library. Every decision answers *what does this mean?* before *how does this look?*

- **Tokens are vocabulary; components are grammar.** Tokens carry meaning across the entire system. Components compose tokens into patterns.
- **Semantic over visual.** `color-action-primary` not `blue-500`. Names describe intent, not appearance.
- **Constraints enable; options paralyze.** A scale of 8 spacing values beats 50 arbitrary ones.
- **One source of truth.** Tokens are defined once in DTCG format, then transformed to every target (CSS, Tailwind, JS, iOS, Android) via build pipeline.

## Token Architecture

### W3C Design Token Community Group (DTCG) Format

All tokens use the DTCG spec. This is the industry standard adopted by Figma, Style Dictionary 4+, and most modern tooling. If the codebase uses an older format, migrate it.

```json
{
  "color": {
    "text": {
      "primary": {
        "$value": "{color.neutral.900}",
        "$type": "color",
        "$description": "Primary text for body content and headings"
      }
    }
  }
}
```

Key rules:
- `$value` — the token value (can reference other tokens with `{path.to.token}`)
- `$type` — declared at any level, inherited by children
- `$description` — always include; this is documentation, not decoration
- Group-level `$type` avoids repetition (set `"$type": "color"` on the `color` group)

### Token Hierarchy (3 tiers)

```
┌─────────────────────────────────────────────────────────────┐
│  SEMANTIC TOKENS (consumers use these exclusively)          │
│  color.text.primary, spacing.section, radius.interactive    │
├─────────────────────────────────────────────────────────────┤
│  CONTEXTUAL / ALIAS TOKENS (bridge layer)                   │
│  color.brand.500, spacing.6, radius.md                      │
├─────────────────────────────────────────────────────────────┤
│  PRIMITIVE TOKENS (raw values, never used directly)         │
│  #1a1a1a, 24px, 8px                                        │
└─────────────────────────────────────────────────────────────┘
```

Consumers (components, pages) reference semantic tokens only. This makes theming a matter of remapping aliases, not rewriting components.

### Token Categories

| Category | DTCG `$type` | Naming pattern | Example |
|----------|-------------|----------------|---------|
| Color | `color` | `color.{context}.{variant}` | `color.surface.elevated` |
| Typography | `typography` | `font.{property}.{scale}` | `font.size.lg` |
| Spacing | `dimension` | `spacing.{context}` or `spacing.{scale}` | `spacing.inline.sm` |
| Border radius | `dimension` | `radius.{context}` | `radius.interactive` |
| Elevation | `shadow` | `elevation.{level}` | `elevation.overlay` |
| Duration | `duration` | `duration.{speed}` | `duration.fast` |
| Easing | `cubicBezier` | `easing.{type}` | `easing.expressive` |

See `references/token-scales.md` for complete scale definitions with values.

### File Structure

```
tokens/
├── primitives/
│   ├── colors.json          # Raw palette (neutral, blue, red, green, amber)
│   ├── typography.json      # Font stacks, raw sizes, weights
│   ├── spacing.json         # Base unit scale (4px grid)
│   └── elevation.json       # Raw shadow values
├── semantic/
│   ├── colors.json          # Intent-based: action, feedback, surface, text, border
│   ├── typography.json      # Role-based: heading, body, caption, label
│   ├── spacing.json         # Context-based: inline, stack, section, page
│   └── motion.json          # Duration + easing pairings
├── themes/
│   ├── light.json           # Default theme (can be empty if primitives = light)
│   └── dark.json            # Dark overrides (remaps semantic → different primitives)
└── $metadata.json           # DTCG metadata, token set order
```

For multi-brand systems, see the Theming section.

## Component Architecture

### API Design Principles

1. **Props describe intent, not implementation.**
   `variant="primary"` (what it means) — never `backgroundColor="blue"` (how it looks).

2. **Booleans for binary states only.**
   `disabled`, `loading`, `selected` — never `large` (use `size="lg"`).

3. **Composition via slots.**
   Prefer `startSlot`, `endSlot` over conditional rendering of icons.

4. **Forward refs and spread props.**
   Every component forwards `ref` and spreads remaining props to the root element.

5. **Tokens only — zero hardcoded values.**
   Every color, spacing, radius, shadow must come from a token. If you need a new value, add a token first.

### Standard Component Interface

```typescript
interface BaseComponentProps {
  /** Visual intent */
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost';
  /** Size scale */
  size?: 'sm' | 'md' | 'lg';
  /** Disabled state — blocks interaction, reduces opacity */
  disabled?: boolean;
  /** Loading state — shows spinner, blocks interaction */
  loading?: boolean;
  /** Content */
  children: React.ReactNode;
  /** Slot before children (typically icon) */
  startSlot?: React.ReactNode;
  /** Slot after children */
  endSlot?: React.ReactNode;
  /** Escape hatch — use sparingly, document when used */
  className?: string;
}
```

Not every component needs every prop. Only include what's meaningful. A `Divider` doesn't need `variant`.

### Component Taxonomy

| Layer | Role | Examples | Rule of thumb |
|-------|------|----------|---------------|
| **Primitives** | Layout building blocks | `Box`, `Flex`, `Grid`, `Text`, `Icon` | No visual opinion, pure structure |
| **Atoms** | Single-purpose UI elements | `Button`, `Input`, `Badge`, `Avatar`, `Tag` | One responsibility, fully tokenized |
| **Molecules** | Composed patterns | `FormField`, `Card`, `ListItem`, `SearchBar` | 2-3 atoms combined with layout logic |
| **Organisms** | Complex sections | `Header`, `Sidebar`, `DataTable`, `Modal` | Multiple molecules, may manage state |
| **Templates** | Page-level layouts | `DashboardLayout`, `AuthLayout` | Slot-based, no content opinion |

See `references/component-checklist.md` for the pre-release validation checklist.

## Implementation Patterns

### CSS Custom Properties (recommended default)

Generate from DTCG tokens:

```css
/* Generated — do not edit manually */
:root {
  /* Primitives */
  --color-neutral-900: #171717;
  --color-neutral-50: #fafafa;

  /* Semantic (light theme, default) */
  --color-text-primary: var(--color-neutral-900);
  --color-surface-base: var(--color-neutral-0);
  --spacing-stack-md: 1rem;
  --radius-interactive: 0.5rem;
}

[data-theme="dark"] {
  --color-text-primary: var(--color-neutral-50);
  --color-surface-base: var(--color-neutral-900);
}
```

Components consume tokens only:

```css
.button-primary {
  background: var(--color-action-primary-default);
  color: var(--color-text-on-action);
  padding: var(--spacing-inline-md) var(--spacing-inline-lg);
  border-radius: var(--radius-interactive);
  transition: background var(--duration-fast) var(--easing-out);
}
```

### Tailwind CSS Integration

Extend the config from tokens (not replace):

```js
// tailwind.config.js
const tokens = require('./tokens/generated/tailwind-tokens');

module.exports = {
  theme: {
    extend: {
      colors: tokens.colors,
      spacing: tokens.spacing,
      borderRadius: tokens.borderRadius,
      boxShadow: tokens.elevation,
      fontSize: tokens.fontSize,
    }
  }
}
```

This preserves Tailwind's utility classes while injecting your semantic values. Components then use `bg-action-primary` instead of `bg-blue-500`.

### Responsive Tokens

Tokens don't change at breakpoints — **compositions** do. Instead of "responsive tokens," use semantic tokens that map to different scales:

```css
:root {
  --spacing-page-gutter: var(--spacing-4);     /* 16px mobile */
  --font-size-display: var(--font-size-3xl);   /* 30px mobile */
}

@media (min-width: 768px) {
  :root {
    --spacing-page-gutter: var(--spacing-8);   /* 32px tablet */
    --font-size-display: var(--font-size-4xl); /* 36px tablet */
  }
}

@media (min-width: 1280px) {
  :root {
    --spacing-page-gutter: var(--spacing-16);  /* 64px desktop */
    --font-size-display: var(--font-size-5xl); /* 48px desktop */
  }
}
```

This keeps the semantic name stable (`--spacing-page-gutter`) while the value adapts.

## Theming

### Single-Brand, Multi-Theme (Light/Dark)

Themes remap semantic tokens to different primitives:

```json
// themes/dark.json (DTCG)
{
  "color": {
    "text": {
      "primary": { "$value": "{color.neutral.50}" },
      "secondary": { "$value": "{color.neutral.400}" }
    },
    "surface": {
      "base": { "$value": "{color.neutral.900}" },
      "elevated": { "$value": "{color.neutral.800}" }
    }
  }
}
```

### Multi-Brand

Brands share semantic structure but override primitives:

```
tokens/
├── core/
│   └── semantic.json        # Token names + structure (shared across brands)
├── brands/
│   ├── brand-a/
│   │   ├── primitives.json  # Brand A palette, type scale
│   │   └── themes/
│   │       ├── light.json
│   │       └── dark.json
│   └── brand-b/
│       ├── primitives.json  # Brand B palette, type scale
│       └── themes/
│           ├── light.json
│           └── dark.json
```

Semantic structure is constant. Brands vary at the primitive layer. Themes vary at the semantic layer. This gives you `brands × themes` combinations from one component library.

## Icon System

### Naming Convention

`{category}-{object}-{modifier}`

- `nav-arrow-left`, `nav-chevron-down`
- `action-edit`, `action-delete`, `action-share`
- `status-warning-filled`, `status-success-outline`
- `object-file`, `object-folder`, `object-user`

### Categories

`nav` (arrows, chevrons, menu) · `action` (edit, delete, add, share, download) · `object` (file, folder, user, document) · `status` (success, warning, error, info) · `media` (play, pause, volume) · `comm` (mail, chat, notification)

### Sizing

Icons scale with the type system. Define semantic sizes as tokens:

| Token | Value | Usage |
|-------|-------|-------|
| `icon.size.sm` | 16px | Inline with body text |
| `icon.size.md` | 20px | Default in buttons and inputs |
| `icon.size.lg` | 24px | Prominent UI, navigation |
| `icon.size.xl` | 32px | Feature icons, empty states |

## Documentation Standards

Every component ships with documentation. Minimum viable docs:

1. **One-line description.** What it is and when to use it.
2. **Props table.** Type, default, description for every prop.
3. **Do / Don't.** At least 2 of each — real guidelines, not platitudes.
4. **Accessibility.** Keyboard behavior, ARIA requirements, screen reader announcements.
5. **Code examples.** The 3 most common use cases, copy-pasteable.

See `references/accessibility-patterns.md` for WCAG patterns by component type.

## Governance

### Token Changes

| Change type | Semver | Migration |
|-------------|--------|-----------|
| Add token | Minor | None needed |
| Rename token | Major | Find-replace across codebase, provide codemod |
| Change value | Patch | Visual regression test |
| Remove token | Major | Deprecate first (mark `$deprecated: true`), remove in next major |

### Deprecation Pattern

```json
{
  "color": {
    "brand": {
      "primary": {
        "$value": "{color.blue.500}",
        "$deprecated": "Use color.action.primary.default instead. Will be removed in v3.0."
      }
    }
  }
}
```

When generating CSS/JS from deprecated tokens, emit a console warning in development builds.

### Changelog Discipline

Every PR that touches tokens or component APIs updates `CHANGELOG.md`:

```markdown
## [2.1.0] - 2026-03-06

### Added
- `color.surface.scrim` token for overlay backgrounds
- `Drawer` component

### Changed
- `Button` loading state now preserves width (prevents layout shift)

### Deprecated
- `color.brand.primary` — use `color.action.primary.default`
```

## Workflows

### Audit (existing codebase)

1. **Extract** — Scan stylesheets for hardcoded values (`grep -rn` for hex colors, px/rem values, font stacks).
2. **Catalog** — Group by category. Count occurrences. Identify the actual scale in use.
3. **Rationalize** — Map messy values to a clean scale (snap 13px → 12px, 15px → 16px). Document every decision.
4. **Tokenize** — Create DTCG token files. Replace hardcoded values with token references.
5. **Validate** — Theme-switch test (light/dark). Check nothing breaks at responsive breakpoints.

### Greenfield

1. **Define primitives** — Color palette, type scale (modular ratio), spacing scale (4px base), elevation, motion.
2. **Define semantics** — Map intents to primitives. Name every token.
3. **Set up build** — Style Dictionary config (or manual generation) targeting your stack.
4. **Build first component** — `Button` is the canonical starting point. It exercises color, typography, spacing, radius, motion, and states.
5. **Expand** — Add components based on product needs, not hypothetical completeness.

### Adding a New Token

1. Check it doesn't already exist under a different name.
2. Add to the correct tier (usually semantic, referencing an existing primitive).
3. Include `$description`.
4. Regenerate output files.
5. Use it in the component that needs it.

### Adding a New Component

1. Define API (props, variants, states) before writing any JSX.
2. Build with tokens only — if you need a value that doesn't exist, add the token first.
3. Document as you build, not after.
4. Run through `references/component-checklist.md`.

## Output Formats

When generating token files, produce DTCG-compliant JSON:

```json
{
  "spacing": {
    "$type": "dimension",
    "1": { "$value": "4px", "$description": "Tight inline spacing" },
    "2": { "$value": "8px", "$description": "Default inline spacing" },
    "4": { "$value": "16px", "$description": "Default stack spacing" }
  }
}
```

When generating CSS, use the naming transform `dot → dash`:
`spacing.inline.sm` → `--spacing-inline-sm`

When generating Tailwind config, use the naming transform `dot → nested object`:
`color.action.primary.default` → `{ action: { primary: { DEFAULT: '...' } } }`

## References

For detailed patterns and scales, read these files:
- `references/token-scales.md` — Complete DTCG token scale definitions (colors, typography, spacing, radius, elevation, motion, z-index)
- `references/component-checklist.md` — Pre-release component validation checklist
- `references/accessibility-patterns.md` — WCAG keyboard, screen reader, and visual patterns by component type