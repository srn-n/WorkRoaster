/*
 * install.js — "Install WorkRoaster" (website only).
 *
 * The Android app is built without any of this: `npm run build:android` sets
 * WEBSITE_BUILD to false (platform.js), so nothing here is bundled there.
 *
 * What a browser allows decides what the button does:
 *   prompt           Chrome, Edge, Brave…: opens the browser's own window
 *   ios / ios-inapp  iPhone and iPad: shows the Share steps
 *   mac-safari       Safari on a Mac: File → Add to Dock
 *   firefox-*        Firefox on Windows / Android: its own steps
 *   null             can't install here, or already installed: nothing shown
 *
 * Nothing is sent anywhere. The only thing saved is DONE_KEY, set when the
 * person says they have installed it by hand (Safari and Firefox never tell
 * a page that they did).
 */
import { closeWindow } from './dialog.js';

const DONE_KEY = 'workroaster_install_done';

let promptEvent = null; // the browser's saved "you may install" event
let installedNow = false; // installed during this visit

// ---------------------------------------------------------------- detection

/** Apps whose built-in browser has no "Add to Home Screen". */
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|Instagram|Messenger|\bLine\/|MicroMessenger|Twitter|TikTok|musical_ly|Bytedance|Snapchat|Pinterest|LinkedInApp|GSA\//i;

/** Which way of installing fits this browser, or null. Pure, for the tests. */
export function installMethod({ ua = '', touchPoints = 0, hasPrompt = false, standalone = false, done = false } = {}) {
  if (standalone) return null;
  if (hasPrompt) return 'prompt';
  if (done) return null;
  // iPads say they are Macs; only the touch screen gives them away.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  if (ios) {
    // Every real iOS browser names Safari; a page inside another app doesn't.
    return IN_APP_BROWSER.test(ua) || !/Safari\//.test(ua) ? 'ios-inapp' : 'ios';
  }
  const firefox = Number((ua.match(/Firefox\/(\d+)/) || [])[1] || 0);
  if (firefox) {
    if (/Seamonkey/i.test(ua)) return null;
    if (/Android/.test(ua)) return 'firefox-android';
    return /Windows/.test(ua) && firefox >= 143 ? 'firefox-windows' : null;
  }
  // "Add to Dock" arrived with Safari 17.
  const safari = Number((ua.match(/Version\/(\d+)[\d.]* Safari\//) || [])[1] || 0);
  if (/Macintosh/.test(ua) && safari >= 17 && !/Chrome|Chromium|Edg|OPR|Ddg/.test(ua)) return 'mac-safari';
  return null;
}

/** Running as the installed app (its own window, not a browser tab)? */
function isStandalone() {
  if (navigator.standalone === true) return true; // iPhone and iPad
  return ['standalone', 'minimal-ui', 'window-controls-overlay'].some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);
}

function markedDone() {
  try { return localStorage.getItem(DONE_KEY) === '1'; } catch { return false; }
}

function currentMethod() {
  return installMethod({
    ua: navigator.userAgent,
    touchPoints: navigator.maxTouchPoints || 0,
    hasPrompt: Boolean(promptEvent),
    standalone: installedNow || isStandalone(),
    done: markedDone(),
  });
}

// ------------------------------------------------------------------ markup

const svg = (body, extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const INSTALL_ICON = '<path d="M13 4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4"></path><path d="M10.5 17h3"></path><path d="M18 3v7.5"></path><path d="M15 7.8l3 3 3-3"></path>';
const SHARE_ICON = '<path d="M12 15V4"></path><path d="M8.5 7L12 3.5 15.5 7"></path><path d="M8 10.5H7a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"></path>';

/** Header button. Both pieces start hidden; syncInstall() shows them. */
export function renderInstallButton() {
  return `<button class="btn secondary" data-install type="button" title="Install WorkRoaster as an app" hidden>${svg(INSTALL_ICON, 'icon-sm')}<span class="btn-label">Install</span></button>`;
}

/** Short section at the bottom of the home page. */
export function renderInstallSection() {
  return `
    <section class="panel install-card" data-install-section aria-labelledby="install-title" hidden>
      <span class="install-card-icon">${svg(INSTALL_ICON)}</span>
      <div class="install-card-text">
        <h2 id="install-title">Install WorkRoaster</h2>
        <p>Give it its own icon and window, like any other app. It opens offline too, and your records stay on this device.</p>
      </div>
      <button class="btn primary" data-install type="button"><span data-install-label>Install app</span></button>
    </section>`;
}

/** Show or hide both pieces to match what this browser can do right now. */
export function syncInstall(doc = document) {
  const method = currentMethod();
  doc.querySelectorAll('[data-install], [data-install-section]').forEach((el) => { el.hidden = !method; });
  doc.documentElement.toggleAttribute('data-can-install', Boolean(method)); // header spacing (install.css)
  const label = doc.querySelector('[data-install-label]');
  if (label) label.textContent = method === 'prompt' ? 'Install app' : 'Show me how';
}

// ------------------------------------------------------------------- steps

const SHARE = `<span class="install-key">${svg(SHARE_ICON, 'icon-sm')}Share</span>`;
const ADD_STEPS = [
  `Tap ${SHARE}. On newer iPhones it's behind the <strong>•••</strong> button next to the address bar.`,
  'Scroll down and tap <strong>Add to Home Screen</strong>.',
  'Tap <strong>Add</strong>. WorkRoaster is now on your Home Screen.',
];
// Trusted, static HTML: nothing from the person or the page address goes in.
const STEPS = {
  ios: { title: 'Add WorkRoaster to your Home Screen', steps: ADD_STEPS },
  'ios-inapp': {
    title: 'Open this page in Safari first',
    intro: "You're inside another app, and it can't install websites.",
    steps: ["Tap this app's menu (often <strong>•••</strong> or a compass) and choose <strong>Open in Safari</strong> or <strong>Open in browser</strong>.", ...ADD_STEPS],
  },
  'mac-safari': {
    title: 'Add WorkRoaster to your Dock',
    steps: ['In the menu bar at the top of the screen, click <strong>File</strong>.', 'Click <strong>Add to Dock…</strong>', 'Click <strong>Add</strong>. WorkRoaster opens from the Dock in its own window.'],
    foot: 'Needs macOS Sonoma (14) or later.',
  },
  'firefox-windows': {
    title: 'Add WorkRoaster to your taskbar',
    steps: ['Click the <strong>web apps</strong> icon at the right end of the address bar.', 'Click <strong>Add to taskbar</strong> if Firefox asks.', 'Say yes to pinning it. WorkRoaster is in your Start menu too.'],
    foot: "No icon? It isn't available in private windows, or in the Microsoft Store version of Firefox.",
  },
  'firefox-android': {
    title: 'Add WorkRoaster to your Home screen',
    steps: ['Tap Firefox\'s menu button (<strong>⋮</strong>).', 'Tap <strong>Add app to Home screen</strong> (called <strong>Install</strong> in some versions).', 'Tap <strong>Add</strong>.'],
  },
};
// Apple gives an installed web app its own storage, separate from the browser.
const SEPARATE_STORAGE = new Set(['ios', 'ios-inapp', 'mac-safari']);

function openSteps(method, { hasRecords, openBackup }) {
  const { title, intro, steps, foot } = STEPS[method];
  const separate = SEPARATE_STORAGE.has(method);
  const dialog = document.createElement('dialog');
  dialog.className = 'wr-dialog install-dialog';
  dialog.setAttribute('aria-labelledby', 'install-dialog-title');
  dialog.innerHTML = `
    <h2 class="wr-dialog-title" id="install-dialog-title">${title}</h2>
    ${intro ? `<p class="wr-dialog-message">${intro}</p>` : ''}
    <ol class="install-steps">${steps.map((s) => `<li><span>${s}</span></li>`).join('')}</ol>
    ${foot ? `<p class="install-foot">${foot}</p>` : ''}
    ${separate ? `<div class="install-note">${hasRecords
      ? '<strong>Bring your records with you.</strong> The installed app starts empty, because Apple keeps its storage separate from this browser. Save a backup here first, then import it in the app. <button class="text-link-btn" data-install-backup type="button">Open Backup &amp; export</button>'
      : 'Install first, then add your records in the app. Apple keeps its storage separate from this browser.'}</div>` : ''}
    <div class="wr-dialog-actions">
      <button class="btn secondary" data-install-done type="button">I've installed it</button>
      <button class="btn primary" data-install-close type="button">Got it</button>
    </div>`;
  const opener = document.activeElement;
  const close = () => closeWindow(dialog);
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Escape
  dialog.querySelector('[data-install-close]').addEventListener('click', close);
  dialog.querySelector('[data-install-done]').addEventListener('click', () => {
    try { localStorage.setItem(DONE_KEY, '1'); } catch { /* storage blocked: hidden for this visit only */ }
    installedNow = true;
    close();
    syncInstall();
  });
  dialog.querySelector('[data-install-backup]')?.addEventListener('click', () => { close().then(openBackup); });
  dialog.addEventListener('mousedown', (e) => { if (e.target === dialog) close(); }); // the backdrop
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (opener?.isConnected && !opener.hidden) opener.focus({ preventScroll: true });
  });
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('[data-install-close]').focus({ preventScroll: true });
}

