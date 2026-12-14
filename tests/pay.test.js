import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, rateFor, shiftPay, weekHours, monthSummary } from '../js/pay.js';

const job = DEFAULT_SETTINGS.job;
const S = (date, start, end, ate = true) => ({ date, start, end, ate });

test('defaults match the agreed numbers', () => {
  assert.equal(job.businessStart, '11:30');
  assert.equal(job.businessEnd, '20:30');
  assert.deepEqual(rateFor(job, '2026-12-01'), { business: 1160, prep: 1122 });
  assert.equal(job.breakAfterMin, 420);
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

test('break starts at exactly 7 hours on site', () => {
  assert.equal(shiftPay(S('2026-12-01', '11:30', '18:29'), job).breakMin, 0);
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
