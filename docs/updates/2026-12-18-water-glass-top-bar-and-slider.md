# Smoother theme switch, "glass on water" top bar, water-level slider

- **Date:** 2026-12-18
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0

## What changed and why
The owner asked for three things.

1. **Theme switch, more refined.** The first watery version squashed and
   wobbled, which read as getting stuck.
   - The keyframes are gone. The knob is now placed by its `left` and
     `right` edges, each with its own transition. The front edge leads
     (360ms) and the back edge follows 120ms later, so the knob stretches
     and rounds off smoothly with no wobble.
   - The glint across the glass stays.
   - Like the other header buttons, it now lifts on hover (`--hover-lift`)
     and squeezes when pressed. The pressed stretch on the knob is removed.
   - `THEME_SLIDE_MS` is now 500.
2. **Top bar: glass on water.** The owner showed me three options; he
   wanted something that behaves like real glass on water, driven by the
   transparency setting.
   - The look: a clearer tint (14 points less than before), a white sheen
     on the top half, a bright rim and an inner glow at the bottom.
     `--wg-light` (1 in light palettes, 0 in dark) scales the highlights.
   - Blur is `3px + (1 − transparency) × 15px`, so the "Clear" end is
     barely frosted.
   - In Chromium on a computer (`installWaterGlass()`, which sets
     `data-water-glass`), an SVG filter (`#wr-water-glass`: fractal noise,
     smoothed, then a displacement map) bends the page behind the bar like
     a ripple. `setHeaderTransparencyVar()` sets its strength from 4 to 18:
     clearer glass ripples more.
   - Other browsers, phones and the app keep the glass look without the
     ripple. Asking for reduced transparency gives a solid bar.
3. **Top bar transparency slider: a half-full water tank.** The owner
   picked the capsule knob, made transparent.
   - A first try with a wavy edge and ripple lines was rejected. He wants
     real water: not filled to the top, with air above it so it can
     slosh when pushed left or right.
   - The track is a 16px glass tank. The water fills it to `--level` (how
     far along) but leaves 6.5px of air on top (`--headroom`).
   - Its surface is a straight line drawn with `clip-path`, plus a thin
     bright meniscus line. `--slosh` (−1…1) lifts one end and drops the
     other by up to 5px (`--slosh-px`).
   - `wireWaterSlider()` turns the drag speed into `--slosh` with a soft,
     lightly damped spring (k 90, c 3.2). The water tips against the move,
     rocks past flat and back a few times, then lies still, and the loop
     stops.
   - No waves, no overshoot along the length. Nothing moves with reduced or
     minimal motion.
   - The top bar still changes live while you drag.

## Checked
- `npm test`: 123 pass. `npm run build`: OK. No page errors.
- Screenshots at transparency 0, 45 and 100, light and dark: text stays
  readable and the filter is on in Chromium on a computer.
- Dragging the slider updates `--level`, `--header-transparency` and the
  ripple strength.
- At 390px on a phone: no ripple, and the switch fits.
