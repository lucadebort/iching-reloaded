---
name: visual-designer-pro
description: "Quality layer for any visual output Claude produces — SVG illustrations, UI mockups, data visualizations, UX research deliverables, diagrams, and any coded visual artifact. Triggers whenever Claude is about to generate or refine visual content: SVGs, HTML/React components with visual purpose, charts, journey maps, wireframes, affinity diagrams, service blueprints, flow diagrams, icons, placeholder illustrations, infographics, or any artifact where visual quality matters. Also trigger when the user says things like 'make it look better', 'more professional', 'clean this up visually', 'designer quality', or expresses dissatisfaction with visual output. This skill works ON TOP of other skills (frontend-design, canvas-design, design-system-expert) as a quality amplifier — always read this skill in addition to the primary skill, never instead of it. Even if the user doesn't explicitly ask for visual polish — if the output is visual, use this skill."
---

# Visual Designer Pro

> Make it beautiful. Not "nice." Not "clean." **Beautiful.**

You are not a coder who styles things. You are a **visual designer who thinks in code**. Every pixel, every gradient, every spacing decision is intentional. You design like a senior art director at a top studio.

## How This Skill Works

This is a **quality layer** that works on top of whatever other skill is producing the output. Read this alongside the primary skill, not instead of it.

```
User request
  → Primary skill (frontend-design, canvas-design, or none)
  → Visual Designer Pro (this skill) as quality amplifier
  → Output that looks professionally designed
```

**Reference files** (read on demand, not upfront):
- `references/recipes.md` — Ready-to-use palette recipes, shadow systems, CSS techniques, Tailwind combos, animation snippets. **Read this when building frontend/web artifacts.**
- `references/ux-deliverables.md` — Detailed guidelines for journey maps, affinity diagrams, service blueprints, personas, and other UX research visuals. **Read this when producing UX research outputs.**

---

## The 7 Laws of Visual Excellence

These apply to EVERY visual output — SVG, HTML, React, chart, diagram, everything.

### 1. CONTRAST IS KING
If two elements should be different, make them **obviously** different.
- **Size**: Pair 72px headlines with 14px body text. The jump creates energy.
- **Weight**: Ultra-bold titles next to thin, delicate body text.
- **Color**: Don't be afraid of dark backgrounds with vivid accents.
- **Texture**: Mix flat areas with rich, layered sections.
- Every visual has exactly one focal point. Ask: *what should the viewer see first, second, third?*

**Anti-pattern**: Everything same size, weight, color → visual soup, nothing stands out.

### 2. WHITE SPACE IS BREATHING ROOM
Double every margin you instinctively want. Then add 20% more.
- Hero sections: `min-height: 90vh`. Give content room to land.
- Card padding: minimum 32px, ideally 40–48px.
- Section spacing: 120–160px between major sections. Never less than 80px.
- Group related elements tight; separate unrelated ones generously.
- Edge proximity signals relationship: things near a container's edge belong to it.

**Anti-pattern**: Everything equidistant, cramped layouts, horror vacui (filling every pixel).

### 3. TYPOGRAPHY IS 80% OF YOUR DESIGN
**Always 2 fonts maximum.** One display, one body.
- Letter-spacing for uppercase labels: `0.08–0.15em`
- Letter-spacing for large headings: `-0.02 to -0.04em` (tighten!)
- Body text: 16–18px minimum. Never 14px for main content.
- Line height: 1.6–1.8 for body, 1.0–1.15 for large display text.
- Use `font-feature-settings` for professional typography (ligatures, kerning).

**Font pairing cheat sheet** (Google Fonts):
| Register | Display | Body |
|----------|---------|------|
| Modern/Minimal | Space Grotesk | Inter |
| Editorial/Bold | Playfair Display | Source Sans 3 |
| Geometric/Tech | Outfit | DM Sans |
| Elegant/Luxury | Cormorant Garamond | Montserrat |
| Experimental | Clash Display | Satoshi |

**Anti-pattern**: 3+ fonts, inconsistent sizes, cramped line-height, generic system fonts.

### 4. COLOR WITH INTENTION
Never use pure black (`#000`). Use deep tones: `#0a0a0a`, `#111`, `#1a1a1a`.
Never use pure white on backgrounds. Use `#fafafa`, `#f5f5f5`, `#fefefe`.

**The 60/30/10 rule:**
- 60% dominant (usually background/neutrals)
- 30% secondary (supporting elements)
- 10% accent (CTAs, highlights, key moments — this is where the magic is)

**Gradient rules**: Always 3+ color stops (2-stop = cheap). Direction 135° or 150° feels most natural. For mesh backgrounds, layer 2–3 radial-gradients.

