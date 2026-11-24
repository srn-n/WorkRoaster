# Store screenshots (phone + 7" and 10" tablets) and the tablet header fix

- **Date:** 2026-11-24
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (Android versionCode 1, unchanged; not on Play yet)
- **Done by:** Claude Code

## What changed and why
- **New store screenshots (owner's request):** they lead with what makes the
  app stand out, in his order of importance: the tax estimate, the four ways
  of being paid, weekend rates and overtime, pay cycles split by job,
  profiles, themes, the guide, then clock-in. Each has a headline and uses
  made-up sample work. There are three sizes:
  - `release/store/screenshots/phone/` (1080×2160);
  - `tablet-7-inch/` (1200×1920);
  - `tablet-10-inch/` (2560×1600; Play's 10-inch slot also covers 11-inch).

  The old eight generic phone shots were removed. The generator is in
  `release/store/tools/`, and `LISTING.md` lists the shots.
- **Header on touch tablets (bug found while taking them):** with a touch
  screen, `(pointer: coarse)` fixed the labelled header buttons at 40px wide,
  so on tablets the labels ("Guide", "Notes", "Backup & export") overlapped.
  Now labels hide below 760px (icon buttons, as on phones), and above that
  labelled buttons keep their natural width (`src/styles.css`).

## How it was verified
- `npm test` passes. Header checked at 600/770/900/1024px, touch and mouse:
  no overlaps, nothing pushed off the bar.
- Every screenshot viewed; all are RGB PNGs under 1.1 MB, within Play's size
  limits.

## Open / next
- The signed 1.0.0 in `WorkRoasterApp` predates the header fix. Owner pushes,
  moves the tag (`git tag -f v1.0.0 && git push -f origin v1.0.0`), and the
  rebuilt 1.0.0 is signed again before the first upload.
