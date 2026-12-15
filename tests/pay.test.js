import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, rateFor, shiftPay, weekHours, monthSummary } from '../js/pay.js';

const job = DEFAULT_SETTINGS.job;
const S = (date, start, end, ate = true) => ({ date, start, end, ate });

test('defaults match the agreed numbers', () => {
  assert.equal(job.businessStart, '11:30');
  assert.equal(job.businessEnd, '20:30');
  assert.deepEqual(rateFor(job, '2026-12-01'), { business: 1160, prep: 1122, meal: 300 });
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
  assert.deepEqual(rateFor(j, '2026-01-01'), { business: 1160, prep: 1122, meal: 300 }); // before first: earliest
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
  assert.equal(t.months[0].payday, '2026-01-23'); // 25 Jan 2026 is a Sunday → Friday 23rd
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

// ---- other (flat-rate) jobs ----
import { jobFor, flatJob } from '../js/pay.js';
import { withDefaults, cleanJobs } from '../js/data.js';
import { cleanEvent, shiftsFrom } from '../js/events.js';

const two = withDefaults({ otherJobs: [{ id: 'j2', name: 'Trial', rate: 1000, transport: 700, meal: 0, payday: 25 }] });

test('flat job pays every minute at one rate, with the same break rule', () => {
  const j = jobFor(two, 'j2');
  assert.equal(j.flat, true);
  const p = shiftPay({ date: '2026-09-19', start: '07:00', end: '15:00', ate: true }, j); // 8 h on site, 45 min break
  assert.equal(p.prepMin, 0);
  assert.equal(p.paidMin, 435);
  assert.equal(p.wage, 7250);
  assert.equal(p.transport, 700);
  assert.equal(p.meal, 0);
  assert.equal(p.net, 7950);
});

test('jobFor falls back to the main job for unknown or missing ids', () => {
  assert.equal(jobFor(two, undefined), two.job);
  assert.equal(jobFor(two, 'gone'), two.job);
  assert.equal(jobFor(two, 'main'), two.job);
});

test('weekHours with settings adds hours from every job', () => {
  const shifts = [{ date: '2026-09-18', start: '18:00', end: '20:00', ate: true }, { date: '2026-09-19', start: '07:00', end: '15:00', ate: true, job: 'j2' }];
  assert.equal(weekHours(shifts, two, '2026-09-18'), 2 + 7.25);
});

test('monthSummary per job, and all jobs together', () => {
  const shifts = [{ date: '2026-09-18', start: '18:00', end: '20:00', ate: true }, { date: '2026-09-19', start: '07:00', end: '15:00', ate: true, job: 'j2' }];
  const main = monthSummary(shifts, two, '2026-09', 'main');
  const other = monthSummary(shifts, two, '2026-09', 'j2');
  const all = monthSummary(shifts, two, '2026-09');
  assert.equal(main.shifts, 1);
  assert.equal(other.shifts, 1);
  assert.equal(other.wage, 7250);
  assert.equal(all.net, main.net + other.net);
});

test('yearTracker counts other-job wages at their own rate', () => {
  const t = yearTracker([{ date: '2026-09-19', start: '07:00', end: '15:00', ate: true, job: 'j2' }], two, 2026, '2026-12-14');
  assert.equal(t.earned, 7250);
});

test('cleanJobs drops bad entries and fills defaults; cleanEvent keeps the job id', () => {
  const c = cleanJobs([{ id: 'ok', name: ' A ', rate: 1100 }, { id: 'main', rate: 1 }, { id: 'x/y', rate: 1 }, { id: 'norate' }, null]);
  assert.deepEqual(c, [{ id: 'ok', name: 'A', rate: 1100, transport: 0, meal: 0, breakAfterMin: 405, breakMin: 45, payday: 25 }]);
  assert.deepEqual(cleanJobs('x'), []);
  const e = cleanEvent({ id: 'a', type: 'work', date: '2026-09-19', start: '07:00', end: '15:00', job: 'j2' });
  assert.equal(e.job, 'j2');
  assert.equal(cleanEvent({ id: 'b', type: 'work', date: '2026-09-19', start: '07:00', end: '15:00', job: 'main' }).job, undefined);
  assert.equal(cleanEvent({ id: 'c', type: 'class', title: 'X', date: '2026-09-19', start: '07:00', end: '15:00', job: 'j2' }).job, undefined);
  assert.equal(shiftsFrom([e])[0].job, 'j2');
  assert.deepEqual(withDefaults({}).otherJobs, []);
  assert.equal(flatJob(c[0]).rates[0].prep, 1100);
});

test('transport once per day per job; meals per shift', () => {
  const lunch = { date: '2026-05-02', start: '11:30', end: '14:00', ate: true };
  const dinner = { date: '2026-05-02', start: '18:00', end: '21:30', ate: true };
  const other = { date: '2026-05-02', start: '07:00', end: '10:00', ate: true, job: 'j2' };
  const list = [dinner, lunch, other];
  const m = monthSummary(list, two, '2026-05', 'main');
  assert.equal(m.transport, 460);
  assert.equal(m.meal, 600);
  assert.equal(monthSummary(list, two, '2026-05', 'j2').transport, 700);
  const twin = { ...lunch };
  assert.equal(monthSummary([lunch, twin], two, '2026-05').transport, 460);
});

// ---- meal price by date, weekend payday, payslips ----
import { paydayFor, slipTotals } from '../js/pay.js';
import { cleanSlips } from '../js/data.js';

test('a rate row can change the meal price from its date', () => {
  const j = { ...job, rates: [{ from: '2000-01-01', business: 1164, prep: 1122, meal: 250 }, { from: '2026-04-01', business: 1164, prep: 1122, meal: 300 }] };
  assert.equal(shiftPay(S('2026-03-31', '18:00', '20:30'), j).meal, 250);
  assert.equal(shiftPay(S('2026-04-01', '18:00', '20:30'), j).meal, 300);
  assert.equal(shiftPay(S('2026-04-01', '18:00', '20:30', false), j).meal, 0);
  assert.equal(rateFor(job, '2026-04-01').meal, 300); // no meal in the row: the job's meal
});

test('payday on a weekend moves to the Friday before', () => {
  assert.equal(paydayFor('2026-09', job), '2026-10-23'); // 25 Oct 2026 = Sunday
  assert.equal(paydayFor('2026-06', job), '2026-07-24'); // Saturday
  assert.equal(paydayFor('2026-10', job), '2026-11-25'); // Wednesday
});

test('slip totals and the tracker uses slips for the main job', () => {
  const slip = { regular: 40, prep: 5, days: 10, base: 50000, extra: 2000, transport: 4000, meal: 3000, net: 53000 };
  assert.deepEqual(slipTotals(slip), { taxable: 52000, expectedNet: 53000, otherDeductions: 0 });
  const s = { ...two, slips: { '2026-08': slip } };
  const shifts = [{ date: '2026-08-02', start: '18:00', end: '20:00', ate: true }, { date: '2026-08-03', start: '07:00', end: '15:00', ate: true, job: 'j2' }];
  const t = yearTracker(shifts, s, 2026, '2026-12-14');
  assert.equal(t.earned, 52000 + 7250); // slip replaces main-job shifts; other job still counts
  assert.equal(t.months.find(m => m.month === '2026-08').slip, true);
});

test('cleanSlips keeps valid months and numbers only', () => {
  const c = cleanSlips({ '2026-08': { base: '100', net: 90, note: ' x ' }, '2026-13': { base: 1 }, bad: {}, '2026-07': { base: -1 } });
  assert.deepEqual(Object.keys(c), ['2026-08']);
  assert.equal(c['2026-08'].base, 100);
  assert.equal(c['2026-08'].extra, 0);
  assert.equal(c['2026-08'].note, 'x');
  assert.deepEqual(cleanSlips(null), {});
});
