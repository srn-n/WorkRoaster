# Themed PDF/JPG exports and the "Made by Simply Made Studio" credit

- **Date:** 2026-12-07
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (Android versionCode 1, unchanged; not on Play yet)
- **Done by:** Claude Code

## What changed and why
Request: the export credit should say "Made by Simply Made Studio" (not
"WorkRoaster · Simply Made Studio"), with the studio name in the theme's
colour. PDF and JPG exports should match the theme in use, and the studio
name in the PDF should open simplymadestudio.net.

- **Credit:**
  - PDF and JPG: "Made by " is shown in the muted text colour, then **Simply Made Studio** in bold, in the theme's accent text colour.
  - Excel: the credit row reads "Made by Simply Made Studio" (still a hyperlink).
- **Clickable in the PDF:** the studio name is a real PDF link annotation
  (`/URI https://www.simplymadestudio.net/`). Tapping or clicking it in any
  PDF viewer, on a phone or a computer, opens the website in the browser. A
  JPG can't hold a link, so there it's just coloured text.
- **Theme-matched exports:**
  - `app.js#exportThemeFromCss` reads the live CSS tokens (`--bg`, `--surface-1`, `--surface-3`, `--border`, the three text colours, `--accent`, `--accent-text`). Translucent tokens are flattened onto the surface. The result is passed to the exporters as `theme`.
  - `export.js#resolveExportTheme` validates every colour and falls back to the classic light palette, so tests and older callers still work.
  - The PDF fills every page with the page colour and draws a thin accent bar at the top. Later pages are painted in autoTable's `willDrawPage`.
  - Table headers use the accent, with black or white text picked by contrast. Body rows use the surface colours.
  - The JPG uses the same palette. Excel is unchanged: it has no page colours.
- **Fix found while testing:** the closing "make sure the last page is
  watermarked" call passed no theme and threw. It now runs only when that
  page wasn't already marked, so the link isn't duplicated.
- The Guide's export text explains both points.

## Checked
- `npm test`: 124 pass. `npm run build`: OK.
- Exported a PDF and a JPG in the browser in 5 themes (classic light/dark, sky light, plum dark, sage light):
  - every PDF holds the link and "Made by";
  - none still has "WorkRoaster ·";
  - there were no page errors;
  - the rendered pages match each theme's colours.
