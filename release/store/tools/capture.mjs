// Raw app screenshots for the store, per device. node scenes.mjs phone|tab
import fs from 'node:fs';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
import { records, settings, gig, notes } from './seed.mjs';
const BASE = 'http://localhost:4173/';
const bridgeJs = fs.readFileSync(`${ROOT}/node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js`, 'utf8');
// Raw screens for poster.mjs (same sizes as the studio's other apps):
// phone 360×748 at 3× fills the phone frame; tab 960×576 at 8/3 (2560×1536)
// fills the landscape tablet frame used for both tablet sets.
const DEVICES = {
  phone: { viewport: { width: 360, height: 748 }, dsf: 3, mobile: true },
  tab: { viewport: { width: 960, height: 576 }, dsf: 8 / 3, mobile: true },
};
const device = process.argv[2] || 'phone';
const OUT = `${HERE}/raw/${device}`;
fs.mkdirSync(OUT, { recursive: true });
const D = DEVICES[device];

export async function open({ visual = 'classic', dark = false, profiles = false } = {}) {
  // --lang sets how the browser itself draws date fields (20/11/2026).
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--lang=en-AU'], env: { ...process.env, LANG: 'en_AU.UTF-8', LANGUAGE: 'en_AU' } });
  const ctx = await browser.newContext({ viewport: D.viewport, deviceScaleFactor: D.dsf, locale: 'en-AU', timezoneId: 'Australia/Sydney', hasTouch: true, isMobile: D.mobile, colorScheme: dark ? 'dark' : 'light' });
  await ctx.clock.install({ time: new Date('2026-11-20T15:42:00+11:00') });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(({ bridgeJs }) => {
    window.__native = { calls: [] };
    window.androidBridge = { postMessage(json) {
      const d = JSON.parse(json);
      const reply = (data) => setTimeout(() => window.Capacitor.fromNative({ callbackId: d.callbackId, pluginId: d.pluginId, methodName: d.methodName, success: true, data }), 5);
      if (d.methodName === 'addListener') return;
      if (d.pluginId === 'LocalNotifications' && /Permissions$/.test(d.methodName)) return reply({ display: 'granted' });
      if (d.pluginId === 'Clock' && d.methodName === 'notificationStatus') return reply({ enabled: true, permission: 'granted', sdk: 35 });
      if (d.pluginId === 'Clock' && d.methodName === 'requestNotifications') return reply({ enabled: true, permission: 'granted', sdk: 35 });
      if (d.pluginId === 'Clock' && d.methodName === 'get') return reply({});
      if (d.pluginId === 'Clock' && d.methodName === 'takeAction') return reply({});
      reply({});
    } };
    window.Capacitor = { DEBUG: false, isLoggingEnabled: false, Plugins: {} };
    (0, eval)(bridgeJs);
    window.Capacitor.PluginHeaders = [
      { name: 'App', methods: [{ name: 'minimizeApp', rtype: 'promise' }, { name: 'addListener', rtype: 'callback' }] },
      { name: 'SaveFile', methods: [{ name: 'save', rtype: 'promise' }] },
      { name: 'Vibrate', methods: [{ name: 'tap', rtype: 'promise' }] },
      { name: 'Clock', methods: ['sync', 'get', 'setSummary', 'notificationStatus', 'requestNotifications', 'openNotificationSettings', 'takeAction'].map((name) => ({ name, rtype: 'promise' })).concat([{ name: 'addListener', rtype: 'callback' }]) },
      { name: 'SystemBars', methods: [{ name: 'setStyle', rtype: 'promise' }] },
      { name: 'Bars', methods: [{ name: 'setColor', rtype: 'promise' }] },
      { name: 'LocalNotifications', methods: ['schedule', 'cancel', 'checkPermissions', 'requestPermissions'].map((name) => ({ name, rtype: 'promise' })) },
    ];
  }, { bridgeJs });
  await ctx.clock.resume();
  await page.goto(BASE);
  const seed = {
    modern_work_hours_tracker_v1: records,
    modern_work_hours_tracker_v1_settings: { ...settings, visualTheme: visual },
    modern_work_hours_tracker_v1_notes: notes,
    modern_work_hours_tracker_v1_notif_card: { done: true },
  };
  if (profiles) {
    seed.modern_work_hours_tracker_v1_profiles = { active: 'default', profiles: [{ id: 'default', name: 'Main jobs' }, { id: 'weekend-tutoring', name: 'Weekend tutoring' }], visualTheme: visual };
    seed['modern_work_hours_tracker_v1__weekend-tutoring'] = gig.records;
    seed['modern_work_hours_tracker_v1_settings__weekend-tutoring'] = { ...gig.settings, visualTheme: visual };
    seed['modern_work_hours_tracker_v1_notes__weekend-tutoring'] = [];
  }
  await page.evaluate((seed) => { localStorage.clear(); sessionStorage.setItem('workroaster_intro_seen', '1'); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v)); }, seed);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.app-shell');
  await page.waitForTimeout(900);
  return { browser, page, errors };
}
export const shot = async (page, name) => { await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('shot', device, name); };
export const scrollToEl = async (page, sel, offset = 80) => { await page.evaluate(([s, o]) => { const el = typeof s === 'string' ? document.querySelector(s) : null; if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, offset]); await page.waitForTimeout(400); };
export const scrollToHeading = async (page, re, offset = 80) => { await page.evaluate(([src, o]) => { const r = new RegExp(src, 'i'); const h = [...document.querySelectorAll('h2,h3')].find((e) => r.test(e.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - o); }, [re, offset]); await page.waitForTimeout(400); };
export { device, OUT };
