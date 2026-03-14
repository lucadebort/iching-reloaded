# Visual Designer Pro — UX Research Deliverables

Detailed design guidelines for UX research visual outputs. Read this when producing journey maps, affinity diagrams, service blueprints, personas, or other research deliverables.

## Table of Contents
1. General Principles
2. Journey Maps
3. Affinity Diagrams
4. Service Blueprints
5. Persona Cards
6. Empathy Maps
7. Flow Diagrams & Decision Trees
8. Research Report Visuals

---

## 1. General Principles

All UX deliverables share these requirements:

**Scannability**: A stakeholder should get the core insight in 5 seconds. Lead with the headline finding, not the methodology.

**Information density**: Research deliverables are dense by nature. The goal is to pack information efficiently while maintaining visual breathing room. Use the spatial system from the main skill (Law 2) — just with a larger base unit (16–24px) for poster-sized outputs.

**Consistent notation**: Before you start, define what your visual vocabulary means:
- What do colors represent? (Sentiment? Source? Theme? Priority?)
- What do shapes represent? (Touchpoints? Actions? Systems?)
- What do line styles represent? (Primary flow? Alternative path? Emotional state?)
- Include a legend — small, bottom-right corner or integrated into the header.

**Source visibility**: Every insight traces back to evidence. Show it:
- Participant count: "n=12"
- Verbatim quotes in quotation marks with attribution: "P3"
- Data confidence: differentiate observed patterns from inferences

**Default style register**: Editorial/Research from the Style Adaptation Matrix. Muted palette, serif headings + sans body (or high-quality sans throughout), refined but authoritative. Avoid startup-playful for research deliverables — stakeholders need to trust the rigor.

---

## 2. Journey Maps

**Structure**: Horizontal timeline with clear phase divisions.

**Anatomy (top to bottom)**:
1. **Phase row**: Large labels, distinct background color per phase, clear dividers
2. **Actions lane**: What the user does at each step
3. **Thinking lane**: What the user is thinking (internal monologue, questions)
4. **Feeling lane**: Emotional arc as a line chart overlaying the journey
   - Use a continuous curve, not discrete points
   - Color-code: green zone (positive), neutral zone, red zone (negative)
   - Mark peaks and valleys with small annotations
5. **Touchpoints lane**: Channels and interfaces involved (icons + labels)
6. **Pain points**: Red/warm markers with brief descriptions
7. **Opportunities**: Green/cool markers with brief descriptions
8. **Quotes lane**: Verbatim participant quotes (smaller text, italic or tinted background)

**Visual treatment**:
- Phase backgrounds: very light tints of the same hue family (e.g., blue-50, blue-100)
- Emotional curve: 2–3px stroke, smooth bezier, with filled area beneath at low opacity
- Pain/opportunity markers: Small colored circles (8–12px) or icons
- Card-based layout for individual steps within each lane
- Minimum column width: 160px per step/touchpoint

**Anti-patterns**:
- Emotional arc as discrete emoji (childish, imprecise)
- Too many lanes (>7 becomes unreadable — collapse or use tabs)
- No clear phase transitions (everything blends together)

---

## 3. Affinity Diagrams

**Structure**: Clustered groups of individual data notes.

**Cluster headings**: Large, bold, clear background. These are the insights — make them scannable.

**Individual notes**: Card-like appearance:
- Consistent size (e.g., 200×120px or natural text flow within fixed width)
- Light background with subtle border or shadow
- Body text: 13–14px sans-serif
- Source tag in corner (P1, P2, etc.)

**Color coding**: By theme or by source, with a visible legend:
- By theme: Each cluster gets a distinct tint (max 6–8 themes before it gets confusing)
- By source: Each participant/session gets a color (useful for spotting individual dominance in clusters)

**Hierarchy**: Group → Sub-group → Note. Show nesting visually:
- Groups: larger card with header, contains sub-groups
- Sub-groups: medium label, contains notes
- Notes: individual cards

**Layout**: CSS Grid or masonry-like arrangement. Allow organic clustering but maintain alignment on the macro level. Gap between clusters > gap within clusters (spatial grouping from Law 2).

**Anti-patterns**:
- Uniform note styling with no cluster distinction
- Random placement without grid alignment
- Missing source attribution on notes
- Too many colors without legend

---

## 4. Service Blueprints

**Structure**: Horizontal flow with vertical swim lanes, divided by lines of interaction/visibility.

**Anatomy (top to bottom)**:
1. **Physical evidence**: What the customer sees/touches
2. **Customer actions**: Steps the user takes
3. --- **Line of interaction** --- (prominent horizontal divider)
4. **Frontstage actions**: Visible employee/system actions
5. --- **Line of visibility** --- (most prominent divider — dashed or colored)
6. **Backstage actions**: Invisible-to-customer processes
7. --- **Line of internal interaction** ---
8. **Support processes**: Systems, databases, third-party services

