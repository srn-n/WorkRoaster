# Smooth app opening on Android

- **Date:** 2026-12-24
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0

## What changed and why
The owner reported a black screen for 1–2 seconds when opening the app, then
a jump at the top and bottom and a blink as the loading animation appeared.

1. **Black gap.** Android removed its launch screen as soon as the window
   existed, while the page was still loading. The window showed the phone's
   own light or dark colour, not the app's theme.
   - `MainActivity` now keeps the launch screen up until the page reports
     that its first screen is drawn (`Bars.ready()`, 5 seconds at most), then
     fades it out over 220ms.
   - The launch screen is now the first frame of the loading animation: same
     clock mark, same size, same place, same page colour.
   - `LaunchTheme` remembers the theme picked in the app, so the next launch
     uses its colours (11 styles in `launch_themes.xml`).
2. **Jump.** The loading screen was laid out from the system-bar insets,
   which arrive just after the first frame. In the app it no longer uses
   them, and the clock no longer pops in.
3. **Blink.** The bars were painted twice: the phone's colour, then the
   theme's. They are now painted once.
4. **Stutter.** The first render now finishes before the animation starts.
   The animation waits for the launch screen to go, plays one 4-second loop,
   then the app opens. The clock's blurred shadow is off in the app.

The website's loading screen looks and lasts the same as before.

## Files touched
- `android/.../LaunchTheme.java` (new), `MainActivity.java`, `BarsPlugin.java`
- `android/.../res`: `launch_mark.xml`, `launch_colors.xml` (light and night),
  `launch_attrs.xml`, `launch_themes.xml` (new). The old `splash.png` files,
  `splash_colors.xml` and `assets/splash*.png` are gone.
- `src/app.js`, `src/native.js`, `src/styles.css`
- `tests/unit/android-launch.test.mjs` (new)

## How it was verified
- `npm test`: 129 pass. `npm run build` and the debug APK build: OK.
- Android 12 emulator, recorded cold starts: Sky light on a phone in dark
  mode, and Plum dark on a phone in light mode. Both go from the home screen
  to the themed clock to a fade into the page colour. No blank frame, no
  change of colour, no crash.
- Chrome with the insets arriving late, measured on every frame. Before: the
  clock moved about 20px and grew from 107px to 125px, and the credit jumped
  36px. After: the clock stays at 144px, centred, and doesn't move.
- **Not tested together:** the emulator has no hardware acceleration and its
  WebView engine stops there (the previous version does the same), so the
  hand-over from launch screen to running animation still needs a look on a
  real phone.

## Decisions
- The launch colours must match `styles.css`, and `NATIVE_LOOP_MS` must match
  `--boot-loop`. A unit test checks both.
- Don't call Capacitor's `SystemBars.setStyle`: it resets the window colour.
- The first launch after installing or updating uses the Classic colours in
  the phone's light or dark mode, because no theme has been saved yet.

## Open / next
Check on the owner's phone, then build the signed 1.0.0 files again for Play.
