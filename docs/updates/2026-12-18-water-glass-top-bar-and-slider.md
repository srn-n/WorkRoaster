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
3. **Top bar transparency slider: a half-full water tank with real waves.**
   - The owner picked the capsule knob, made transparent. He rejected a
     wavy-edge look, then asked for real water in a tank: not filled to
     the top, sloshing in the air above it, with real waves. He also found
     the water lagged behind the knob when moved fast.
   - The track is a 16px glass tank. The water fills 60% of its height,
     up to the knob.
   - `wireWaterSlider()` draws it on a `<canvas>` with a 1-D height-field
     simulation of 48 surface columns:
     - each column is a damped spring around rest (`STIFF`, `DAMP`);
     - neighbours pull on each other, so a bump travels as a wave
       (`SPREAD`) and bounces off both ends;
     - a viscosity term on the speed (`VISC`) keeps the waves smooth
       rather than choppy;
     - the knob is the tank's right-hand wall. Its speed shoves or leaves
       the water next to it (`SHOVE`), and its acceleration tips the whole
       surface (`TIP`);
     - it runs 4 sub-steps per frame for stability, keeps the volume
       constant, and clamps the surface inside the tank;
     - the loop stops once the water is still.
   - The water's length follows the knob exactly (no transition). Only the
     surface lags.
   - The slider step is now 1 (it was 5), so the knob and water move
     smoothly. Any whole percentage is saved.
   - With reduced or minimal motion the water is drawn flat and doesn't
     move. Without canvas, the CSS water (`.water-slider-body`, tilting
     surface) is used instead.
   - The top bar still changes live while you drag.
4. **Theme switch hover shade.** Like the other top-bar buttons, it now
   changes shade on hover (a `--surface-3` tint as an inset shadow, and a
   stronger border), as well as lifting.

## Checked
- `npm test`: 123 pass. `npm run build`: OK. No page errors.
- Screenshots at transparency 0, 45 and 100, light and dark: text stays
  readable and the filter is on in Chromium on a computer.
- Dragging the slider updates `--level`, `--header-transparency` and the
  ripple strength.
- At 390px on a phone: no ripple, and the switch fits.
