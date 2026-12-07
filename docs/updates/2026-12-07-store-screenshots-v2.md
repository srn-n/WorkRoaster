# Store screenshots, second set (8 per size, 4 light + 4 dark)

- **Date:** 2026-12-07
- **Commit(s):** see `git log` (the commit that adds this note)
- **Version:** 1.0.0 (no app change)
- **Done by:** Claude Code

## What changed and why
The owner asked for a new set of Play screenshots, built around the main
screens.

The first four use the four themes in light, and the last four use the same
themes in dark. The same eight screenshots are made for phone, 7-inch tablet
and 10-inch tablet:

1. Home: this cycle's pay, hours, tax and graph, plus Clock in.
2. Adding a record.
3. Records.
4. Guide.
5. Jobs (ways to be paid).
6. Export dialog.
7. An exported PDF, in plum light.
8. Settings → Appearance.

`release/store/tools/scenes.mjs` and `compose.mjs` were rewritten for this
set. The new `pdf-shot.mjs` makes slide 7. Its input is a real PDF exported
from the app, rendered to an image and shown in a simple PDF-viewer frame
with a zoomed-in view. `LISTING.md` lists the new order.

## Checked
- Every image was looked at in all three sizes.
- Sizes are 1080×2160, 1200×1920 and 2560×1600. They are RGB PNGs, each under 1.1 MB.
