// Generic sample data for store screenshots (made-up jobs; nobody's records).
import * as calc from '../../../src/calculations.js';
import { normalizeJob } from '../../../src/jobs.js';

export const cafe = normalizeJob({
  id: 'cafe', name: 'Barista', employer: 'Harbour Café', baseRate: 32, payCalculationMode: 'hourlyRate',
  saturdayRule: { type: 'percent', value: 25 }, sundayRule: { type: 'percent', value: 50 },
  overtime: { enabled: true, afterMinutes: 480, lastRate: 48 },
});
export const delivery = normalizeJob({ id: 'delivery', name: 'Food delivery', employer: 'Rider app', baseRate: 28, payCalculationMode: 'payment' });
export const office = normalizeJob({
  id: 'office', name: 'Office admin', employer: 'City Dental', payCalculationMode: 'monthlyFixed',
  fixedPay: { amount: 3900, workingDays: [1, 3, 5], start: '09:00', end: '17:00', breakMinutes: 30 },
});
export const tutor = normalizeJob({
  id: 'tutor', name: 'Maths tutor', employer: 'Learning Centre', payCalculationMode: 'yearlyFixed',
  fixedPay: { amount: 18200, workingDays: [6], start: '10:00', end: '14:00', breakMinutes: 0 },
});
const JOBS = { cafe, delivery, office, tutor };
let n = 0;
const rec = (job, date, start, grossMins, breakMinutes, extra = {}) => {
  const j = JOBS[job];
  const workingMinutes = grossMins - breakMinutes;
  const base = { id: `s-${++n}`, date, start, workingMinutes, breakMinutes, dayType: extra.dayType || 'Day', paymentType: extra.paymentType || 'Normal', mapNumber: '', notes: extra.notes || '', jobId: j.id };
  const endMin = (Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + grossMins) % 1440;
  base.end = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
  if (calc.isFixedPayMode(j.payCalculationMode)) {
    const d = calc.fixedPayDayShare(j.payCalculationMode, j.fixedPay, date);
    return { ...base, paymentAmount: d.share, fixedPayAtEntry: { mode: j.payCalculationMode, ...j.fixedPay, scheduledDays: d.scheduledDays, dayShare: d.share, counted: true, reason: 'scheduled' } };
  }
  const b = calc.getRateBreakdown(j, date, null, workingMinutes);
  const snap = { baseRateAtEntry: j.baseRate, weekendRuleAtEntry: b.weekendRule, additionalRuleAtEntry: b.additionalRule, effectiveRateAtEntry: b.effectiveRate };
  if (j.payCalculationMode === 'payment') return { ...base, ...snap, paymentAmount: extra.paid, expectedRateAtEntry: b.effectiveRate, expectedPaymentAtEntry: b.payment };
  const ot = extra.ot || 0;
  const pay = ot ? calc.paymentWithOvertime(b.effectiveRate, workingMinutes - ot, 48, ot) : b.payment;
  return { ...base, ...snap, hourlyRate: b.effectiveRate, paymentAmount: pay, ...(ot ? { overtimeMinutesAtEntry: ot, overtimeRateAtEntry: 48, overtimeAfterMinutesAtEntry: 480 } : {}) };
};

export const records = [
  // current cycle (16–29 Nov 2026), "today" = Fri 20 Nov
  rec('office', '2026-11-16', '09:00', 480, 30),
  rec('cafe', '2026-11-17', '06:30', 420, 30),
  rec('delivery', '2026-11-17', '17:30', 180, 0, { paid: 96.4, paymentType: 'Tips incl.' }),
  rec('office', '2026-11-18', '09:00', 480, 30),
  rec('cafe', '2026-11-19', '06:30', 630, 30, { ot: 120, notes: 'Catering order' }),
  rec('delivery', '2026-11-19', '18:00', 150, 0, { paid: 81 }),
  rec('office', '2026-11-20', '09:00', 480, 30),
  // previous cycle (2–15 Nov)
  rec('office', '2026-11-02', '09:00', 480, 30),
  rec('cafe', '2026-11-03', '06:30', 420, 30),
  rec('office', '2026-11-04', '09:00', 480, 30),
  rec('cafe', '2026-11-05', '06:30', 450, 30),
  rec('delivery', '2026-11-05', '17:30', 210, 0, { paid: 112.5 }),
  rec('office', '2026-11-06', '09:00', 480, 30),
  rec('cafe', '2026-11-07', '07:00', 360, 30, { dayType: 'Weekend' }),
  rec('cafe', '2026-11-08', '08:00', 300, 0, { dayType: 'Weekend' }),
  rec('office', '2026-11-09', '09:00', 480, 30),
  rec('cafe', '2026-11-10', '06:30', 420, 30),
  rec('office', '2026-11-11', '09:00', 480, 30),
  rec('delivery', '2026-11-12', '18:00', 180, 0, { paid: 88 }),
  rec('office', '2026-11-13', '09:00', 480, 30),
  rec('cafe', '2026-11-14', '07:00', 420, 30, { dayType: 'Weekend' }),
  // earlier cycle (19 Oct – 1 Nov)
  rec('cafe', '2026-10-20', '06:30', 420, 30),
  rec('delivery', '2026-10-22', '17:30', 180, 0, { paid: 92 }),
  rec('cafe', '2026-10-24', '07:00', 420, 30, { dayType: 'Weekend' }),
  rec('cafe', '2026-10-27', '06:30', 450, 30),
  rec('delivery', '2026-10-29', '18:00', 150, 0, { paid: 74 }),
  rec('cafe', '2026-10-31', '07:00', 360, 30, { dayType: 'Weekend' }),
].sort((a, b) => (a.date < b.date ? 1 : -1));

export const settings = {
  currency: 'AUD',
  payCalculationMode: 'hourlyRate',
  calculateDurationFromEndTime: true,
  jobs: [cafe, delivery, office],
  dayTypes: [{ id: 'day', label: 'Day', archived: false }, { id: 'weekend', label: 'Weekend', archived: false }],
  paymentTypes: [{ id: 'normal', label: 'Normal', archived: false }, { id: 'tips-incl', label: 'Tips incl.', archived: false }],
  tax: { enabled: true, country: 'AU' },
};
// A second profile: a weekend tutoring job kept apart from the main jobs.
const n0 = n;
export const gig = {
  records: [rec('tutor', '2026-11-14', '10:00', 240, 0), rec('tutor', '2026-11-07', '10:00', 240, 0), rec('tutor', '2026-10-31', '10:00', 240, 0)],
  settings: { currency: 'AUD', payCalculationMode: 'payment', jobs: [tutor], tax: { enabled: false, country: 'AU' } },
};
export const notes = [
  { id: 'n1', text: 'Ask about Saturday roster in December', done: false, createdAt: '2026-11-19T08:00:00.000Z', updatedAt: '2026-11-19T08:00:00.000Z' },
  { id: 'n2', text: 'Check payslip — catering overtime on the 19th', done: false, createdAt: '2026-11-19T09:00:00.000Z', updatedAt: '2026-11-19T09:00:00.000Z' },
  { id: 'n3', text: 'Renew RSA certificate', done: true, createdAt: '2026-11-10T09:00:00.000Z', updatedAt: '2026-11-12T09:00:00.000Z' },
];
