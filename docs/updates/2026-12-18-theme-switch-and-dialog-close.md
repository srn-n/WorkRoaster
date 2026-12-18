# Light/dark switch in the top bar; dialogs close smoothly

- **Date:** 2026-12-18
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0

## What changed and why
- **Theme switch.** The owner asked for the light/dark button to become a
  glass toggle.
  - It's now a pill switch (`role="switch"`, `aria-checked`). It's built in
    `renderThemeSwitch()` in `app.js`, with styles at the end of `styles.css`.
  - In light mode the knob is white and sits on the left. In dark mode it
    slides right and turns black. A small sun (left) and moon (right) sit
    under the knob, and the knob shows the current one.
  - Watery slide (owner's follow-up). Clicking adds `.slide-to-dark` or
    `.slide-to-light` for 620ms (`THEME_SLIDE_MS`):
    - the knob stretches to 1.5× wide mid-travel, overshoots slightly,
      squashes and wobbles twice as it lands (`knob-flow-right`/`-left`);
    - a glint sweeps across the glass in the same direction
      (`switch-glint-*`);
    - it also stretches a little while pressed.
    All of this is off when motion is reduced or set to minimal.
  - Clicking it flips the colours at once. The full re-render waits until
    the slide ends (660ms), so the slide isn't cut short.
  - "Follow device" now counts as whatever the device shows. Before, the
    first click could set dark while the page was already dark.
- **Dialog closing.** The owner asked for Settings and the other top-bar
  windows to close as smoothly as they open.
  - The close used to be a quick 170ms fade.
  - It's now 260ms: the window shrinks to 94%, drops 16px and fades, the
    reverse of how it opens. On phones the sheet sinks 40px and fades.
  - The window is removed 290ms after closing starts (`MODAL_CLOSE_MS`), so
    it fully fades before it disappears.
- The Guide (Appearance) now explains the switch.

## Checked
- `npm test`: 123 pass. `npm run build`: OK.
- In the browser, at 1280px and 390px:
  - The switch goes light → dark → light. The theme, `aria-checked` and the
    saved setting all match, with no page errors.
  - Settings, the Guide and Backup & export fade fully to 0 before they are
    removed.
