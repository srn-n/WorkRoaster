# Store screenshots

Made-up sample data (a barista job, food delivery and an office salary), in the studio's house style: a headline and
caption above the real app screen in a phone or tablet frame (as Islam Everyday's `poster.py`).

```bash
npm run build && npx vite preview --port 4173 &   # serve the app
cd release/store/tools
for d in phone tab; do node scenes.mjs $d && node pdf-shot.mjs $d && node poster.mjs $d; done
```

- `scenes.mjs` takes the raw screens: phone 360×748 at 3×, tablet 960×576 at 8/3 (Chrome runs with `--lang=en-AU`,
  so date fields show 20/11/2026).
- `pdf-shot.mjs` makes slide 7 from `raw/pdf-page.png`. Export the current cycle as PDF in the app (plum, light),
  then run `pdftoppm -r 220 -png -singlefile <file>.pdf raw/pdf-page`.
- `poster.mjs` adds the headline, caption, background and device frame. Output: `final/phone/` (1080×1920),
  `final/tab10/` (2560×1440) and `final/tab7/` (1920×1080). The headlines and captions are in `P` at the top.

`raw/` and `final/` are git-ignored. Copy `final/` into `../screenshots/phone`, `tablet-7-inch` and
`tablet-10-inch` as RGB PNGs. Needs Playwright and the Inter font.
