# App stability (status strip, zoom, bars) and the aligned calendar/calculator column

- **Date:** 2026-12-01
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (Android versionCode 1, unchanged; not on Play yet)
- **Done by:** Claude Code

## What changed and why
Notion: "The new APK is not stable. The top bar status area still doesn't
match the current theme. The app behaves like a web view, zooming in and out,
and other bugs as well."

- **Status strip:** the strip under the status bar was a flat band of `--bg`,
  but the page beneath it has the theme's colour fields, grid and sheen, so it
  showed as a separate darker or plainer band. It's now painted with the same
  canvas, at the same place on screen. The edge is now within 2/255 of the
  page in all 4 themes × light/dark. Before, the difference showed as a
  visible band. Content scrolling up slides under it (`styles.css`
  `.status-bar-scrim::before/::after`).
- **Bars reset by Android:** Capacitor's SystemBars resets the window
  background and the status-bar icon colour to the *system* light/dark mode
  on every configuration change (dark-mode switch, rotation, font size,
  folding). `BarsPlugin` now remembers the page colour and dark/light and
  re-applies them after a configuration change and on resume. On Android 14
  and older the status bar is transparent (so the page strip shows through),
  and the navigation bar is the page colour.
- **No zoom in the app:**
  - `android.zoomEnabled: false`, and `MainActivity` turns WebView zoom off.
  - `boot.js` sets the app's viewport to `user-scalable=no` / `maximum-scale=1`.
  - The website keeps pinch zoom for accessibility.
- **No startup jump:** `SystemBars.initialViewportFitValueHint: "cover"`, so
  the first frame is already laid out edge to edge.
- **App-like touch:** no long-press text selection or link callout outside
  fields (inputs, text areas and note text stay selectable).

Notion: "Adjust the calculator and calendar box size to perfectly align with
the job description box on the left (when weekend adjustment is not
expanded)."

- In the two-column layout (wider than 1180px), the calendar + calculator
  column is made as tall as the record form, measured with the Rate & weekend
  adjustment section folded (`fitSideColumn()` + a ResizeObserver; layout
  heights, so the entrance animation's scale doesn't skew them). The extra
  height goes two parts to the calendar's day rows, one part to the
  calculator's keys. While the Rate section is open, the column keeps its
  folded height. Phones and tablets (one column) are unchanged.

## How it was verified
- `npm test`: 124 pass. New: zoom off, viewport hint, the bars re-applied, and
  zoom kept on the website.
- Bottom edges at 1181/1280/1440px, with 1 job, 3 jobs, and 5- and 6-row
  months: form and column within 1px. With the Rate section open, the column
  stays at its folded height.
- App simulation: the strip matches the page in all themes, zoom is locked,
  settings/guide/notes open and close, no errors. Website: zoom allowed, no
  strip, text selectable, no errors.
- Android: `assembleDebug assembleRelease bundleRelease lintDebug` pass.

## Open / next
- "Other bugs" weren't listed in the task. The owner checks the new APK on the
  Samsung and reports any that remain.
- Owner pushes and moves the `v1.0.0` tag; 1.0.0 is re-signed into
  `WorkRoasterApp`.
