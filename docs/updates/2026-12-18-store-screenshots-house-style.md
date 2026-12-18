# Store screenshots in the studio's house style; listing and README refreshed

- **Date:** 2026-12-18
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (no app change)

## What changed and why
- **Screenshots.** The owner asked for the Play screenshots to follow the
  same style and standards as Islam Everyday, Bouncy Calculator and Puffkin,
  with captions.
  - New `release/store/tools/poster.mjs` follows Islam Everyday's `poster.py`:
    - a headline and a one-line caption on a soft background in the theme's
      colours;
    - the real app screen inside a phone or tablet frame, with a status bar.
  - Sizes are now 9:16 and 16:9, the only ratios Play accepted for Puffkin:
    - phone 1080×1920;
    - 10-inch 2560×1440;
    - 7-inch 1920×1080.
    The earlier set (1080×2160, 1200×1920, 2560×1600) would have been
    rejected.
  - Same eight scenes and theme order as before: four light, then four dark.
  - Raw screens are now phone 360×748 at 3× and tablet 960×576 at 8/3.
  - Chrome runs with `--lang=en-AU`, so date fields read 20/11/2026.
  - `compose.mjs` is replaced by `poster.mjs`.
- **Listing (`release/store/LISTING.md`).**
  - Rewritten in the house style: plain paragraphs and • bullets, ordered
    by the key features.
  - New short description (80 characters).
  - Contact email `samiiiur@yahoo.com` (as the other apps).
  - Testers are the studio Google Group.
  - The screenshot table lists each headline and caption.
  - Added first-release notes in `<en-AU>` tags.
- **README.** The top and the feature list are brought up to date (four ways
  to be paid, pay-cycle lengths, profiles, tax for seven countries, themed
  exports, design, Android extras). The old "WorkTrack" name is gone.

## Checked
- All 24 images were checked by eye: the right sizes and RGB, with no page
  errors.
- Listing lengths: short description 80/80, full description well under
  4,000.
