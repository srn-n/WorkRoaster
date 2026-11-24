// 24 Nov: only-job default, fixed pay for records without a job, calculator toggle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { _s: {}, getItem(k) { return this._s[k] ?? null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; }, clear() { this._s = {}; } };
const store = await import('../../src/storage.js');
const jobs = await import('../../src/jobs.js');

test('a new record starts with the only active job', () => {
  assert.equal(jobs.defaultJobIdForNewRecord([{ id: 'cafe', name: 'Café' }]), 'cafe');
  assert.equal(jobs.defaultJobIdForNewRecord([{ id: 'cafe' }, { id: 'shop' }]), '');
  assert.equal(jobs.defaultJobIdForNewRecord([]), '');
  // an archived job doesn't count
  assert.equal(jobs.defaultJobIdForNewRecord([{ id: 'cafe' }, { id: 'old', active: false }]), 'cafe');
  assert.equal(jobs.defaultJobIdForNewRecord([{ id: 'old', active: false }]), '');
});

test('records without a job can be paid a monthly or yearly salary', () => {
  for (const mode of ['payment', 'hourlyRate', 'monthlyFixed', 'yearlyFixed']) {
    assert.equal(store.normalizeSettings({ payCalculationMode: mode }).payCalculationMode, mode);
  }
  assert.equal(store.normalizeSettings({ payCalculationMode: 'nonsense' }).payCalculationMode, 'payment');
  const s = store.normalizeSettings({ payCalculationMode: 'monthlyFixed', fixedPay: { amount: 4400, workingDays: [1, 2, 3], start: '08:00', end: '16:00', breakMinutes: 60 } });
  assert.deepEqual(s.fixedPay, { amount: 4400, workingDays: [1, 2, 3], start: '08:00', end: '16:00', breakMinutes: 60 });
  // default salary block for older settings
  assert.equal(store.normalizeSettings({}).fixedPay.amount, 0);
  // a job saved without a mode never inherits a salary mode
  const legacy = store.normalizeSettings({ payCalculationMode: 'monthlyFixed', jobs: [{ id: 'a', name: 'A', baseRate: 20 }] });
  assert.equal(legacy.jobs[0].payCalculationMode, 'payment');
});

test('the calculator is shown unless turned off', () => {
  assert.equal(store.normalizeSettings({}).showCalculator, true);
  assert.equal(store.normalizeSettings({ showCalculator: false }).showCalculator, false);
  assert.equal(store.normalizeSettings({ showCalculator: 'no' }).showCalculator, true);
});