**Visual treatment**:
- Line of visibility: Dashed, colored (e.g., orange or red), with label "Line of Visibility"
- Swim lane labels: Rotated 90° on the left side, or as horizontal headers
- Steps: Rounded rectangle cards, consistent size
- Connections: Arrows between related steps across lanes
- Pain points: Red markers (same visual language as journey maps)
- Background: Alternate subtle tints per lane for readability

**Anti-patterns**:
- Line of visibility not immediately obvious
- Too detailed (every micro-interaction mapped — zoom out to meaningful steps)
- No flow arrows (steps feel disconnected)

---

## 5. Persona Cards

**Structure**: Single-page card format, information-dense but scannable.

**Anatomy**:
1. **Header**: Name, role/archetype label, avatar placeholder
2. **Demographics**: Key attributes in a compact row or grid (age, location, role, tech comfort)
3. **Quote**: One sentence that captures the persona's essence — large, italic, in accent color
4. **Goals**: Bulleted or icon-labeled, 3–5 items
5. **Frustrations / Pain points**: Same format, contrasting color
6. **Behaviors / Habits**: Short descriptions with optional frequency/intensity indicators
7. **Context of use**: When, where, and how they interact with the product

**Avatar**: Never use a real photo. Options:
- Abstract geometric avatar (circle with initials)
- Stylized illustration placeholder (consistent across personas)
- Silhouette or icon-based

**Visual treatment**:
- Card: White/light background, generous padding (40px+), subtle shadow
- Section headers: Small, uppercase, letter-spaced labels (like form labels)
- Goals/frustrations: Use small icons or colored dots as visual anchors
- Color: One accent color per persona that distinguishes them in a set
- Photo area: 80–120px circle or rounded square

**Anti-patterns**:
- Stock photos (breaks immersion, implies a real person)
- Wall of text without visual structure
- Too many sections (>7 makes the card overwhelming)
- Persona names that are demographic stereotypes

---

## 6. Empathy Maps

**Structure**: 2×2 grid (or quadrant) with the persona/user at center.

**Quadrants**:
1. **Says**: Direct quotes (in quotation marks)
2. **Thinks**: Internal thoughts, concerns, questions
3. **Does**: Observable behaviors, actions
4. **Feels**: Emotional states, attitudes

**Optional additions**: Pain/Gain row beneath the grid.

**Visual treatment**:
- Central circle/avatar: Small, understated, anchors the layout
- Quadrant backgrounds: Subtle distinct tints
- Content: Card-based notes within each quadrant (like affinity diagram notes)
- Labels: Large, clear quadrant headers
- Symmetry: All four quadrants equal size — this is one case where symmetry is correct

---

## 7. Flow Diagrams & Decision Trees

**Node types**: Use consistent shapes per type:
- **Start/End**: Rounded pill or circle
- **Process/Action**: Rounded rectangle
- **Decision**: Diamond (classic) or rectangle with a distinct border/color
- **Input/Output**: Parallelogram or tagged rectangle

**Connector rules**:
- Use right angles with rounded corners (not freeform curves)
- Arrow direction: left-to-right or top-to-bottom as primary flow
- Label connectors when the path has conditions ("Yes" / "No", "Success" / "Error")
- Consistent stroke width (1.5–2px)
- Use color to distinguish primary happy path from error/alternative paths

**Layout**: Align nodes to a grid. Maintain consistent horizontal/vertical spacing. Center-align text within nodes. Keep node sizes consistent per type.

**Anti-patterns**:
- Overlapping connectors
- Inconsistent node sizing
- Missing labels on decision branches
- Too many crossing lines (rethink layout direction)

---

## 8. Research Report Visuals

When visualizing research findings within a report context:

**Key finding callouts**: Large quote or stat, accent-colored, generous whitespace around it. The visual equivalent of "this is the thing that matters."

**Participant breakdown**: Simple horizontal bar or icon array (prefer over pie chart). "12 of 15 participants experienced this issue" visualized as 12 filled + 3 empty circles.

**Theme frequency**: Horizontal bar chart, sorted by frequency, direct-labeled. Skip the legend.

**Comparison tables**: Zebra-striped or alternating subtle backgrounds. Bold the key differentiators. Use icons for yes/no/partial support.

**Timeline / Milestone visuals**: Vertical timeline with alternating left/right content cards. Circle markers on the line. Dates prominent. Use for longitudinal research or diary studies.

**Color palette for research visuals**: Muted, professional. Avoid saturated primary colors. Good defaults:
- Positive/opportunity: `#15803d` (forest green) or `#059669` (emerald)
- Negative/pain: `#b91c1c` (deep red) or `#dc2626`
- Neutral/info: `#1e40af` (navy) or `#4f46e5` (indigo)
- Background: `#fafaf9` or `#f5f5f4` (warm white)
- Text: `#1c1917` (near-black warm) + `#78716c` (secondary)