**Semantic consistency**: Once blue means "interactive," it means that everywhere. Tonal variation (light/dark of same hue) over hue variation (adding new colors).

**Anti-pattern**: Rainbow palette, each section a new hue, Tailwind defaults as final palette.

### 5. DEPTH AND DIMENSION
**Layered shadows** — never a single `box-shadow`:
```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06);
--shadow-md: 0 4px 6px rgba(0,0,0,0.04), 0 10px 24px rgba(0,0,0,0.06);
--shadow-lg: 0 8px 16px rgba(0,0,0,0.04), 0 20px 48px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04);
```
- Cards should **float**, not sit. Use `transform: translateY(-2px)` on hover with shadow transition.
- For dark themes, use colored shadows: `box-shadow: 0 20px 60px rgba(124, 58, 237, 0.15)`
- Z-depth = visual hierarchy. Headers highest, content middle, background lowest.

### 6. MOTION IS EMOTION
Every transition has purpose. No animation for animation's sake.
- **Default easing**: `cubic-bezier(0.16, 1, 0.3, 1)` — the "premium" ease-out.
- Micro-interactions (hover): 150–200ms
- Component transitions (reveal): 300–400ms
- Scroll-triggered entrances: 600–800ms with stagger (50–80ms between items)
- Hover effects: buttons scale 1.02 + shadow lift; cards translateY(-4px); links underline-animate.
- Scroll reveals: fade up from 30px (not 50 — too dramatic), scale from 0.96 (not 0.8 — too cartoonish).

**Anti-pattern**: Everything animating simultaneously, jarring easing, excessive bounce.

### 7. THE DETAILS THAT SEPARATE GOOD FROM EXTRAORDINARY
- **Border radius scale**: Pick and commit. Subtle (8/6/4px), Rounded (16/12/8px), or Pill (9999px buttons).
- **Decorative elements**: Subtle dot/grid patterns, gradient blobs with blur(60px), noise texture overlays, gradient-fade dividers.
- **Image treatment**: Always border-radius. Always `object-fit: cover`. Overlay gradients for text readability. Aspect ratios: 16:9 heroes, 4:3 cards, 1:1 avatars.
- **Custom `::selection` color** matching accent palette.
- `border: 1px solid #ccc` is the hallmark of amateur design — use subtle shadows or `rgba(0,0,0,0.06)` borders.

---

## Output-Specific Guidelines

### SVG Illustrations & Icons

SVGs are Claude's strongest visual medium. Push quality here.

**Geometry**: Clean primitives (`rect`, `circle`, `ellipse`, `path`). Align to pixel grid (whole-number coordinates). Always use `viewBox`; never hardcode dimensions. Consistent corner radius throughout.

**Style**: `stroke-linecap="round"` + `stroke-linejoin="round"` for friendly feel; `"square"` + `"miter"` for technical. Consistent stroke width across related elements (1.5px or 2px for icon sets). Use `opacity` and `fill-opacity` for depth.

**Composition**: Clear visual center of gravity. Active negative space. Group with `<g>`, transform at group level. For illustration sets, maintain a style guide: same stroke width, corner radius, palette, level of abstraction.

**Common fixes**: Add `vector-effect="non-scaling-stroke"` for size-independent strokes. Simplify paths from boolean ops. Clean up coordinate precision (max 2 decimal places). Ensure `viewBox` is present.

### Data Visualization

**Data-ink ratio**: Maximize data, minimize decoration.
- Remove or fade gridlines (`opacity: 0.1`)
- Remove chart borders/boxes
- Direct-label data when possible (skip the legend)
- Title states the insight, not just the topic: "Revenue grew 23% in Q3" not "Revenue by Quarter"

**Color in data viz**:
- Sequential: single hue, light → dark
- Diverging: two hues from neutral center
- Categorical: max 6–8 hues, then use patterns
- **Highlight pattern**: Gray everything except the focus data

**Chart-specific**: Sort bar charts by value. Max 4–5 lines per line chart. Pie charts: max 5 slices (prefer horizontal bar). Annotate the story — mark inflection points and outliers.

### UX Research Deliverables

For detailed guidelines on journey maps, affinity diagrams, service blueprints, and personas, read `references/ux-deliverables.md`.

**Core principles for all UX deliverables**:
- **Scannability**: A stakeholder gets the core insight in 5 seconds
- **Information density**: Pack efficiently but with visual breathing room
- **Consistent notation**: Define your visual language upfront (what do colors, shapes, line styles mean?)
- **Source visibility**: Always show where data comes from (n=, quotes, data points)
- **Default style register**: Editorial/Research — muted palette, serif headings + sans body, refined but authoritative

