import { open, shot, scrollToEl, scrollToHeading, device } from './capture.mjs';
const wide = device === 'tab10';
const openSettings = async (page, tab) => { await page.locator('#btn-settings').click(); await page.waitForTimeout(400); await page.locator(`.rail-tab[data-tab="${tab}"]`).click(); await page.waitForTimeout(500); };
const run = async (opts, fn) => { const { browser, page, errors } = await open(opts); await fn(page); if (errors.length) console.log('ERR', errors); await browser.close(); };
const only = process.argv[3];
const want = (n) => !only || only.split(',').includes(n);

// 1. Tax: take-home pay each cycle
if (want('01')) await run({ visual: 'classic' }, async (page) => {
  if (!wide) await scrollToEl(page, '.hero', 84);
  await shot(page, '01-tax');
});
// 2. Four ways to be paid
if (want('02')) await run({ visual: 'sky' }, async (page) => {
  await openSettings(page, 'jobs');
  await shot(page, '02-jobs');
});
// 3. Weekend rate + overtime worked out
if (want('03')) await run({ visual: 'classic', dark: true }, async (page) => {
  await page.locator('#btn-job-picker').click(); await page.waitForTimeout(250);
  await page.locator('.job-picker-option', { hasText: 'Barista' }).first().click(); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const set = (id, v) => { const el = document.getElementById(id); if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    set('f-date', '2026-11-21'); set('f-start', '06:30'); set('f-end', '17:00');
  });
  await page.waitForTimeout(300);
  await page.locator('#f-break').evaluate((el) => { el.value = '30'; el.dispatchEvent(new Event('change', { bubbles: true })); }).catch(() => {});
  await page.waitForTimeout(300);
  if (await page.locator('#f-ot-rate').count()) { await page.fill('#f-ot-rate', '48'); await page.locator('#f-ot-rate').dispatchEvent('input'); }
  await page.locator('#btn-rate-toggle').click(); await page.waitForTimeout(500);
  await scrollToEl(page, '#rate-fieldset', wide ? 150 : 112);
  await shot(page, '03-rates');
});
// 4. Organised by pay cycle and job
if (want('04')) await run({ visual: 'sage' }, async (page) => {
  await scrollToHeading(page, 'pay-cycle history', wide ? 90 : 70);
  await shot(page, '04-history');
});
// 5. Profiles
if (want('05')) await run({ visual: 'plum', profiles: true }, async (page) => {
  await page.locator('#btn-h-profile-picker').click(); await page.waitForTimeout(500);
  await shot(page, '05-profiles');
});
// 6. Themes
if (want('06')) await run({ visual: 'sky', dark: true }, async (page) => {
  await openSettings(page, 'appearance');
  await shot(page, '06-themes');
});
// 7. Guide
if (want('07')) await run({ visual: 'sage' }, async (page) => {
  await page.locator('#btn-guide').click(); await page.waitForTimeout(700);
  await shot(page, '07-guide');
});
// 8. Clock in + exports
if (want('08')) await run({ visual: 'plum', dark: true }, async (page) => {
  await page.evaluate(() => localStorage.setItem('modern_work_hours_tracker_v1_clock', JSON.stringify({ startedAt: Date.now() - (3 * 3600 + 17 * 60 + 42) * 1000 })));
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForSelector('.app-shell'); await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '08-clock');
});
