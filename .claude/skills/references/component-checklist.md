# Component Checklist

Pre-release validation checklist for design system components.

## API Design

- [ ] Props use semantic names (`variant` not `buttonType`)
- [ ] Boolean props only for true binary states
- [ ] Enum props for mutually exclusive options
- [ ] Default values set for optional props
- [ ] TypeScript types exported
- [ ] `className` prop available for escape hatch
- [ ] `ref` forwarding implemented
- [ ] Supports composition via slots/children

## Variants & States

- [ ] All variants documented with use cases
- [ ] Sizes follow scale: `sm`, `md`, `lg`
- [ ] Interactive states: default, hover, focus, active, disabled
- [ ] Loading state (if applicable)
- [ ] Selected/checked state (if applicable)
- [ ] Error state (if applicable)
- [ ] Empty state (if applicable)

## Visual Design

- [ ] Uses only design tokens (no hardcoded values)
- [ ] Follows spacing scale
- [ ] Typography uses semantic tokens
- [ ] Colors are themeable
- [ ] Focus ring visible and consistent
- [ ] Disabled state visually distinct
- [ ] Icons sized appropriately

## Responsive Behavior

- [ ] Works at all breakpoints
- [ ] Touch targets ≥44×44px on mobile
- [ ] Text doesn't overflow or truncate unexpectedly
- [ ] Tested at 320px width minimum

## Accessibility

### Keyboard

- [ ] Focusable with Tab
- [ ] Operable with Enter/Space
- [ ] Escape closes overlays
- [ ] Arrow keys for navigation (lists, tabs)
- [ ] Focus trapped in modals
- [ ] Focus restored after modal close

### Screen Reader

- [ ] Has accessible name (label, aria-label)
- [ ] Role announced correctly
- [ ] State changes announced (aria-live, aria-expanded)
- [ ] Error messages linked (aria-describedby)
- [ ] Loading state announced

### Visual

- [ ] Color contrast ≥4.5:1 (text) / ≥3:1 (UI)
- [ ] Not color-only information
- [ ] Visible focus indicator
- [ ] Works at 200% zoom
- [ ] Reduced motion respected

## Documentation

- [ ] Overview with single-sentence description
- [ ] Anatomy diagram
- [ ] Props table with types and defaults
- [ ] Variant showcase with all combinations
- [ ] Usage guidelines (do/don't)
- [ ] Accessibility section
- [ ] 3 code examples (common use cases)
- [ ] Migration notes (if updating)

## Code Quality

- [ ] No console warnings
- [ ] No ESLint errors
- [ ] Unit tests for variants and states
- [ ] Snapshot tests for visual regression
- [ ] Integration tests for interactions
- [ ] Storybook stories for all variants
- [ ] Bundle size acceptable

## Cross-browser

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] iOS Safari
- [ ] Android Chrome

## Theme Support

- [ ] Works in light mode
- [ ] Works in dark mode
- [ ] Tokens switch correctly
- [ ] No hardcoded colors

## Final Review

- [ ] API reviewed by team
- [ ] Design QA approved
- [ ] Accessibility audit passed
- [ ] Performance benchmarked
- [ ] Changelog entry written
- [ ] Version bump appropriate (major/minor/patch)
