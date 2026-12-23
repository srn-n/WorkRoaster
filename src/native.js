/*
 * native.js — Android-app-only helpers. Never loaded on the website (see
 * platform.js). Everything here stays on the phone: the app has no INTERNET
 * permission, so none of these calls could send anything even if they tried.
 */
import { registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

// App-local plugin (android/.../SaveFilePlugin.java): Android's own
// "Save as" dialog, so the person picks the folder (or Drive) themselves.
const SaveFile = registerPlugin('SaveFile');
// App-local plugin (android/.../VibratePlugin.java): a short buzz on taps,
// made with the phone's vibrator directly (see vibration.js).
const Vibrate = registerPlugin('Vibrate');
// App-local plugin (android/.../ClockPlugin.java): the "Clocked in"
// notification and the two home-screen widgets.
const Clock = registerPlugin('Clock');
// android/.../BarsPlugin.java: paints the system bars in the page colour.
const Bars = registerPlugin('Bars');

/** Tell Android the active profile's clock (0 = not clocked in). */
export function clockSync(startedAt, profileId) {
  return Clock.sync({ startedAt: Number(startedAt) || 0, profileId: String(profileId || 'default') }).catch(() => {});
}
/** What Android holds: a home-screen widget may have clocked in while the app was closed. */
export async function clockGet() {
  try {
    const r = await Clock.get();
    return { startedAt: Number(r.startedAt) || 0, profileId: String(r.profileId || 'default') };
  } catch {
    return null;
  }
}
/** Figures for the pay-cycle widget. */
export function setWidgetSummary(summary) {
  return Clock.setSummary(summary).catch(() => {});
}
/** true / false, or null when it can't be told. */
export async function notificationsEnabled() {
  const s = await notificationState();
  return s ? s.enabled : null;
}
const cleanState = (r) => ({
  enabled: r.enabled === true,
  permission: ['granted', 'denied', 'prompt', 'prompt-with-rationale'].includes(r.permission) ? r.permission : 'prompt',
  sdk: Number(r.sdk) || 0,
  maker: String(r.maker || '').slice(0, 30),
  installer: String(r.installer || '').slice(0, 80),
});
/** { enabled, permission, sdk, maker, installer }, or null. */
export async function notificationState() {
  try {
    return cleanState(await Clock.notificationStatus());
  } catch {
    return null;
  }
}
/** Android's own prompt when it can still be shown; resolves the new state. */
export async function requestNotificationPermission() {
  try {
    return cleanState(await Clock.requestNotifications());
  } catch {
    return notificationState();
  }
}
export function openNotificationSettings() {
  return Clock.openNotificationSettings().catch(() => {});
}
/** "clockOut" once after Clock out was tapped on the notification or widget. */
export async function takeClockAction() {
  try {
    return (await Clock.takeAction()).action || null;
  } catch {
    return null;
  }
}
export function onClockAction(handler) {
  Promise.resolve().then(() => Clock.addListener('action', () => handler())).catch(() => {});
}
export function onResume(handler) {
  Promise.resolve().then(() => App.addListener('resume', () => handler())).catch(() => {});
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      resolve(url.slice(url.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error || new Error('Could not read the file.'));
    reader.readAsDataURL(blob);
  });
}

/** Resolves true when the file was saved, false when the person cancelled. */
export async function saveBlob(blob, filename) {
  const data = await blobToBase64(blob);
  const result = await SaveFile.save({ filename, data, mimeType: blob.type || 'application/octet-stream' });
  return Boolean(result && result.saved);
}

/** One short buzz: 'light' | 'medium' | 'strong'. Never throws or waits. */
export function vibrateTap(strength) {
  Vibrate.tap({ strength }).catch(() => {});
}

/** Android back button / gesture. The handler decides what "back" means. */
export function onBackButton(handler) {
  App.addListener('backButton', () => handler());
}

/** Back on the main screen: leave the app the way Android apps do, keeping it
 *  in recents (minimise rather than kill, so nothing in progress is lost). */
export function leaveApp() {
  App.minimizeApp().catch(() => {});
}

/** Status / navigation bars: the page colour behind them (`color`, #rrggbb)
 *  and light icons on a dark page, dark on light. One call paints both:
 *  Capacitor's SystemBars.setStyle would first reset the window to the
 *  phone's own light/dark colour, which shows as a blink. `visual` and `mode`
 *  (the theme picked in Settings) are kept for the next launch screen. */
export function setBarsForDarkPage(isDark, color, { visual, mode } = {}) {
  if (!color) return;
  Bars.setColor({ color, dark: Boolean(isDark), visual, mode }).catch(() => {});
}

/** The first screen is rendered: resolves once Android has swapped its launch
 *  screen for the page. */
export function pageReady() {
  return Bars.ready();
}

// "Still clocked in?" reminder. A local notification scheduled on the phone
// itself (no server, no internet): Android shows it at the given time even
// when the app is closed, and restores it after a restart.
const CLOCK_REMINDER_ID = 1201;

/** Ask for the notifications permission (Android 13+ asks the person once). */
export async function ensureNotificationPermission() {
  // The app's own Clock plugin asks first (it reports Android's exact
  // state); LocalNotifications is the fallback.
  const s = await requestNotificationPermission();
  if (s) return s.enabled;
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return true;
    const asked = await LocalNotifications.requestPermissions();
    return asked.display === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleClockReminder(atMs) {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: CLOCK_REMINDER_ID }] });
    if (!(await ensureNotificationPermission())) return false;
    await LocalNotifications.schedule({
      notifications: [{
        id: CLOCK_REMINDER_ID,
        title: 'Still clocked in?',
        body: "You've been clocked in for 12 hours. Open WorkRoaster to clock out.",
        schedule: { at: new Date(atMs), allowWhileIdle: true },
        // A 12-hour reminder doesn't need exact timing. Without this the
        // plugin opens Android's "Alarms and reminders" page on every clock-in
        // (that permission is removed from the manifest on purpose).
        isExactNotification: false,
      }],
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelClockReminder() {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: CLOCK_REMINDER_ID }] });
  } catch {
    /* nothing scheduled */
  }
}
