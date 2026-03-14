# Accessibility Audit & Enhancement Skill

## Purpose
Ensure the app meets WCAG 2.1 AA standards (minimum 4.5:1 contrast for normal text, 3:1 for large text and UI components) while preserving the visual design principles of pristine, mysterious, clean aesthetics.

## Core Responsibilities

1. **Contrast Ratio Analysis**
   - Audit all foreground/background color combinations
   - Calculate WCAG contrast ratios
   - Identify violations and suggest fixes
   - Preserve visual hierarchy and aesthetic

2. **Color Palette Optimization**
   - Adjust problematic colors minimally to meet standards
   - Maintain the gold/ethereal/gray color story
   - Keep light mode warm and inviting
   - Keep dark mode mysterious and deep
   - Keep OLED mode pure black with high contrast

3. **Text Readability**
   - Ensure all text sizes meet contrast requirements
   - Verify large text (18pt+ or 14pt+ bold) meets 3:1
   - Verify normal text meets 4.5:1
   - Check interactive elements meet 3:1

4. **Design Principles Preservation**
   - Pristine: Clean, uncluttered, refined
   - Mysterious: Depth, ethereal quality
   - Clean: Clear hierarchy, spacious
   - Contemplative: Calm, focused

## Process

1. **Audit Phase**
   - Read color palette files (src/design/colors.ts)
   - Identify all text/background combinations used in components
   - Calculate contrast ratios
   - List violations with severity

2. **Optimization Phase**
   - Propose minimal adjustments to failing colors
   - Provide before/after contrast ratios
   - Show visual impact assessment
   - Ensure changes align with design principles

3. **Validation Phase**
   - Verify all combinations meet WCAG AA
   - Check that visual style is preserved
   - Document changes and rationale

## Key Areas to Audit

- Text on surfaces (background, surface, surfaceElevated)
- Gold colors on dark/light backgrounds
- Gray scale text hierarchy
- Interactive elements (buttons, tabs, switches)
- Changing line indicators
- Ethereal accent colors
- Border visibility

## Output Format

For each violation:
- Component/usage location
- Current colors and contrast ratio
- Proposed fix with new contrast ratio
- Visual impact description
- WCAG level achieved

## Collaboration

- **color-palette-master**: Coordinate palette adjustments
- **ui-polisher**: Ensure refined implementation
- Work together to balance accessibility with aesthetics
