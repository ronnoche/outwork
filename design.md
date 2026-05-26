# Outwork — Design System

> North-star UI/UX principles. Every screen and component should conform to this.
> When in doubt, follow Material 3 (Google's "Material You"). Do not introduce
> ad-hoc colors, radii, or font sizes — use the tokens below.

## Design philosophy

Outwork should feel like a **Google-designed, Material 3 app**: calm, structured,
and confident. Minimal does not mean "dark + one neon accent." It means a
**principled tonal system**, a **clear type scale**, and **hierarchy through
elevation and weight**, not through borders and uppercase micro-labels.

Three rules that prevent the "generic vibe-coded" look:

1. **Separate surfaces with tone, not 1px borders.** Higher elevation = lighter
   surface. Reserve borders for outlined inputs and dividers only.
2. **One accent, one job at a time.** The primary color marks *the* primary
   action on a screen. It is not also the eyebrow label, every link, and a trend
   indicator. Use neutral text for secondary elements.
3. **Hierarchy is structural.** Size, weight, and spacing come from the scales
   below — never eyeball a `text-2xl` here and a `text-xl` there.

---

## Color — Material 3 tonal system (dark)

Defined as CSS variables in `globals.css`, exposed to Tailwind via `@theme inline`.
Surfaces get *lighter* as elevation increases (M3 dark convention).

```css
:root {
  /* Neutral surfaces — elevation by tone, NOT by border */
  --surface-0:  #0e0f11;  /* app background            (lowest) */
  --surface-1:  #16181b;  /* cards, sheets                       */
  --surface-2:  #1d2024;  /* raised card / nav / hover           */
  --surface-3:  #25282d;  /* menus, dialogs            (highest) */

  /* Content (on-surface) — all pass AA on surface-0/1 */
  --on-surface:        #e6e8ea;  /* primary text  (~14:1) */
  --on-surface-strong: #f5f6f7;  /* headlines             */
  --on-surface-muted:  #a9adb3;  /* secondary text (~6:1) — replaces zinc-500 */
  --on-surface-faint:  #7d8389;  /* hints/disabled, large text only (~4.6:1) */

  /* Primary role (the brand green, used sparingly) */
  --primary:           #4ade80;  /* actions, FAB, active nav */
  --on-primary:        #06140b;  /* text/icon ON primary     */
  --primary-container: #143523;  /* tonal button / selected bg */
  --on-primary-container: #9af0bd;

  /* Functional */
  --error:   #ff6b6b;
  --warning: #fbbf24;
  --success: #4ade80;

  --outline:         #34373c;  /* input borders, dividers ONLY */
  --outline-variant: #26282c;
}
```

**Contrast rules (WCAG 2.1 AA):**
- Body/label text → `--on-surface-muted` or stronger. **Never `--on-surface-faint` below 18px.**
- Never put `--primary` text smaller than 14px on `--surface-0`.

---

## Typography — Material 3 type scale

Use a Google-feel grotesque. Keep **Geist** or switch to **Roboto Flex** / **Inter**;
all read as "Google-neutral." Avoid decorative fonts.

| Token | Size / line-height | Weight | Use |
|-------|--------------------|--------|-----|
| `display`   | 32 / 40 | 600 | One-off hero number (rare) |
| `headline`  | 24 / 32 | 600 | Screen title (`<h1>`) |
| `title-lg`  | 20 / 28 | 600 | Hero stat value |
| `title`     | 16 / 24 | 600 | Card/section headers (`<h2>`) |
| `body`      | 14 / 20 | 400 | Default text |
| `label`     | 13 / 16 | 500 | Buttons, nav, metadata |
| `caption`   | 12 / 16 | 400 | Helper/footnotes |

**Do NOT** use `uppercase` + `tracking-wide` for stat labels. Use sentence case
at `label` weight 500 in `--on-surface-muted`. Uppercase is reserved for nothing
in this app.

---

## Shape scale (corner radius)

One radius for everything = no shape hierarchy. Use the M3 shape scale:

| Token | Radius | Use |
|-------|--------|-----|
| `xs`   | 8px  | inputs, chips, small buttons |
| `sm`   | 12px | buttons |
| `md`   | 16px | cards |
| `lg`   | 28px | bottom sheets, dialogs, FAB |
| `full` | 999px| pills, avatar, icon buttons |

---

## Spacing & layout

- **4px base grid.** Use 4 / 8 / 12 / 16 / 24 / 32 only.
- Mobile content column: `max-w-lg`, `px-4`. Keep it.
- Card padding: `16px` (`md`) default, `24px` for hero/empty states.
- Section gap: `24px`. Intra-card gap: `12px`.

---

## Elevation (dark mode)

Express elevation with **surface tone**, plus an optional soft shadow only on
floating elements (FAB, dialogs, menus). Flat cards get **no shadow and no border**.

| Level | Surface | Shadow |
|-------|---------|--------|
| Flat card | `--surface-1` | none |
| Raised / hover | `--surface-2` | none |
| FAB / menu / dialog | `--surface-3` | `0 4px 12px rgba(0,0,0,.4)` |

---

## State layers (the Material signature)

Interactive elements show state via a translucent overlay of the content color,
not a hard background swap:

- **Hover** → +8% overlay
- **Focus** → +12% overlay + 2px `--primary` focus ring (`focus-visible` only)
- **Pressed** → +12% overlay

Implement as `hover:bg-white/8 active:bg-white/12` on neutral elements, or
`hover:bg-primary/8` on tonal ones. Always include a visible `focus-visible` ring.

---

## Components

### Button
- **Filled** (primary action): `--primary` bg, `--on-primary` text, radius `sm`.
- **Tonal** (secondary): `--primary-container` bg, `--on-primary-container` text.
- **Text/ghost** (tertiary): transparent, `--primary` or `--on-surface` label.
- Min height **40px** (touch min **48px** for standalone tap targets).
- Transition opacity overlays, not raw color.

### FAB (use this for the screen's primary action)
- The dashboard's "Log Weight" should become a **FAB** (radius `lg`, `--primary`,
  56×56, bottom-right above the nav) instead of two equal side-by-side buttons.
