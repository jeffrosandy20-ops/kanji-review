import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, rateFor, shiftPay, weekHours, monthSummary } from '../js/pay.js';

const job = DEFAULT_SETTINGS.job;
const S = (date, start, end, ate = true) => ({ date, start, end, ate });

test('defaults match the agreed numbers', () => {
  assert.equal(job.businessStart, '11:30');
  assert.equal(job.businessEnd, '20:30');
  assert.deepEqual(rateFor(job, '2026-12-01'), { business: 1160, prep: 1122 });
  assert.equal(job.breakAfterMin, 405);
  assert.equal(job.breakMin, 45);
  assert.equal(job.transport, 460);
  assert.equal(job.meal, 300);
  assert.equal(job.payday, 25);
  assert.deepEqual(DEFAULT_SETTINGS.limits, { main: 1080000, secondary: 1100000 });
  assert.equal(DEFAULT_SETTINGS.weeklyCapHours, 28);
});

test('worked example 10:00-17:00 = ¥7,353', () => {
  assert.deepEqual(shiftPay(S('2026-12-01', '10:00', '17:00'), job), {
    onSiteMin: 420, prepMin: 90, businessMin: 285, breakMin: 45, paidMin: 375,
    wage: 7193, transport: 460, meal: 300, net: 7353,
  });
});

test('break starts at 6 h 45 m on site (user: 6:45 and 7:00 shifts both get 45 min)', () => {
  assert.equal(shiftPay(S('2026-12-01', '11:30', '18:14'), job).breakMin, 0);
  const s645 = shiftPay(S('2026-12-01', '11:30', '18:15'), job);
  assert.deepEqual([s645.breakMin, s645.paidMin], [45, 360]);
  assert.equal(shiftPay(S('2026-12-01', '11:30', '18:30'), job).breakMin, 45);
});

test('all-prep shifts and break taken from prep when business time runs out', () => {
  const a = shiftPay(S('2026-12-01', '08:00', '11:00'), job);
  assert.deepEqual([a.prepMin, a.businessMin, a.breakMin], [180, 0, 0]);
  const b = shiftPay(S('2026-12-01', '05:00', '12:00'), job);
  assert.deepEqual([b.prepMin, b.businessMin, b.breakMin, b.paidMin], [375, 0, 45, 375]);
  assert.equal(b.wage, Math.round(375 * 1122 / 60));
  const c = shiftPay(S('2026-12-01', '20:30', '22:00'), job);
  assert.deepEqual([c.prepMin, c.businessMin], [90, 0]);
});

test('no meal when not eaten', () => {
  const p = shiftPay(S('2026-12-01', '17:00', '22:00', false), job);
  assert.equal(p.meal, 0);
  assert.equal(p.net, p.wage + 460);
});

test('wage change mid-month uses the rate on each shift date', () => {
  const j = { ...job, rates: [{ from: '2026-04-01', business: 1160, prep: 1122 }, { from: '2026-11-16', business: 1200, prep: 1160 }] };
  assert.equal(shiftPay(S('2026-11-15', '12:00', '13:00'), j).wage, 1160);
  assert.equal(shiftPay(S('2026-11-16', '12:00', '13:00'), j).wage, 1200);
  assert.deepEqual(rateFor(j, '2026-01-01'), { business: 1160, prep: 1122 }); // before first: earliest
});

test('weekHours counts the whole Mon-Sun week across a month boundary', () => {
  const shifts = [S('2026-11-30', '12:00', '17:00'), S('2026-12-06', '12:00', '17:00'), S('2026-12-07', '12:00', '17:00')];
  assert.equal(weekHours(shifts, job, '2026-12-03'), 10);
  assert.equal(weekHours(shifts, job, '2026-12-07'), 5);
});

test('monthSummary totals and payday next month', () => {
  const shifts = [S('2026-12-01', '10:00', '17:00'), S('2026-12-31', '17:00', '22:00', false), S('2027-01-02', '12:00', '13:00')];
  const m = monthSummary(shifts, job, '2026-12');
  assert.equal(m.shifts, 2);
  assert.equal(m.payday, '2027-01-25');
  assert.equal(m.transport, 920);
  assert.equal(m.meal, 300);
  assert.equal(m.wage, 7193 + shiftPay(shifts[1], job).wage);
  assert.equal(m.net, m.wage + 920 - 300);
  assert.equal(m.paidMin, 375 + 300);
});

import { yearTracker } from '../js/pay.js';

const settings = DEFAULT_SETTINGS;
const fiveH = (date) => S(date, '12:00', '17:00'); // 300 min business = ¥5,800

test('tracker year 2026 = work Dec 2025 … Nov 2026 (by payday)', () => {
  const t = yearTracker([fiveH('2025-12-10'), fiveH('2026-11-30'), fiveH('2026-12-01'), fiveH('2025-11-30')], settings, 2026, '2026-12-14');
  assert.equal(t.earned, 11600);
  assert.equal(t.months.length, 12);
  assert.equal(t.months[0].month, '2025-12');
  assert.equal(t.months[0].payday, '2026-01-25');
  assert.equal(t.months[11].month, '2026-11');
});

test('forecast = earned + scheduled + average for empty future months', () => {
  const shifts = [fiveH('2026-01-05'), fiveH('2026-02-05'), fiveH('2026-03-20')];
  const t = yearTracker(shifts, settings, 2026, '2026-03-10');
  // Done months with shifts: Jan, Feb (avg 5800). Dec 2025 has none but is done → not counted.
  // Scheduled: Mar 20. Empty future months after March: Apr..Nov = 8.
  assert.equal(t.earned, 11600);
  assert.equal(t.scheduled, 5800);
  assert.equal(t.forecast, 11600 + 5800 + 8 * 5800);
  assert.equal(t.left, 1080000 - t.forecast);
  assert.equal(t.status, 'ok');
  assert.equal(t.months[1].done, true);
  assert.equal(t.months[3].done, false);
});

test('status near at 90% and over above the main line', () => {
  const mk = (n) => Array.from({ length: n }, (_, i) => fiveH(`2026-0${1 + Math.floor(i / 28)}-${String(1 + (i % 28)).padStart(2, '0')}`));
  const near = yearTracker(mk(168), settings, 2026, '2026-12-14'); // 168 × 5800 = 974,400 ≥ 972,000
  assert.equal(near.status, 'near');
  const over = yearTracker(mk(187), settings, 2026, '2026-12-14'); // 1,084,600
  assert.equal(over.status, 'over');
  assert.ok(over.left < 0);
});

test('no shifts → zero forecast, ok, full weekly budget', () => {
  const t = yearTracker([], settings, 2027, '2026-12-14');
  assert.deepEqual([t.earned, t.scheduled, t.forecast, t.status], [0, 0, 0, 'ok']);
  assert.ok(t.hoursPerWeekLeft > 15 && t.hoursPerWeekLeft < 25);
});

test('hoursPerWeekLeft is 0 once the year range is over', () => {
  assert.equal(yearTracker([fiveH('2026-01-05')], settings, 2026, '2026-12-14').hoursPerWeekLeft, 0);
});
