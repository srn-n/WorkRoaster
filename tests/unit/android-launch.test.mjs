// The Android launch screen is the first frame of the page's own loading
// screen. These tests keep the two halves (Android resources and web code)
// in step, so opening the app never shows a blank gap, a jump or a flash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const css = read('src/styles.css');
const html = read('index.html');
const app = read('src/app.js');
const native = read('src/native.js');
const RES = 'android/app/src/main/res';
const JAVA = 'android/app/src/main/java/com/simplymadestudio/workroaster';
const activity = read(`${JAVA}/MainActivity.java`);
const launchTheme = read(`${JAVA}/LaunchTheme.java`);

const THEMES = ['classic', 'sky', 'sage', 'plum'];

/** The palette blocks of styles.css, as { bg, ink, muted, accent }, for the
 *  forced light and dark version of each theme. */
function pagePalette(visual, mode) {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*--bg:\s*#[0-9a-f]{6}[^{}]*)\}/gi)];
  const wantsDark = mode === 'dark';
  const block = blocks.find(([, selector]) => {
    const themed = visual === 'classic' ? !selector.includes('data-visual') : selector.includes(`data-visual="${visual}"`);
    const forcedDark = selector.includes('data-theme="dark"');
    const systemDark = selector.includes(':not([data-theme="light"])');
    return themed && !systemDark && forcedDark === wantsDark;
  });
  assert.ok(block, `styles.css has a ${visual} ${mode} palette`);
  const value = (name) => block[2].match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toUpperCase();
  return { bg: value('bg'), ink: value('text-primary'), muted: value('text-muted'), accent: value('accent') };
}

test('launch screen colours are the page colours, in every theme', () => {
  const xml = read(`${RES}/values/launch_colors.xml`);
  for (const visual of THEMES) {
    for (const mode of ['light', 'dark']) {
      for (const [part, colour] of Object.entries(pagePalette(visual, mode))) {
        assert.ok(colour, `styles.css: ${visual} ${mode} ${part}`);
        const name = `launch_${visual}_${mode}_${part}`;
        assert.equal(xml.match(new RegExp(`name="${name}">(#[0-9A-Fa-f]{6})<`))?.[1].toUpperCase(), colour, name);
      }
    }
  }
});

test('every theme and mode has a launch style, and Java picks each one', () => {
  const xml = read(`${RES}/values/launch_themes.xml`);
  for (const visual of THEMES) {
    for (const mode of ['System', 'Light', 'Dark']) {
      if (visual === 'classic' && mode === 'System') continue; // the base style
      const style = visual[0].toUpperCase() + visual.slice(1) + mode;
      assert.ok(xml.includes(`name="AppTheme.NoActionBarLaunch.${style}"`), style);
      assert.ok(launchTheme.includes(`R.style.AppTheme_NoActionBarLaunch_${style}`), style);
    }
  }
});

test('Android keeps its launch screen until the page has drawn', () => {
  assert.match(activity, /installSplashScreen\(this\)/);
  assert.match(activity, /setKeepOnScreenCondition\(\(\) -> !pageReady\)/);
  assert.ok(activity.indexOf('installSplashScreen(this)') < activity.indexOf('super.onCreate('), 'before super.onCreate');
  assert.match(activity, /postDelayed\(this::showPage, LAUNCH_TIMEOUT_MS\)/, 'and never for ever');
  assert.ok(app.indexOf('\nrender();\n') < app.indexOf('\nif (isNativeApp()) initNativeApp();'), 'the page renders first');
  assert.match(app, /native\.pageReady\(\)/);
});

test('the page draws the mark where Android drew it, and starts still', () => {
  assert.match(css, /html\.is-native \.boot-mark \{ width: 144px; height: 144px;/);
  assert.match(css, /html\.is-native \.boot-stage \{[^}]*top: calc\(50% - 72px\)/);
  assert.match(css, /html\.is-native \.boot:not\(\.is-running\)[^{]*\{ animation-play-state: paused; \}/);
  assert.match(read(`${RES}/drawable/launch_mark.xml`), /android:width="288dp"/);
  assert.ok(html.includes('id="boot"'));
});

test('the loading animation plays one whole loop in the app', () => {
  const loop = css.match(/html\.is-native \.boot \{ --boot-loop: ([\d.]+)s/);
  const wait = app.match(/NATIVE_LOOP_MS = (\d+)/);
  assert.equal(Number(loop[1]) * 1000, Number(wait[1]));
});

test('the bars are painted once, in the page colour', () => {
  // SystemBars.setStyle first resets the window to the phone's own light or
  // dark colour, which shows as a blink.
  assert.doesNotMatch(native.replace(/\/\*[\s\S]*?\*\//g, ''), /SystemBars/);
});
