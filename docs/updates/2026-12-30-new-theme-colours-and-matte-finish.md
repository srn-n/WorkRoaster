# Version 1.0.2: new theme colours, matte finish and shading

- **Date:** 2026-12-30
- **Commit(s):** not committed yet
- **Version:** 1.0.2 (Android version code 3)

## What changed and why
The owner picked new colours for the four themes and asked for shading on
buttons and graph bars, a "today" colour per theme, and a finish like matte
glass (not reflective) that stays cheap on entry-level devices. Website and app both get it.

| Shown as | Stored id | Light (owner's colour, where used) | Dark |
|---|---|---|---|
| Mocha (default) | `classic` | `#916B60`, nudged to `#8D664E` so it doesn't look pink: buttons and bars, on a warm cream page | Coffee brown `#3A2F25` cards on an espresso page. The owner's `#60433D` was tried first; over whole cards its red showed as burgundy |
| Aqua | `sky` | `#34DCC7` page glow, `#007E7A` buttons | `#007E7A` page glow, `#34DCC7` softened for buttons |
| Sage | `sage` | `#D9F7E8` page | `#344B3A` cards |
| Plum | `plum` | `#BBAFCC` page glow | `#1E1829` page |

- Everything else in a theme (cards, text, hover, borders) is built around
  those colours. Strong colours are not used as a whole page behind text.
- `--btn-hi/lo`, `--chart-bar-hi/lo`, `--chart-today-hi/lo`: shading.
- `--matte` (cards) and `--canvas-light` (page): `--grain`, a 128px tile of
  near-invisible specks inside the CSS, over plain gradients, painted once.
  No new blur, nothing loaded, no animation. The first try had a slanted
  reflection; the owner preferred matte.
- The background grid moves with `transform` instead of `background-position`,
  so scrolling on a computer no longer repaints the whole page. Its position is
  set on `<body>` as a non-inherited `@property`; on `<html>` every element was
  checked again on each scroll step, and the grain made that far slower. Touch
  devices still don't move it, and their cards skip the grain.
- The calendar's work marks and info highlights follow the theme in Mocha too.

- **Light/dark reveal** (`app.js#revealTheme`): the browser's View Transitions
  draw the new colours in a circle growing from the switch over 500ms, the
  same time as the knob. Browsers without it cross-fade; reduced or Minimal
  motion changes at once. The full render waits until it has finished.
- `--text-placeholder`: example text in empty fields had the browser's grey,
  too faint in dark mode. Archived rows and row buttons fade less.
- **Opening screen (app):** starts on the flat launch colour Android just
  showed, then the glow fades in (opacity only).

- Today's date under the graph is bold: in Sage the today bar is close to the
  others for colour-blind users.
- **Details from a review of every screen:** pickers are solid (the form showed
  through on phones), totals are a 2 by 2 grid up to 560px, radio buttons are
  drawn in theme colours, cycle arrows are round like the other buttons.

## Files touched
- `src/styles.css`: all theme tokens, matte finish, shading, canvas
- `src/app.js` (names, grid wrap), `src/guide.js`
- `android/.../values/launch_colors.xml`, `index.html`,
  `public/manifest.webmanifest`: matching colours
- `tests/unit/themes.test.mjs` (new), `package.json`: 1.0.2 / code 3

## How it was verified
- `npm test`: 143 pass. Debug APK builds.
- Contrast measured on the rendered pixels behind about 5,200 pieces of text
  (4 themes, light and dark, phone and computer): all at WCAG AA, apart from
  two measurements where text was sliding under the top bar.
- Opening screen: launch colour, first page frame and website checked in all
  eight theme and mode pairs, with the device set to the opposite mode. Frame
  rate during the opening animation is unchanged with the CPU slowed 6 times.
- Reveal: recorded frame by frame; three quick taps and opening Settings
  halfway through both end in the right state.
- 53 checks of the app in Chrome with stand-ins for the phone's plugins.
- Scrolling with the CPU slowed 6 times: phone frame time unchanged; on a
  computer the average frame halved (97 to 45 ms) and drawing work (raster)
  fell by more than 90%.
- **Not tested:** a real phone.

## Decisions
- Stored ids stay (`classic`, `sky`, `sage`, `plum`), so nobody's setting or
  backup breaks. Only the names shown changed.
- Launch colours must match `styles.css` (a unit test compares them).

## Open / next
Store screenshots still show the old colours and top bar.
