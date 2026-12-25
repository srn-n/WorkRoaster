# Installable website (PWA)

- **Date:** 2026-12-24
- **Commit(s):** not committed yet
- **Version:** 1.0.0 (website only; no app build needed)

## What changed and why
The owner asked for the website to be installable from the browser on iPhone,
Windows, Mac and Android.

- **Reused:** the manifest, the 192/512/maskable icons and the 180px Apple icon
  were already in `public/` and correct. They are unchanged.
- **Opens offline:** new service worker. It saves the site's own files (about
  2.1 MB, 0.6 MB compressed, export code included). Pages come from the network
  first; the saved copy is used when offline, on server errors, or after
  4 seconds of waiting.
- **Install button** in the top bar and a section at the bottom of the home
  page. Chrome/Edge/Brave open the browser's own window; iPhone, iPad, Safari
  on a Mac and Firefox (Windows, Android) show steps; elsewhere it's hidden.
- **Separate Android build:** `npm run build:android` → `dist-android/`,
  without the manifest, service worker or install code.

## Files touched
- `src/install.js`, `src/install.css`, `src/sw.js` (new)
- `vite.config.js`: the two builds, and the worker's file list and version
- `src/platform.js`: `WEBSITE_BUILD`; `src/app.js`: four guarded calls
- `src/guide.js`: "Installing WorkRoaster as an app", offline wording
- `capacitor.config.json`, `package.json`, `.gitignore`, Android workflow
- `tests/unit/install.test.mjs` (new)

## How it was verified
- `npm test`: 137 pass. Both builds OK.
- `dist-android/` is byte-identical to the previous build except for the
  manifest and its link. The debug APK builds, with no `sw.js` or manifest.
- Real Chrome window, live security headers: no installability or manifest
  errors; the install window opens; Cancel keeps the button; Install removes it
  in that tab, new tabs and the app window.
- Server switched off: page, records, new tab and PDF export work. A new
  version shows on the next load and the old cache is removed.
- 151 checks on 12 browser identities (simulated in Chrome).
- **Not tested:** real iPhone, iPad, Mac Safari, Firefox and Android phones.

## Decisions
- Use install code only behind `WEBSITE_BUILD`, and always build the app with
  `npm run build:android`. Tests and the workflow check both.
- The worker never saves anything while browsing, only its fixed file list.
- No `skipWaiting`: an open tab must keep the files of its own version.
- Safari and Firefox never tell a page it was installed, so the steps have an
  "I've installed it" button (saved as `workroaster_install_done`).

## Open / next
Check on a real iPhone and Android phone after deploying.
