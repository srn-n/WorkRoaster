/*
 * The Android app's own layout (1.0.1): Backup & export lives in Settings, not
 * in the top bar, and none of the app's changes reach the website.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../../', import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'workroaster-'));
const files = (dir, ext) => fs.readdirSync(path.join(dir, 'assets')).filter((f) => f.startsWith('index-') && f.endsWith(ext)).map((f) => fs.readFileSync(path.join(dir, 'assets', f), 'utf8')).join('\n');
const out = {};

before(async () => {
  for (const mode of ['production', 'android']) {
    const outDir = path.join(tmp, mode);
    await build({ root, mode, logLevel: 'silent', configFile: path.join(root, 'vite.config.js'), build: { outDir, emptyOutDir: true } });
    out[mode] = { js: files(outDir, '.js'), css: files(outDir, '.css'), html: fs.readFileSync(path.join(outDir, 'index.html'), 'utf8') };
  }
});
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('app: no Backup button in the top bar; it is a Settings section', () => {
  assert.doesNotMatch(out.android.js, /id="btn-data"/);
  assert.match(out.android.js, /label:\s*["'`]Backup & export["'`]/);
  assert.match(out.android.js, /label:\s*["'`]Day & pay types["'`]/);
  assert.doesNotMatch(out.android.js, /<legend>Other<\/legend>/);
});

test('app: the light/dark switch is as tall as the 40px buttons beside it', () => {
  assert.match(out.android.css, /html\.is-native \.theme-switch\{[^}]*--sw-h:\s*40px/);
});

test('website: keeps its button and labels, and gets none of the app styles', () => {
  assert.match(out.production.js, /id="btn-data"/);
  assert.match(out.production.js, /label:\s*["'`]Options["'`]/);
  assert.doesNotMatch(out.production.js, /Day & pay types/);
  assert.doesNotMatch(out.production.css, /--sw-h:\s*40px/);
  assert.doesNotMatch(out.production.html, /App only|android\.css/);
});
