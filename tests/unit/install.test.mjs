/*
 * Installing the website as an app: which browsers get which steps, what the
 * service worker may cache, and that none of it reaches the Android app.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { installMethod } from '../../src/install.js';

const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const APPLE = 'AppleWebKit/605.1.15 (KHTML, like Gecko)';
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) ${APPLE}`;
const MAC = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${APPLE}`;
const FIREFOX = (os, v) => `Mozilla/5.0 (${os}; rv:${v}.0) Gecko/20100101 Firefox/${v}.0`;
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

test('each browser gets the right way to install, or none', () => {
  const cases = [
    ['Chrome with its install offer', { ua: CHROME, hasPrompt: true }, 'prompt'],
    ['Chrome without it (already installed)', { ua: CHROME }, null],
    ['iPhone Safari', { ua: `${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, touchPoints: 5 }, 'ios'],
    ['iPhone Chrome', { ua: `${IPHONE} CriOS/143.0 Mobile/15E148 Safari/604.1`, touchPoints: 5 }, 'ios'],
    ['iPhone inside Instagram', { ua: `${IPHONE} Mobile/15E148 Instagram 390.0.0`, touchPoints: 5 }, 'ios-inapp'],
    ['iPhone inside an unknown app', { ua: `${IPHONE} Mobile/15E148`, touchPoints: 5 }, 'ios-inapp'],
    ['iPad (says it is a Mac)', { ua: `${MAC} Version/26.0 Safari/605.1.15`, touchPoints: 5 }, 'ios'],
    ['Mac Safari', { ua: `${MAC} Version/18.0 Safari/605.1.15` }, 'mac-safari'],
    ['Mac Safari before Add to Dock', { ua: `${MAC} Version/16.6 Safari/605.1.15` }, null],
    ['Firefox on Windows', { ua: FIREFOX('Windows NT 10.0; Win64; x64', 146) }, 'firefox-windows'],
    ['Firefox on Windows, too old', { ua: FIREFOX('Windows NT 10.0; Win64; x64', 128) }, null],
    ['Firefox on Android', { ua: FIREFOX('Android 15; Mobile', 146), touchPoints: 5 }, 'firefox-android'],
    ['Firefox on a Mac', { ua: FIREFOX('Macintosh; Intel Mac OS X 10.15', 146) }, null],
    ['Firefox on Linux', { ua: FIREFOX('X11; Linux x86_64', 146) }, null],
  ];
  for (const [name, env, expected] of cases) assert.equal(installMethod(env), expected, name);
});

test('nothing is offered inside the installed app, or once marked as installed', () => {
  const iphone = { ua: `${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, touchPoints: 5 };
  assert.equal(installMethod({ ...iphone, standalone: true }), null);
  assert.equal(installMethod({ ua: CHROME, hasPrompt: true, standalone: true }), null);
  assert.equal(installMethod({ ...iphone, done: true }), null);
  // Chrome only offers when it isn't installed, so its word wins.
  assert.equal(installMethod({ ua: CHROME, hasPrompt: true, done: true }), 'prompt');
});

test('the manifest has everything browsers ask for, and the icons are real', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  assert.ok(m.name && m.short_name && m.theme_color && m.background_color);
  assert.deepEqual([m.start_url, m.scope, m.display], ['/', '/', 'standalone']);
  const size = (file) => { const b = fs.readFileSync(new URL(`../../public${file}`, import.meta.url)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
  for (const i of m.icons) assert.equal(size(i.src), i.sizes, i.src);
  assert.deepEqual(m.icons.map((i) => `${i.sizes} ${i.purpose}`), ['192x192 any', '512x512 any', '512x512 maskable']);
  assert.equal(size('/apple-touch-icon.png'), '180x180');
});

// -- the service worker, run against small fakes ----------------------------
function worker(files) {
  const handlers = {};
  const stores = new Map([['workroaster-files-old', new Map()], ['someone-elses-cache', new Map()]]);
  const net = { calls: [], reply: async (path) => ({ status: 200, body: `net ${path}` }) };
  const pathOf = (r) => (typeof r === 'string' ? r : new URL(r.url).pathname);
  const sandbox = {
    self: { location: { origin: 'https://site.test' }, clients: { claim: async () => {} }, addEventListener: (n, f) => { handlers[n] = f; } },
    caches: {
      open: async (n) => {
        if (!stores.has(n)) stores.set(n, new Map());
        const s = stores.get(n);
        return { addAll: async (list) => { for (const r of list) s.set(r.url, { status: 200, body: `saved ${r.url}` }); }, match: async (p) => s.get(pathOf(p)) };
      },
      keys: async () => [...stores.keys()],
      delete: async (n) => stores.delete(n),
    },
    Request: class { constructor(url, o) { this.url = url; this.cache = o.cache; } },
    fetch: (r) => { const p = pathOf(r); net.calls.push(p); return net.reply(p); },
    URL, Promise, Date, setTimeout: (f, ms, v) => setTimeout(f, Math.min(ms, 5), v),
  };
  vm.runInNewContext(read('src/sw.js').replace('__VERSION__', 'new').replace('__FILES__', JSON.stringify(files)), sandbox);
  const run = async (name) => { let p; handlers[name]({ waitUntil: (x) => { p = x; } }); await p; };
  const ask = async (url, extra = {}) => { let p = 'not handled'; handlers.fetch({ request: { method: 'GET', mode: 'no-cors', cache: 'default', url, ...extra }, respondWith: (x) => { p = x; } }); return p; };
  return { run, ask, stores, net };
}
const FILES = ['/', '/boot.js', '/assets/a-1.js'];
const offline = async () => { throw new TypeError('offline'); };

test('service worker: saves this version only, and removes only its own old caches', async () => {
  const w = worker(FILES);
  await w.run('install');
  await w.run('activate');
  assert.deepEqual([...w.stores.keys()].sort(), ['someone-elses-cache', 'workroaster-files-new']);
  assert.deepEqual([...w.stores.get('workroaster-files-new').keys()], FILES);
});

test('service worker: newest page online, saved page offline, on errors and when very slow', async () => {
  const page = ['https://site.test/', { mode: 'navigate' }];
  const w = worker(FILES);
  await w.run('install');
  assert.equal((await w.ask(...page)).body, 'net /');
  w.net.reply = offline;
  assert.equal((await w.ask(...page)).body, 'saved /');
  w.net.reply = async () => ({ status: 503, body: 'error' });
  assert.equal((await w.ask(...page)).body, 'saved /');
  w.net.reply = () => new Promise(() => {});
  assert.equal((await w.ask(...page)).body, 'saved /');
  const before = w.net.calls.length;
  assert.equal((await w.ask('https://site.test/boot.js')).body, 'saved /boot.js');
  assert.equal(w.net.calls.length, before, 'having waited once, it does not wait again');
});

test('service worker: leaves everything else alone and never saves while browsing', async () => {
  const w = worker(FILES);
  await w.run('install');
  assert.equal((await w.ask('https://site.test/assets/a-1.js')).body, 'saved /assets/a-1.js');
  for (const [url, extra] of [
    ['https://elsewhere.test/assets/a-1.js'], ['https://site.test/not-listed.json'], ['https://site.test/boot.js?retry=1'],
    ['https://site.test/', { method: 'POST' }], ['https://site.test/assets/a-1.js', { cache: 'reload' }], ['https://site.test/other', { mode: 'navigate' }],
  ]) assert.equal(await w.ask(url, extra), 'not handled', url);
  const code = read('src/sw.js').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(code, /\.put\(|skipWaiting|localStorage|https?:/);
});

test('the Android app is built separately, without the website-only parts', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts.build, 'vite build');
  assert.equal(pkg.scripts['build:android'], 'vite build --mode android');
  assert.equal(JSON.parse(read('capacitor.config.json')).webDir, 'dist-android', 'never the website build');
  assert.match(read('.github/workflows/build-android-apk.yml'), /npm run build:android/);
  // Everything from install.js is used behind WEBSITE_BUILD in app.js.
  const uses = read('src/app.js').split('\n').filter((l) => /\b(startInstall|renderInstallButton|renderInstallSection|wireInstall)\(/.test(l));
  assert.equal(uses.length, 4);
  for (const line of uses) assert.match(line, /WEBSITE_BUILD/);
});

test('the security policy is as strict as before', () => {
  const csp = JSON.parse(read('vercel.json')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
  for (const part of ["default-src 'self'", "script-src 'self'", "worker-src 'self' blob:", "manifest-src 'self'", "frame-ancestors 'none'"]) assert.ok(csp.includes(part), part);
  assert.doesNotMatch(csp, /https?:|unsafe-eval|script-src[^;]*unsafe-inline/);
});
