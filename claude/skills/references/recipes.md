# Visual Designer Pro — Recipes & Techniques

Ready-to-use recipes for frontend web artifacts. Copy, adapt, ship.

## Table of Contents
1. Palette Recipes
2. Design System Tokens (Baseline)
3. Shadow System
4. Glassmorphism
5. Animation Snippets
6. Tailwind Premium Combos
7. Layout Patterns
8. Advanced Techniques (Gradients, Noise, Orbs, Text Effects)

---

## 1. Palette Recipes

### Dark Luxe
```css
--bg-primary: #0a0a0a; --bg-secondary: #141414; --bg-tertiary: #1e1e1e;
--text-primary: #f5f5f5; --text-secondary: #a3a3a3;
--accent: #c084fc; --accent-hover: #d8b4fe;
--border: rgba(255,255,255,0.06);
```

### Warm Editorial
```css
--bg-primary: #faf8f5; --bg-secondary: #f0ece4; --bg-tertiary: #e8e2d8;
--text-primary: #1a1612; --text-secondary: #6b5e4f;
--accent: #c2410c; --accent-hover: #ea580c;
--border: rgba(0,0,0,0.06);
```

### Electric Minimal
```css
--bg-primary: #fafafa; --bg-secondary: #f5f5f5; --bg-tertiary: #e5e5e5;
--text-primary: #0a0a0a; --text-secondary: #525252;
--accent: #2563eb; --accent-hover: #3b82f6;
--border: rgba(0,0,0,0.05);
```

### Neon Dark
```css
--bg-primary: #09090b; --bg-secondary: #18181b; --bg-tertiary: #27272a;
--text-primary: #fafafa; --text-secondary: #71717a;
--accent: #22d3ee; --accent-hover: #67e8f9;
--border: rgba(255,255,255,0.08);
```

### Organic / Natural
```css
--bg-primary: #fefdfb; --bg-secondary: #f7f3ed; --bg-tertiary: #ede8df;
--text-primary: #1c1917; --text-secondary: #78716c;
--accent: #15803d; --accent-hover: #16a34a;
--border: rgba(0,0,0,0.05);
```

### Monochrome Pro
```css
--bg-primary: #ffffff; --bg-secondary: #f8f8f8; --bg-tertiary: #f0f0f0;
--text-primary: #111111; --text-secondary: #666666;
--accent: #111111; --accent-hover: #333333;
--border: rgba(0,0,0,0.08);
```

---

## 2. Design System Tokens (Baseline)

Drop this into any artifact as a starting point:

```css
:root {
  /* Spacing (8px base) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px; --space-20: 80px; --space-24: 96px;
  --space-32: 128px; --space-40: 160px;

  /* Typography scale */
  --text-xs: 0.75rem; --text-sm: 0.875rem; --text-base: 1rem;
  --text-lg: 1.125rem; --text-xl: 1.25rem; --text-2xl: 1.5rem;
  --text-3xl: 1.875rem; --text-4xl: 2.25rem; --text-5xl: 3rem;
  --text-6xl: 3.75rem; --text-7xl: 4.5rem; --text-8xl: 6rem;

  /* Radius */
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px;
  --radius-xl: 16px; --radius-2xl: 24px; --radius-full: 9999px;

  /* Motion */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);
  --ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);
  --duration-fast: 150ms; --duration-base: 250ms;
  --duration-slow: 400ms; --duration-slower: 600ms;
}
```

---

## 3. Shadow System

```css
/* The "wow" shadow system — always layered */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06);
--shadow-md: 0 4px 6px rgba(0,0,0,0.04), 0 10px 24px rgba(0,0,0,0.06);
--shadow-lg: 0 8px 16px rgba(0,0,0,0.04), 0 20px 48px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04);
--shadow-xl: 0 12px 24px rgba(0,0,0,0.06), 0 32px 64px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);

/* Colored elevation for dark themes */
--shadow-glow: 0 0 40px rgba(99, 102, 241, 0.15), 0 0 80px rgba(99, 102, 241, 0.05);
```

---

## 4. Glassmorphism (Done Right)

```css
/* Dark context */
.glass-dark {
  backdrop-filter: blur(16px) saturate(180%);
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
}

/* Light context */
.glass-light {
  backdrop-filter: blur(16px) saturate(180%);
  background: rgba(255,255,255,0.72);
  border: 1px solid rgba(255,255,255,0.5);
}
```

---

## 5. Animation Snippets

### Scroll-Triggered Entrance (Vanilla JS)
```javascript
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), index * 80);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
```
```css
.reveal {
  opacity: 0; transform: translateY(30px);
  transition: opacity 0.6s var(--ease-out-expo), transform 0.6s var(--ease-out-expo);
}
.reveal.visible { opacity: 1; transform: translateY(0); }
```

### CSS-Only Animated Gradient Background
```css
.gradient-bg {
  background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
  background-size: 400% 400%;
  animation: gradient-shift 15s ease infinite;
}
@keyframes gradient-shift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

### Floating Orbs (Premium Background)
```css
.orb {
  position: absolute; border-radius: 50%;
  filter: blur(60px); opacity: 0.4;
  animation: float 20s ease-in-out infinite;
}
.orb-1 { width: 400px; height: 400px; background: #7c3aed; top: -10%; left: -5%; }
.orb-2 { width: 300px; height: 300px; background: #06b6d4; bottom: -10%; right: -5%; animation-delay: -5s; }
@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -30px) scale(1.05); }
  66% { transform: translate(-20px, 20px) scale(0.95); }
}
```

### Text Gradient Effect
```css
.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

---

## 6. Tailwind Premium Combos

When building React/JSX artifacts with Tailwind, only pre-defined utility classes are available. For custom animations/gradients, embed a `<style>` block.

```jsx
{/* Hero headline */}
<h1 className="text-6xl font-bold tracking-tight text-gray-900 leading-none">

{/* Glowing button */}
<button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-medium
  shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30
  hover:-translate-y-0.5 transition-all duration-300">

{/* Glass card */}
<div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/10
  shadow-xl p-8">

{/* Subtle gradient section */}
<section className="bg-gradient-to-b from-gray-50 to-white py-24">

{/* Feature icon container */}
<div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center
  text-indigo-600">
```

---

## 7. Layout Patterns

### Hero Section
- `min-height: 90vh`, flex/grid center
- Headline: text-6xl to text-8xl, weight 700–900, tight tracking
- Subheadline: text-xl to text-2xl, weight 300–400, muted color, max-width 600px
- CTA: padding 16px 32px+, strong radius, clear primary/secondary hierarchy
- Background: bold color, gradient, pattern, or image with overlay

### Card Grid
- `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`
- Gap: 24–32px
- Cards: 32–40px padding, layered shadow, hover lift

### Split Content
- `grid-template-columns: 1fr 1fr` with gap 64px+
- Vertical-center text to visual
- Asymmetry: 55/45 or 60/40

### Feature Grid
- 3 columns
- Icon (40–48px, colored bg circle) + headline + description
- 48px+ spacing between items

---

## 8. Advanced Techniques

### Noise Texture Overlay
```css
.noise::before {
  content: ''; position: absolute; inset: 0; opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  pointer-events: none; z-index: 1;
}
```

### Dot Pattern Background
```css
background-image: radial-gradient(circle, rgba(0,0,0,0.05) 1px, transparent 1px);
background-size: 24px 24px;
```

### Gradient Divider
```css
background: linear-gradient(90deg, transparent, rgba(0,0,0,0.1), transparent);
height: 1px;
```

### Premium Gradient
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
```