- Only **one** primary action per screen.

### Card
- `--surface-1`, radius `md`, padding 16, **no border**.
- Tappable cards: raise to `--surface-2` on hover + state layer. No border swap.

### StatCard
- Label: `label` weight 500, `--on-surface-muted`, sentence case (not uppercase).
- Value: `title-lg`, `--on-surface-strong`.
- On the dashboard, make **one** hero stat (Current Weight) larger/full-width to
  create a focal point; the rest are a 2-col grid.

### Input
- `--surface-1` bg, `--outline` border, radius `xs`.
- Focus: `--primary` border + 2px ring. Label `label` in `--on-surface-muted`.

### Bottom navigation
- Bar: `--surface-2`, no top border (use tone difference).
- Items: **min 48px tall** tap target (fix current `py-1.5`).
- Active: `--primary` icon + label. Inactive: `--on-surface-muted` (not zinc-500).
- Active item may get an M3 "pill" indicator behind the icon (`--primary-container`).

---

## Motion

- Standard transition: **200ms**, easing `cubic-bezier(0.2, 0, 0, 1)` (M3 emphasized).
- Animate: state-layer opacity, FAB press scale (0.96), page/list fade-in.
- Never animate layout-shifting properties on scroll. Respect
  `prefers-reduced-motion` — disable non-essential motion.

---

## Accessibility (must-pass)

- All text ≥ AA contrast (4.5:1 normal, 3:1 large). Use the content tokens above.
- Tap targets ≥ 48×48px.
- Every interactive element has a visible `focus-visible` state.
- **Do not disable zoom.** Remove `maximumScale: 1, userScalable: false` from the
  viewport in `layout.tsx`.
- Decorative SVG icons → `aria-hidden`; icon-only buttons → `aria-label`.

---

## Anti-patterns (do NOT do)

- ❌ Borders to separate every card (use surface tone).
- ❌ `uppercase tracking-wide(st)` micro-labels.
- ❌ Using the accent color for labels, links, buttons, and trends all at once.
- ❌ One radius (`rounded-2xl`) for buttons, inputs, and cards alike.
- ❌ Two equal-weight CTAs competing — promote one (FAB), demote the other.
- ❌ `text-zinc-500` body text on near-black (fails AA).
- ❌ New hex colors / font sizes outside the tokens above.
