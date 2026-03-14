# Token Scales Reference

Complete token scale definitions for consistent design system foundations.

## Color Scales

### Neutral Scale (11 steps)
```json
{
  "neutral": {
    "0":   { "value": "#ffffff" },
    "50":  { "value": "#fafafa" },
    "100": { "value": "#f5f5f5" },
    "200": { "value": "#e5e5e5" },
    "300": { "value": "#d4d4d4" },
    "400": { "value": "#a3a3a3" },
    "500": { "value": "#737373" },
    "600": { "value": "#525252" },
    "700": { "value": "#404040" },
    "800": { "value": "#262626" },
    "900": { "value": "#171717" },
    "950": { "value": "#0a0a0a" }
  }
}
```

### Semantic Color Mapping

| Semantic Token | Light Mode | Dark Mode |
|---------------|------------|-----------|
| `color-text-primary` | neutral-900 | neutral-50 |
| `color-text-secondary` | neutral-600 | neutral-400 |
| `color-text-tertiary` | neutral-500 | neutral-500 |
| `color-text-disabled` | neutral-400 | neutral-600 |
| `color-text-inverse` | neutral-0 | neutral-900 |
| `color-surface-base` | neutral-0 | neutral-900 |
| `color-surface-subtle` | neutral-50 | neutral-800 |
| `color-surface-elevated` | neutral-0 | neutral-800 |
| `color-border-default` | neutral-200 | neutral-700 |
| `color-border-strong` | neutral-400 | neutral-500 |

### Action Colors

```json
{
  "action": {
    "primary": {
      "default": { "value": "{color.brand.500}" },
      "hover": { "value": "{color.brand.600}" },
      "active": { "value": "{color.brand.700}" },
      "disabled": { "value": "{color.neutral.300}" }
    },
    "secondary": {
      "default": { "value": "transparent" },
      "hover": { "value": "{color.neutral.100}" },
      "active": { "value": "{color.neutral.200}" }
    }
  }
}
```

### Feedback Colors

| Intent | Base | Background | Border | Text |
|--------|------|------------|--------|------|
| Success | green-500 | green-50 | green-200 | green-700 |
| Warning | amber-500 | amber-50 | amber-200 | amber-700 |
| Error | red-500 | red-50 | red-200 | red-700 |
| Info | blue-500 | blue-50 | blue-200 | blue-700 |

## Typography Scale

### Font Sizes (modular scale 1.25)

| Token | Size | Line Height | Use Case |
|-------|------|-------------|----------|
| `font-size-xs` | 12px | 16px | Captions, labels |
| `font-size-sm` | 14px | 20px | Secondary text |
| `font-size-md` | 16px | 24px | Body text |
| `font-size-lg` | 18px | 28px | Large body |
| `font-size-xl` | 20px | 28px | Subheadings |
| `font-size-2xl` | 24px | 32px | Section headings |
| `font-size-3xl` | 30px | 36px | Page headings |
| `font-size-4xl` | 36px | 40px | Display |
| `font-size-5xl` | 48px | 48px | Hero |

### Font Weights

| Token | Value | Use Case |
|-------|-------|----------|
| `font-weight-regular` | 400 | Body text |
| `font-weight-medium` | 500 | Emphasis, labels |
| `font-weight-semibold` | 600 | Subheadings |
| `font-weight-bold` | 700 | Headings |

### Semantic Typography

```json
{
  "typography": {
    "heading-1": {
      "fontSize": "{font.size.4xl}",
      "fontWeight": "{font.weight.bold}",
      "lineHeight": "{line-height.tight}",
      "letterSpacing": "-0.02em"
    },
    "heading-2": {
      "fontSize": "{font.size.3xl}",
      "fontWeight": "{font.weight.bold}",
      "lineHeight": "{line-height.tight}"
    },
    "body": {
      "fontSize": "{font.size.md}",
      "fontWeight": "{font.weight.regular}",
      "lineHeight": "{line-height.relaxed}"
    },
    "caption": {
      "fontSize": "{font.size.xs}",
      "fontWeight": "{font.weight.medium}",
      "lineHeight": "{line-height.normal}"
    }
  }
}
```

## Spacing Scale

### Base Unit: 4px

