import { open, shot, scrollToEl, scrollToHeading, device } from './capture.mjs';
const wide = device === 'tab10';
const openSettings = async (page, tab) => { await page.locator('#btn-settings').click(); await page.waitForTimeout(400); await page.locator(`.rail-tab[data-tab="${tab}"]`).click(); await page.waitForTimeout(500); };
const run = async (opts, fn) => { const { browser, page, errors } = await open(opts); await fn(page); if (errors.length) console.log('ERR', errors); await browser.close(); };
const only = process.argv[3];
const want = (n) => !only || only.split(',').includes(n);

// Light: classic, sky, plum, sage. Dark: the same four.
// 1. Home: this cycle's pay, hours, graph and Clock in
if (want('01')) await run({ visual: 'classic' }, async (page) => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '01-home');
});
// 2. Adding a record: job, date, start and finish, break, note
if (want('02')) await run({ visual: 'sky' }, async (page) => {
  await page.locator('#btn-job-picker').click(); await page.waitForTimeout(250);
  await page.locator('.job-picker-option', { hasText: 'Barista' }).first().click(); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const set = (id, v) => { const el = document.getElementById(id); if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    set('f-date', '2026-11-20'); set('f-start', '07:00'); set('f-end', '15:30'); set('f-notes', 'Opening shift, trained a new starter');
  });
  await page.waitForTimeout(400);
  if (device === 'phone') await scrollToEl(page, '#f-date', 140);
  else await scrollToHeading(page, 'add a work record', wide ? 90 : 70);
  await shot(page, '02-add-record');
});
// 3. Records: a cycle's shifts grouped by job
if (want('03')) await run({ visual: 'plum' }, async (page) => {
  await scrollToHeading(page, 'pay-cycle history', wide ? 90 : 70);
  if (!wide) await page.evaluate(() => { const b = document.querySelector('[data-cycle-export]'); let el = b; while (el && el.parentElement && el.parentElement.getBoundingClientRect().height < 260) el = el.parentElement; window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 84); });
  await shot(page, '03-records');
});
// 4. Guide
if (want('04')) await run({ visual: 'sage' }, async (page) => {
  await page.locator('#btn-guide').click(); await page.waitForTimeout(700);
  await shot(page, '04-guide');
});
// 5. Four ways to be paid
if (want('05')) await run({ visual: 'classic', dark: true }, async (page) => {
  await openSettings(page, 'jobs');
  await shot(page, '05-jobs');
});
// 6. Export: choose what goes in
if (want('06')) await run({ visual: 'sky', dark: true }, async (page) => {
  await scrollToHeading(page, 'pay-cycle history', wide ? 90 : 70);
  await page.locator('[data-cycle-export="pdf"]').first().click(); await page.waitForTimeout(700);
  await shot(page, '06-export');
});
// 7. The exported PDF (made by pdf-shot.mjs)
// 8. Settings: appearance (themes)
if (want('08')) await run({ visual: 'sage', dark: true }, async (page) => {
  await openSettings(page, 'appearance');
  await shot(page, '08-settings');
});