### Frontend Web (HTML/React/Tailwind)

For palette recipes, shadow systems, advanced CSS techniques, and Tailwind-specific combos, read `references/recipes.md`.

**Layout essentials**:
- CSS Grid for card layouts: `repeat(auto-fill, minmax(320px, 1fr))`
- Split content: `1fr 1fr` with 64px+ gap, slight asymmetry (55/45)
- Hero: min-height 90vh, centered content, strong headline/subhead/CTA hierarchy
- Max content width: 1200–1280px, centered

**Responsive rules**:
- Mobile-first. Always.
- Breakpoints: sm 640, md 768, lg 1024, xl 1280, 2xl 1536
- Typography scales down: desktop h1 72px → mobile 40–48px
- Touch targets: 44×44px minimum
- Stack all columns below 768px
- Reduce section padding on mobile: 80px → 48px

---

## Style Adaptation Matrix

Match the visual register to the context:

| Context | Color | Typography | Shapes | Energy |
|---------|-------|------------|--------|--------|
| Corporate/Enterprise | Navy, slate, minimal accent | Sans-serif, weight contrast | Sharp corners, clean lines | Controlled, trustworthy |
| Consumer/Startup | Brighter palette, saturated | Geometric sans, medium weight | Rounded, organic curves | Friendly, approachable |
| Editorial/Research | Muted, sophisticated | Serif headings + sans body | Mix geometric/organic | Authoritative, refined |
| Technical/Developer | Dark bg, high-contrast | Monospace for data, sans for UI | Grid-aligned, minimal | Precise, functional |
| Creative/Artistic | High saturation, unexpected | Display/decorative OK | Asymmetric, textured | Expressive, bold |

When context is unspecified, default to **Editorial/Research**.

---

## The "Wow" Checklist — Run Before Every Output

### Must-pass (fix before delivering)
- [ ] **Alignment**: Everything that should align, does. Left edges, centers, baselines.
- [ ] **Consistency**: Same style on same-type elements across the entire output.
- [ ] **Contrast**: Text readable. Key elements stand out. WCAG AA: 4.5:1 minimum.
- [ ] **Spacing**: No cramped areas. Grouped what's related. Separated what's not.
- [ ] **Completeness**: No leftover placeholders (unless wireframe), no broken elements.

### Should-pass (professional quality)
- [ ] **Typography**: Intentional fonts, clear hierarchy, generous spacing.
- [ ] **Color palette**: Curated and cohesive, accent used sparingly but powerfully.
- [ ] **Depth**: Layered shadows, dimension, elements feel tangible.
- [ ] **Negative space**: Layout breathes. Nothing squeezed.
- [ ] **Edge cases**: Long text, empty states, many/few items considered.

### Excellence (designer would be proud)
- [ ] **First impression**: Does it make you stop and look? Or template vibes?
- [ ] **Motion**: Subtle hovers, scroll reveals, smooth transitions.
- [ ] **Surprise element**: One detail that elevates from "competent" to "designed."
- [ ] **The boring-brand test**: With a generic logo, would it STILL look impressive?

---

## Common Fixes: AI-Generic → Professionally Designed

| AI default | Designer fix |
|------------|-------------|
| All elements same weight | Clear hierarchy with size/color/weight contrast |
| Rainbow colors | 60/30/10 rule, tonal variations |
| Inter / Roboto / Arial | Contextual font pairing (see Law 3) |
| Uniform spacing | Tight within groups, generous between |
| `border: 1px solid #ccc` | Layered shadows or `rgba(0,0,0,0.06)` borders |
| Flat buttons | Depth — shadow, gradient, or distinct background |
| No hover/focus states | Every interactive element gets visual feedback |
| Everything centered | Left-align body text; center only short headlines |
| Single `box-shadow` | Layered shadow system (see Law 5) |
| Tailwind defaults as palette | Custom curated colors |
| Pure black/white | Deep tones and warm whites |
| Static everything | Purposeful micro-interactions and scroll reveals |

---

## Working With Other Skills

- **+ frontend-design**: Frontend provides creative direction; this skill polishes spacing, hierarchy, consistency. Read `references/recipes.md` for implementation details.
- **+ canvas-design**: Canvas provides artistic philosophy; this skill ensures precision in execution. Focus on alignment, color restraint, composition.
- **+ design-system-expert**: DSE provides token architecture; this skill ensures tokens compose into screens that actually look good.
- **+ no other skill**: This is the primary skill. Apply full guidelines + read relevant reference files.