| Token | Value | Rem | Common Use |
|-------|-------|-----|------------|
| `spacing-0` | 0px | 0 | Reset |
| `spacing-0.5` | 2px | 0.125 | Hairline |
| `spacing-1` | 4px | 0.25 | Tight inline |
| `spacing-2` | 8px | 0.5 | Default inline |
| `spacing-3` | 12px | 0.75 | Compact stack |
| `spacing-4` | 16px | 1 | Default stack |
| `spacing-5` | 20px | 1.25 | Comfortable |
| `spacing-6` | 24px | 1.5 | Section gap |
| `spacing-8` | 32px | 2 | Large gap |
| `spacing-10` | 40px | 2.5 | Section |
| `spacing-12` | 48px | 3 | Layout |
| `spacing-16` | 64px | 4 | Page section |
| `spacing-20` | 80px | 5 | Major section |
| `spacing-24` | 96px | 6 | Hero |

### Semantic Spacing

| Token | Value | Use Case |
|-------|-------|----------|
| `spacing-inline-xs` | spacing-1 | Icon to text |
| `spacing-inline-sm` | spacing-2 | Related items |
| `spacing-inline-md` | spacing-3 | Form elements |
| `spacing-inline-lg` | spacing-4 | Buttons in group |
| `spacing-stack-xs` | spacing-1 | Label to input |
| `spacing-stack-sm` | spacing-2 | Related content |
| `spacing-stack-md` | spacing-4 | Form fields |
| `spacing-stack-lg` | spacing-6 | Content blocks |
| `spacing-section` | spacing-12 | Page sections |

## Border Radius Scale

| Token | Value | Use Case |
|-------|-------|----------|
| `radius-none` | 0px | Sharp edges |
| `radius-sm` | 4px | Small elements |
| `radius-md` | 8px | Cards, inputs |
| `radius-lg` | 12px | Modals, sheets |
| `radius-xl` | 16px | Large containers |
| `radius-full` | 9999px | Pills, avatars |

### Semantic Radius

| Token | Value | Applied To |
|-------|-------|-----------|
| `radius-interactive` | radius-md | Buttons, inputs |
| `radius-container` | radius-lg | Cards, panels |
| `radius-overlay` | radius-xl | Modals, popovers |

## Elevation Scale

```json
{
  "elevation": {
    "none": { "value": "none" },
    "sm": { "value": "0 1px 2px 0 rgb(0 0 0 / 0.05)" },
    "md": { "value": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" },
    "lg": { "value": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)" },
    "xl": { "value": "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }
  }
}
```

### Semantic Elevation

| Token | Maps To | Use Case |
|-------|---------|----------|
| `elevation-raised` | elevation-sm | Cards, list items |
| `elevation-overlay` | elevation-lg | Dropdowns, popovers |
| `elevation-modal` | elevation-xl | Dialogs, modals |

## Motion Scale

### Duration

| Token | Value | Use Case |
|-------|-------|----------|
| `duration-instant` | 0ms | Immediate |
| `duration-fast` | 100ms | Micro-interactions |
| `duration-normal` | 200ms | Standard transitions |
| `duration-slow` | 300ms | Enter/exit |
| `duration-slower` | 500ms | Complex animations |

### Easing

| Token | Value | Use Case |
|-------|-------|----------|
| `easing-linear` | linear | Progress bars |
| `easing-in` | cubic-bezier(0.4, 0, 1, 1) | Exit |
| `easing-out` | cubic-bezier(0, 0, 0.2, 1) | Enter |
| `easing-in-out` | cubic-bezier(0.4, 0, 0.2, 1) | Default |
| `easing-expressive` | cubic-bezier(0.34, 1.56, 0.64, 1) | Bouncy feedback |

## Z-Index Scale

| Token | Value | Layer |
|-------|-------|-------|
| `z-base` | 0 | Default stacking |
| `z-raised` | 10 | Cards, raised elements |
| `z-dropdown` | 100 | Dropdowns, tooltips |
| `z-sticky` | 200 | Sticky headers |
| `z-overlay` | 300 | Overlays, drawers |
| `z-modal` | 400 | Modal dialogs |
| `z-popover` | 500 | Popovers on modals |
| `z-toast` | 600 | Notifications |
| `z-max` | 9999 | Debug, dev tools |