async function install(context) {
  const method = currentMethod();
  if (!method) return syncInstall();
  if (method !== 'prompt') return openSteps(method, context());
  const event = promptEvent;
  try {
    await event.prompt(); // the browser's own install window
    const { outcome } = await event.userChoice;
    if (outcome === 'accepted') installedNow = true;
  } catch { /* the browser refused: fall through and wait for a new event */ }
  // Each event works once. After "Cancel" the browser sends a fresh one.
  if (promptEvent === event) promptEvent = null;
  setTimeout(syncInstall, installedNow ? 0 : 800);
}

/** Bind the buttons in the freshly rendered page. `context()` is read on click. */
export function wireInstall(context) {
  document.querySelectorAll('[data-install]').forEach((el) => el.addEventListener('click', () => { install(context); }));
  syncInstall();
}

// ------------------------------------------------------------------- start

/** Called first thing by app.js: browsers send beforeinstallprompt once the
 *  page has finished loading, which is always after this has run. */
export function startInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // keep it for our button instead of the browser's own banner
    promptEvent = e;
    installedNow = false; // it can be installed, so it isn't (any more)
    syncInstall();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    installedNow = true;
    syncInstall();
  });
  // Moving a tab into the installed app's window (or back) changes this.
  window.matchMedia('(display-mode: standalone)').addEventListener?.('change', () => syncInstall());
  startOffline();
}

/** Register the service worker (sw.js) that lets the site open offline. */
function startOffline() {
  if (!('serviceWorker' in navigator)) return;
  const register = () => navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => { /* the site works without it */ });
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true }); // never slows the first load
}
