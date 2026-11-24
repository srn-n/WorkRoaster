# Store screenshots

Made-up sample data (a barista job, food delivery, an office salary and a
weekend tutoring profile), framed with a headline per feature.

```bash
npm run build && npx vite preview --port 4173 &   # serve the app
cd release/store/tools
for d in phone tab7 tab10; do node scenes.mjs $d && node compose.mjs $d; done
```

Raw shots go to `raw/<device>/`, framed ones to `final/<device>/` (both
git-ignored). Copy the framed ones into `../screenshots/` as RGB PNGs.
Needs Playwright (`npm i -D playwright` or a global install) and the Inter font.
