# Version 1.0.3: smoother theme switch and window animations on phones

- **Date:** 2026-12-31
- **Commit(s):** not committed yet
- **Version:** 1.0.3 (Android version code 4)

## What changed and why
The owner noticed a slight lag on phones when switching light/dark, and that
windows opened with an animation but seemed to close without one.

- **Cause of the lag:** after the switch, and after closing a window, the whole
  page was rebuilt, freezing a slow phone for about 0.15 s right at the end of
  the animation. On a phone the growing circle also had to be redrawn on every frame.
- **Switch on phones:** a plain fade between the old and new colours. The page is
  no longer rebuilt afterwards. Computers keep the circle.
- **One movement for every window on phones:** it slides up as it opens and back
  down as it closes. Settings, Guide, backup and export are sheets that leave at the
  bottom; questions (delete, rename, pay rate, install steps) move 24px and fade.
- Settings and Guide sections, the Notes page, and the job and note editors fade
  out and in. The date, time, job and option lists fade both ways, and the bottom
  message fades away.
- Windows open over the page as it is (`openModal`), and closing takes away only
  the window (`closeModal`), unless something shown on the page was changed.
- Android's back button waits for a window that is still leaving, so a quick
  second press no longer leaves the app by accident.

## Files touched
- `src/app.js`: `openModal`, `closeModal`, `markShown`/`pageIsCurrent`,
  `leaveThen`, `foldAway`/`unfold`, `revealTheme`, `refreshSettingsSection`, `hideToast`.
- `src/dialog.js`: closing animation, `closeWindow()` for `<dialog>` elements.
- `src/install.js`: uses `closeWindow()`.
- `src/styles.css`: last section, "Opening and closing".
- `tests/unit/window-motion.test.mjs`: new.

## How it was verified
- Unit tests 146/146; both builds.
- Phone-size browser with the processor slowed 4x and 60 records: closing Settings
  or the Guide had a 117 ms stall, now none; the 133-150 ms freeze after the theme
  switch is gone (longest stall while colours change about 50-70 ms).
- Every window, list, page and editor opened and closed on the website and app
  builds, upright and sideways: moves both ways, is gone afterwards, focus returns.
  Also quick repeated taps, Escape, back button and Minimal motion.
- Not yet tried on a real phone.

## Decisions
- Animations on phones move only `transform` and `opacity`.
- Never set `state.modal = null` or call `dialog.close()` directly: use
  `closeModal()` and `closeWindow()`, or the window vanishes without its animation.
- A setting that changes the page must replace `state.settings` (as all do now), so
  the page is rebuilt when Settings closes.

## Open / next
- Try it on an entry-level phone. Then tag `v1.0.3`, sign and upload.
