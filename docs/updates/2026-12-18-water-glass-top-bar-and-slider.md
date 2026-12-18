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
3. **Top bar transparency slider: it fills with water.** The owner picked
   the capsule knob, made transparent, and asked for the fill to behave
   like real water: pushed left and right, it should wave and jiggle.
   - The knob is an upright clear glass capsule (`::-webkit-slider-thumb`
     / `::-moz-range-thumb`).
   - The water is drawn under the real `<input type="range">`, whose own
     track is invisible: `.water-slider`, `-track`, `-fill`, `-body` and
     `-wave`.
   - `--level` (0–1) sets how far the water fills. The fill runs after the
     knob on a spring curve (`linear()` easing), overshoots it and rocks
     back.
   - `wireWaterSlider()` turns the speed of the drag into `--slosh`
     (−1…1) with a damped spring (k 140, c 5.5). The water then leans
     against the push (skew, up to 38°), its edge waves grow, and a line of
     ripples along the surface swells.
   - It jiggles two or three times after you stop, and the loop stops when
     the water is still.
   - The gentle edge and surface flow stop with reduced or minimal motion,
     and the spring isn't started then either.
   - The top bar still changes live while you drag.

## Checked
- `npm test`: 123 pass. `npm run build`: OK. No page errors.
- Screenshots at transparency 0, 45 and 100, light and dark: text stays
  readable and the filter is on in Chromium on a computer.
- Dragging the slider updates `--level`, `--header-transparency` and the
  ripple strength.
- At 390px on a phone: no ripple, and the switch fits.
