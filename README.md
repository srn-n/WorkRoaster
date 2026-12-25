# WorkRoaster

A simple, private work hours and pay tracker. Log shifts in seconds and see
each pay cycle's hours, pay and estimated take-home, on the website
([work-roaster.vercel.app](https://work-roaster.vercel.app)) or as an
Android app.

> A personal work tracker and earnings dashboard. Not HR, payroll or
> accounting software. A complete built-in guide explains every feature.

> **Contributors:** record every change in [`docs/updates/`](docs/updates/).

## Features

- **Pay at a glance:** the current pay cycle's pay, hours, a bar per shift,
  an estimated after-tax amount and a work calendar. One-tap clock-in starts
  a live timer.
- **Quick logging:** date, start, finish and break, and the pay is worked
  out. Or enter what was paid and see the real hourly rate. Durations are
  hours *and* minutes, never a typed decimal.
- **Four ways to be paid:** hourly, per task, monthly salary or yearly
  salary, with Saturday/Sunday rates per job, loadings for public holidays
  and overtime after a daily limit. Rates are saved with each record.
- **Pay cycles:** 1 week, 2 weeks, a month or a year, from any start day;
  history grouped by cycle and job. **Profiles** keep separate jobs or
  people apart.
- **Tax estimates** for Australia (with the Medicare levy), the US, the UK,
  South Korea, Japan, Malaysia and Bangladesh, plus any currency.
- **Exports:** PDF, Excel and JPG per pay cycle or job, choosing what goes
  in. PDF and JPG follow the current theme. Full JSON backup and restore,
  and CSV.
- **Design:** four themes (WorkRoaster, Sky, Sage, Plum), each light and
  dark; liquid-glass top bar; Bouncy, Smooth or Minimal motion. Notes and
  a built-in calculator.
- **Android extras:** a clocked-in notification, two home-screen widgets
  and optional tap vibration.
- **Private by design:** no backend, no account, no ads, no tracking. The
  app has no internet permission. Records stay on the device unless
  exported.

## Screenshots

The current pay cycle, totals and the work calendar, in the light and dark themes:

<img alt="WorkRoaster dashboard in the light theme: $588.64 earned this cycle, a bar for each shift, totals and the work calendar" src="docs/screenshots/dashboard-light.png" width="800" />

<img alt="WorkRoaster dashboard in the dark theme" src="docs/screenshots/dashboard-dark.png" width="800" />

Adding a record, the built-in calculator and the pay-cycle history:

<img alt="WorkRoaster record form, calculator and pay-cycle history with PDF, JPG and Excel exports" src="docs/screenshots/records-and-calculator.png" width="800" />

On a phone:

<img alt="WorkRoaster on a phone showing the current cycle" src="docs/screenshots/mobile.png" width="320" />

## Getting started

Requires [Node.js](https://nodejs.org/) 18 or later.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build a static production bundle you can deploy anywhere (GitHub
Pages, Netlify, Vercel, or just a folder on any web server):

```bash
npm run build
npm run preview   # optional: preview the production build locally
```

The build output lands in `dist/` and is a plain set of static files —
no server-side code required.

### Installable website

The website can be installed from the browser (Windows, Mac, Android, iPhone
and iPad) and opens offline. `public/manifest.webmanifest` describes it,
`src/install.js` + `src/install.css` are the Install button and steps, and
`src/sw.js` is the service worker. The build fills in that worker's file list
and version, so every deploy is picked up. It saves the site's own files only,
never records. None of this is in the Android app.

## Android app

The same code ships as an Android app through [Capacitor](https://capacitorjs.com/):
`npm run build:android` writes `dist-android/`, which is packaged inside the app
and loaded from the phone, so it works offline. That build leaves out the
website's Install button, manifest and service worker. App ID: `com.simplymadestudio.workroaster`.

The app keeps the website's promises, and the platform enforces them:

- **No network access.** The app has no `INTERNET` permission. Links and
  feedback emails open in the person's own browser / email app.
- **No cloud backup.** `allowBackup="false"`: records are not copied to
  Google's backup.
- **No sign-in, ads, analytics or tracking libraries.** No storage permission
  either: exports and backups use Android's own "Save as" dialog.
- **The only permissions** are for the local "still clocked in?" reminder
  (notifications, keep it after a restart) and the optional "vibrate on
  taps" setting. Nothing is sent anywhere.

`tests/unit/android-promises.test.mjs` fails if any of this changes, and the
build workflow checks the finished APK for the `INTERNET` permission.

```bash
npm run build:android && npx cap sync android   # copy the web app into android/
```

GitHub Actions (`.github/workflows/build-android-apk.yml`) builds a debug APK
on every push to `main`, and a signed release (`.aab` for Google Play plus an
`.apk`) for every `v*` tag. Release steps, signing and Play Console setup:
[`docs/android-release.md`](docs/android-release.md).

## Project structure

```
WorkRoaster/
├── README.md
├── package.json
├── index.html          # entry HTML, loads src/app.js as a module
├── src/
│   ├── app.js           # UI state, rendering, and event wiring
│   ├── calculations.js  # pure math: durations, rates, cycle sorting, insights
│   ├── storage.js       # localStorage load/save, migration, backup/CSV
│   ├── settings.js      # configurable option-list logic (day/payment types)
│   └── styles.css       # design tokens + component styles, light & dark
├── assets/               # app icon sources for the Android app
├── android/              # Android (Capacitor) project
├── capacitor.config.json
└── docs/
    └── data-model.md     # record & settings shape, migration notes
```

## How data is stored

Everything lives in your browser's `localStorage`, under two keys:

| Key | Contents |
|---|---|
| `modern_work_hours_tracker_v1` | The array of work records — the exact key and shape used by earlier versions of this tracker, kept unchanged so upgrading never loses data. |
| `modern_work_hours_tracker_v1_settings` | Day types, payment types, currency, theme and default values. Introduced by this version; missing on first run, so it's created with sensible defaults automatically. |

See [`docs/data-model.md`](docs/data-model.md) for the exact record shape
and how older/partial data is migrated in place.

Because everything is local to one browser profile, records **do not**
sync between devices or browsers on their own — use the JSON backup/
restore in the "Backup & export" panel to move data between them.

## Privacy & terms

WorkRoaster has no accounts, ads, analytics or tracking, and nothing you enter is sent anywhere. Settings → Feedback opens your own email app with your message ready to send; nothing leaves your device until you press Send there.

- Privacy Policy: https://www.simplymadestudio.net/privacy#workroaster
- Terms of Use: https://www.simplymadestudio.net/terms#workroaster
- Both are linked in the app under Settings → Privacy & terms.

WorkRoaster is a record-keeping tool, not payroll software, and does not give financial, tax or legal advice.

## Backup & restore

Open **Backup & export** from the header (in the Android app: Settings → Backup & export):

- **Download JSON backup** — a complete snapshot (records + settings).
  Keep this somewhere safe; it's the file to restore from.
- **Download CSV** — your records as a spreadsheet-friendly file, for
  Excel/Sheets or your own analysis. This is export-only (CSV isn't used
  for restoring, since it can't safely carry your settings/options).
- **Import & merge** — add records from a JSON backup to what's already
  here; duplicates (matching IDs) are skipped automatically.
- **Import & replace all** — wipe current records and load the backup's
  instead. You'll be asked to confirm first.
- **Clear all records** — an explicit, confirmed reset. Export a backup
  first if there's any chance you'll want the data again.

## Configurable options & data safety

Day types and payment types are edited from **Settings → Options**. The
one rule that's non-negotiable: **editing an option never rewrites or
deletes history that already exists.**

- Renaming an option updates the option's label going forward. You're
  then asked, separately, whether existing records using the old label
  should be updated to match — say no, and they keep showing exactly
  what you originally recorded.
- Deleting an option that's still used by at least one record archives
  it instead of removing it: it disappears from the dropdown for new
  records, but every existing record keeps its original value, visible
  and intact. Only an option with zero matching records can be deleted
  outright.

## Why vanilla JavaScript (not React)?

WorkRoaster is a single-user, offline-first tool with one screen and a
handful of interactive pieces — a form, a list, two modals. That's well
within what plain DOM rendering handles comfortably, so a UI framework
would add build complexity and a dependency tree without buying much.
[Vite](https://vitejs.dev/) is used purely as a dev server and bundler
(instant reload, ES module support, a `dist/` build for deployment) — it
doesn't dictate a framework. This also keeps the codebase approachable
if you're using it, as I am, to learn: every file maps to one concern
(`calculations.js` has no DOM code in it at all, for instance), and
there's no framework-specific API to learn on top of the DOM itself.

If WorkRoaster grows more views, nested state, or multi-user features
later, that's the point at which React (with Vite's React plugin) would
start paying for itself — the project structure here doesn't block that
migration.

## Contributing

Issues and pull requests are welcome. A few things that keep changes
easy to review:

- Keep `calculations.js` free of DOM/localStorage code — it should stay
  usable (and testable) as pure functions.
- If you change the shape of a stored record or settings object, add a
  migration path in `storage.js` rather than assuming existing users'
  data matches the new shape — see `docs/data-model.md`.
- Run `npm run build` before opening a PR to make sure nothing's broken.

## License

MIT — see [`LICENSE`](LICENSE).
