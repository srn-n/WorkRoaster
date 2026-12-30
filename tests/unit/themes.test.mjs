/*
 * The four colour themes (src/styles.css): readable text in light and dark,
 * a "today" bar colour of their own, and a matte finish that stays cheap.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../../src/styles.css', import.meta.url), 'utf8');
const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*--bg:\s*#[0-9a-f]{6}[^{}]*)\}/gi)];
const read = (body) => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const theme = (selector) => read(blocks.find((b) => b[1].replace(/\/\*[\s\S]*?\*\//g, '').trim() === selector)[2]);
const THEMES = {
  'Mocha light': theme(':root'),
  'Mocha dark': theme(':root[data-theme="dark"]'),
};
for (const [id, name] of [['sky', 'Aqua'], ['sage', 'Sage'], ['plum', 'Plum']]) {
  THEMES[`${name} light`] = theme(`:root[data-visual="${id}"]`);
  THEMES[`${name} dark`] = theme(`:root[data-visual="${id}"][data-theme="dark"]`);
}
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test('text is readable (WCAG AA) on the page, cards and insets of every theme', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    for (const text of ['--text-primary', '--text-secondary', '--text-muted', '--text-faint', '--accent-text', '--danger-text', '--amber-text']) {
      for (const bg of ['--bg', '--surface-1', '--surface-3', '--surface-inset']) {
        assert.ok(contrast(t[text], t[bg]) >= 4.5, `${name}: ${text} on ${bg} is ${contrast(t[text], t[bg]).toFixed(2)}`);
      }
    }
    assert.ok(contrast(t['--text-placeholder'], t['--surface-1']) >= 4.5, `${name}: example text in empty fields`);
    for (const shade of ['--accent', '--btn-hi', '--btn-lo', '--accent-hover']) {
      assert.ok(contrast(t['--on-accent'], t[shade]) >= 4.5, `${name}: button text on ${shade}`);
    }
  }
});

test("today's bar has its own colour in every theme, apart from the other bars", () => {
  const today = Object.values(THEMES).map((t) => t['--chart-bar-today']);
  assert.equal(new Set(today).size, 8);
  for (const [name, t] of Object.entries(THEMES)) assert.notEqual(t['--chart-bar-today'], t['--chart-bar'], name);
});

test('the matte finish is one small built-in grain and plain gradients: no blur, nothing loaded or animated', () => {
  const layers = css.match(/--canvas-light:([\s\S]*?);\n/)[1] + css.match(/--matte:([\s\S]*?);\n/)[1];
  assert.doesNotMatch(layers, /url\(|blur|filter|animation/);
  const grain = css.match(/--grain: url\("data:image\/png;base64,([^"]+)"\);/)[1];
  assert.ok(grain.length < 8000, 'the grain tile stays tiny');
  assert.doesNotMatch(css.match(/body::after \{ background: var\(--canvas-light\);[^}]*\}/)[0], /animation|transition/);
});
