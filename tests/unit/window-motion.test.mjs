import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../../src/${name}`, import.meta.url), 'utf8');
const css = read('styles.css');
const app = read('app.js');
const dialog = read('dialog.js');
const ms = (source, name) => Number(source.match(new RegExp(`const ${name} = (\\d+)`))[1]);
const windows = css.slice(css.indexOf('Opening and closing: one movement'));

test('windows are taken away only after their closing animation has ended', () => {
  const windowClose = Number(windows.match(/--window-close: (\d+)ms/)[1]);
  assert.ok(windowClose < ms(dialog, 'CLOSE_MS'));
  assert.ok(Number(windows.match(/toast-out (\d+)ms/)[1]) < ms(app, 'WINDOW_CLOSE_MS'));
  const sheets = [...css.matchAll(/(?:backdrop-out|modal-out|sheet-out) (\d+)ms/g)].map((m) => Number(m[1]));
  assert.ok(sheets.length >= 4);
  assert.ok(Math.max(...sheets) < ms(app, 'MODAL_CLOSE_MS'));
});

test('opening and closing move only position and opacity', () => {
  for (const name of ['window-in', 'window-out', 'sheet-in', 'sheet-out', 'section-in', 'toast-out', 'theme-fade']) {
    const at = windows.indexOf(`@keyframes ${name} `);
    assert.ok(at > 0, name);
    const body = windows.slice(at, windows.indexOf('} }', at));
    const properties = [...body.matchAll(/([a-z-]+):/g)].map((m) => m[1]);
    assert.ok(properties.every((p) => p === 'opacity' || p === 'transform'), `${name}: ${properties}`);
  }
});

test('no window is closed without its animation', () => {
  const direct = app.split('\n').filter((line) => /state\.modal = null/.test(line));
  assert.equal(direct.length, 1, 'only closeModal() clears state.modal');
  assert.doesNotMatch(app, /dialog\.close\(\)/, 'use closeWindow() from dialog.js');
});
