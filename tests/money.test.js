import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_MONEY, floorK, splitK, planMonth, planChain, planMonthFor, workMonthFor, moneyNow, addSpend, activeSpends, fixBalances, moveSteps, payHow } from '../js/money.js';

// Made-up example settings (the owner's real numbers stay out of this public repo).
const M = {
  ...DEFAULT_MONEY,
  allowanceIdr: 5000000,
  fixedCosts: [{ name: 'Rent', amount: 30050 }, { name: 'Electricity', amount: 2000 }, { name: 'Phone', amount: 2000 }, { name: 'Insurance', amount: 1000 }],
  split: { normal: { food: 45, fun: 12, emergency: 25, nisa: 15, buffer: 3 }, tight: { food: 55, fun: 5, emergency: 35, nisa: 0, buffer: 5 } },
  tightBelow: 95000,
  caps: { emergency: 300000, buffer: 50000 },
  bufferOverflow: { emergency: 70, nisa: 30 },
  emergencyOverflow: { nisa: 75, fun: 25 },
};
const base = (over = {}) => ({ payYen: 0, allowanceYen: 0, foodLeft: 0, utilLeft: 0, funLeft: 0,
  balances: { emergency: 0, buffer: 0, nisa: 0, fun: 0 }, settings: M, ...over });

test('defaults are neutral placeholders (no personal numbers in the repo)', () => {
  assert.equal(DEFAULT_MONEY.allowanceIdr, 0);
  assert.deepEqual(DEFAULT_MONEY.fixedCosts, []);
  for (const w of ['normal', 'tight']) assert.equal(Object.values(DEFAULT_MONEY.split[w]).reduce((a, b) => a + b, 0), 100);
});

test('floorK rounds down to whole thousands', () => {
  assert.equal(floorK(52340), 52000);
  assert.equal(floorK(69800), 69000);
  assert.equal(floorK(30050), 30000);
  assert.equal(floorK(-500), 0);
  assert.equal(floorK(undefined), 0);
});

test('splitK: whole thousands that add up exactly (your 116k example)', () => {
  assert.deepEqual(splitK(116000, M.split.normal), { food: 52000, fun: 14000, emergency: 29000, nisa: 18000, buffer: 3000 });
  const s = splitK(87000, M.split.normal);
  assert.equal(Object.values(s).reduce((a, b) => a + b, 0), 87000);
  assert.ok(Object.values(s).every(v => v % 1000 === 0));
});

test('income and fixed costs are rounded down; remaining = income − fixed', () => {
  const p = planMonth(base({ payYen: 52340, allowanceYen: 69800 }));
  assert.equal(p.incomeK, 121000);
  assert.equal(p.fixedK, 35000); // 30k + 2k + 2k + 1k
  assert.equal(p.remaining, 86000);
  assert.equal(p.tight, false);
});

test('both funds full → overflow 5k/3k then 25k/9k (same shape as the owner\'s worked example)', () => {
  const p = planMonth(base({
    payYen: 76000, allowanceYen: 75000, foodLeft: 5000,
    balances: { emergency: 300000, buffer: 50000, nisa: 100000, fun: 0 },
  }));
  assert.equal(p.remaining, 116000);
  assert.deepEqual(p.alloc, { food: 52000, fun: 14000, emergency: 29000, nisa: 18000, buffer: 3000 });
  assert.deepEqual(p.overflow, { bufferToEmergency: 5000, bufferToNisa: 3000, emergencyToNisa: 25000, emergencyToFun: 9000 });
  assert.deepEqual(p.final, { food: 52000, fun: 23000, emergency: 0, nisa: 46000, buffer: 0 });
  assert.deepEqual(p.after, { emergency: 300000, buffer: 50000, nisa: 146000, fun: 0 });
});

test('tight month below ¥95k income', () => {
  const p = planMonth(base({ payYen: 30000, allowanceYen: 64999 })); // 30k + 64k = 94k
  assert.equal(p.tight, true);
  assert.deepEqual(p.alloc, splitK(59000, M.split.tight));
  assert.equal(planMonth(base({ payYen: 30000, allowanceYen: 65000 })).tight, false); // exactly 95k
});

test('leftovers go to the buffer; fun leftover grows fun savings', () => {
  const p = planMonth(base({ payYen: 100000, foodLeft: 4500, utilLeft: 1200, funLeft: 2000, balances: { emergency: 0, buffer: 10000, nisa: 0, fun: 3000 } }));
  assert.equal(p.final.buffer, p.alloc.buffer + 4000 + 1000);
  assert.equal(p.after.buffer, 10000 + p.final.buffer);
  assert.equal(p.after.fun, 5000);
});

test('income below fixed costs → nothing to split, warning, no negatives', () => {
  const p = planMonth(base({ payYen: 20000 }));
  assert.equal(p.remaining, 0);
  assert.deepEqual(p.final, { food: 0, fun: 0, emergency: 0, nisa: 0, buffer: 0 });
  assert.match(p.warning, /short/i);
});

test('odd starting balances: overflow exact, pots whole thousands', () => {
  const p = planMonth(base({ payYen: 200000, balances: { emergency: 299500, buffer: 49500, nisa: 0, fun: 0 } }));
  assert.equal(p.after.buffer, 50000);
  assert.equal(p.after.emergency, 300000);
  for (const v of Object.values(p.alloc)) assert.equal(v % 1000, 0);
  assert.equal(p.final.food + p.final.fun + p.final.emergency + p.final.nisa + p.final.buffer, p.remaining + 0); // leftovers 0
});

test('planChain carries balances month to month and recomputes after edits', () => {
  const money = { ...M, start: { month: '2027-01', emergency: 100000, buffer: 0, nisa: 0, fun: 0 } };
  const months = { '2027-01': { payActual: 100000 }, '2027-02': { payActual: 100000 } };
  const c = planChain(money, months, {}, '2027-03');
  assert.deepEqual(Object.keys(c), ['2027-01', '2027-02', '2027-03']);
  assert.equal(c['2027-02'].balancesBefore.emergency, c['2027-01'].after.emergency);
  const c2 = planChain(money, { ...months, '2027-01': { payActual: 150000 } }, {}, '2027-03');
  assert.ok(c2['2027-02'].balancesBefore.emergency > c['2027-02'].balancesBefore.emergency);
});

test('planChain uses estimates until actual numbers are entered; confirmed months keep frozen numbers', () => {
  const money = { ...M, start: { month: '2027-01', emergency: 0, buffer: 0, nisa: 0, fun: 0 } };
  const est = { '2027-01': { pay: 52340, allowance: 65783 } };
  const c = planChain(money, {}, est, '2027-01');
  assert.equal(c['2027-01'].incomeK, 52000 + 65000);
  assert.equal(c['2027-01'].payIsEstimate, true);
  const frozen = planChain(money, { '2027-01': { confirmed: true, payUsed: 40000, allowanceUsed: 60000 } }, est, '2027-01');
  assert.equal(frozen['2027-01'].incomeK, 100000);
});

test('which month to plan, and which work month pays for it', () => {
  assert.equal(planMonthFor('2026-12-15'), '2027-01'); // planning next month near month end
  assert.equal(planMonthFor('2026-12-05'), '2026-12');
  assert.equal(workMonthFor('2027-01'), '2026-11');
  assert.equal(workMonthFor('2027-02'), '2026-12');
});

test('rounding difference goes to NISA, or to emergency in a tight month', () => {
  // 116k normal: nearest = 52+14+29+17+3 = 115 → NISA +1 = 18.
  assert.equal(splitK(116000, M.split.normal).nisa, 18000);
  const t = splitK(59000, M.split.tight); // 32.45→32, 2.95→3, 20.65→21, 0, 2.95→3 = 59
  assert.equal(Object.values(t).reduce((a, b) => a + b, 0), 59000);
  assert.equal(t.nisa, 0);
  const t2 = splitK(61000, M.split.tight); // 33.55→34, 3.05→3, 21.35→21, 0, 3.05→3 = 61
  assert.equal(Object.values(t2).reduce((a, b) => a + b, 0), 61000);
});

import { withMoneyDefaults } from '../js/data.js';

test('withMoneyDefaults fills gaps and drops junk', () => {
  assert.deepEqual(withMoneyDefaults(null), DEFAULT_MONEY);
  const m = withMoneyDefaults({ caps: { buffer: 80000 }, fixedCosts: [{ name: 'Rent', amount: 28000 }, { name: 5 }], split: { normal: { food: 50 } }, months: [] });
  assert.deepEqual(m.caps, { emergency: DEFAULT_MONEY.caps.emergency, buffer: 80000 });
  assert.deepEqual(m.fixedCosts, [{ name: 'Rent', amount: 28000 }]);
  assert.equal(m.split.normal.food, 50);
  assert.equal(m.split.normal.fun, DEFAULT_MONEY.split.normal.fun);
  assert.deepEqual(m.months, {});
});

test('spending saved fun money lowers fun savings, never below 0', () => {
  const p = planMonth(base({ payYen: 100000, funLeft: 2000, funUsed: 4000, balances: { emergency: 0, buffer: 0, nisa: 0, fun: 5000 } }));
  assert.equal(p.after.fun, 3000);
  assert.equal(planMonth(base({ funUsed: 99999, balances: { emergency: 0, buffer: 0, nisa: 0, fun: 5000 } })).after.fun, 0);
});

test('a payslip in the estimates counts as actual pay', () => {
  const m = { ...withMoneyDefaults(null), start: { month: '2027-01', emergency: 0, buffer: 0, nisa: 0, fun: 0 } };
  const c = planChain(m, {}, { '2027-01': { pay: 50000, allowance: 60000, paySlip: true }, '2027-02': { pay: 40000, allowance: 60000 } }, '2027-02');
  assert.equal(c['2027-01'].payIsEstimate, false);
  assert.equal(c['2027-01'].payFromSlip, true);
  assert.equal(c['2027-02'].payIsEstimate, true);
  const typed = planChain(m, { '2027-01': { payActual: 45000 } }, { '2027-01': { pay: 50000, allowance: 60000, paySlip: true } }, '2027-01');
  assert.equal(typed['2027-01'].payYen, 45000); // a number typed in the money plan still wins
  assert.equal(typed['2027-01'].payFromSlip, false);
});

// ---------- "I used money" ----------
const S = { ...M, start: { month: '2030-01', emergency: 100000, buffer: 40000, nisa: 0, fun: 10000 }, months: {} };
const est1 = { '2030-01': { pay: 100000, allowance: 0 }, '2030-02': { pay: 100000, allowance: 0 }, '2030-03': { pay: 100000, allowance: 0 } };
const est = (m) => est1;

test('moneyNow: starting balances until a month is confirmed, then that month\'s result', () => {
  assert.deepEqual(moneyNow(S, est), { lastConfirmed: '', balances: { emergency: 100000, buffer: 40000, nisa: 0, fun: 10000 } });
  const c = { ...S, months: { '2030-01': { confirmed: true, payUsed: 100000, allowanceUsed: 0 } } };
  const now = moneyNow(c, est);
  assert.equal(now.lastConfirmed, '2030-01');
  assert.deepEqual(now.balances, planChain(c, c.months, est1, '2030-01')['2030-01'].after);
});

test('addSpend lowers that pot now and in the next plan, and leaves the others alone', () => {
  const r = addSpend(S, { pot: 'buffer', amount: 15000, note: 'bike' }, est, { id: 'a', at: 5, date: '2030-01-10' });
  assert.equal(r.error, undefined);
  assert.deepEqual(moneyNow(r.money, est).balances, { emergency: 100000, buffer: 25000, nisa: 0, fun: 10000 });
  assert.equal(planChain(r.money, {}, est1, '2030-01')['2030-01'].balancesBefore.buffer, 25000);
  assert.deepEqual(S.spends, []);
});

test('money used after a confirmed month comes off that month\'s result and carries on', () => {
  const c = { ...S, months: { '2030-01': { confirmed: true, payUsed: 100000, allowanceUsed: 0 } } };
  const before = moneyNow(c, est).balances;
  const m = addSpend(c, { pot: 'buffer', amount: 1234 }, est, { id: 'a', at: 5, date: '2030-01-10' }).money;
  const chain = planChain(m, m.months, est1, '2030-02');
  assert.equal(chain['2030-01'].after.buffer, before.buffer - 1234);
  assert.equal(chain['2030-01'].used.buffer, 1234);
  assert.equal(chain['2030-02'].balancesBefore.buffer, before.buffer - 1234);
  // un-confirming January keeps the spend counted
  assert.equal(moneyNow({ ...m, months: {} }, est).balances.buffer, 40000 - 1234);
});

test('addSpend refuses bad amounts, unknown pots and more than the pot holds', () => {
  const meta = { id: 'a', at: 5, date: '2030-01-10' };
  for (const amount of [0, -5, NaN, 1.5]) assert.equal(addSpend(S, { pot: 'buffer', amount }, est, meta).error, 'amount');
  assert.equal(addSpend(S, { pot: 'food', amount: 100 }, est, meta).error, 'pot');
  assert.equal(addSpend(S, { pot: 'buffer', amount: 40001 }, est, meta).error, 'short');
  assert.ok(addSpend(S, { pot: 'buffer', amount: 40000 }, est, meta).money);
});

test('typing new starting balances does not subtract older spends again', () => {
  const m = addSpend(S, { pot: 'buffer', amount: 15000 }, est, { id: 'a', at: 5, date: '2030-01-10' }).money;
  const reset = { ...m, start: { month: '2030-02', emergency: 1000, buffer: 25000, nisa: 0, fun: 0, at: 9 } };
  assert.equal(moneyNow(reset, est).balances.buffer, 25000);
  assert.equal(activeSpends(reset).length, 0);
});

test('withMoneyDefaults keeps good spends and drops junk', () => {
  const good = { id: 'a', at: 5, date: '2030-01-10', pot: 'buffer', amount: 100, note: '', after: '' };
  assert.deepEqual(withMoneyDefaults({ spends: [good, null, { ...good, pot: 'x' }, { ...good, amount: '9' }, 3] }).spends, [good]);
  assert.deepEqual(withMoneyDefaults({ spends: 'no' }).spends, []);
  assert.equal(withMoneyDefaults({ start: { ...S.start, at: 9 } }).start.at, 9);
});

test('fixBalances: "already moved?" decides where the plan continues', () => {
  const vals = { emergency: 1, buffer: 2, nisa: 3, fun: 4 };
  const c = { ...S, months: { '2030-01': { confirmed: true, payUsed: 100000, allowanceUsed: 0 } } };
  const yes = fixBalances(c, vals, { today: '2030-01-10', moved: true, at: 9 });
  assert.equal(yes.start.month, '2030-02');
  assert.deepEqual(moneyNow(yes, est).balances, vals);
  const no = fixBalances(c, vals, { today: '2029-12-26', moved: false, at: 9 });
  assert.equal(no.start.month, '2030-01');
  assert.equal(no.months['2030-01'].confirmed, undefined);
  assert.deepEqual(moneyNow(no, est).balances, vals);
});

// ---------- which bank, how much cash ----------
const month1 = (over) => planMonth(base({ balances: { emergency: 300000, buffer: 0, nisa: 0, fun: 0 }, ...over }));
const flow = (over) => moveSteps(month1(over), M.fixedCosts);

test('payHow: rent is transferred, phone and internet are automatic, the rest is cash, and a choice wins', () => {
  assert.deepEqual(M.fixedCosts.map(payHow), ['transfer', 'cash', 'auto', 'cash']);
  assert.equal(payHow({ name: 'Electricity', how: 'auto' }), 'auto');
  assert.equal(payHow({ name: 'x', how: 'nonsense' }), 'cash');
});

test('moveSteps: small pay — all of the allowance is pulled and part goes into the pay bank', () => {
  const p = month1({ payYen: 45900, allowanceYen: 70200 }), s = moveSteps(p, M.fixedCosts);
  assert.equal(s.pullAllowance, 70000);
  const spare = 70000 - p.final.food - p.final.fun;
  assert.ok(spare > 0 && spare % 10000); // 70k comes out as 10k notes only, so a whole note more goes in
  assert.equal(s.deposit, Math.ceil(spare / 10000) * 10000);
  assert.equal(s.extra, s.deposit - spare);
  assert.equal(s.pullPay, 3000 + s.extra); // the two bills paid in cash, and the change comes back
  assert.deepEqual(s.transfers, [{ key: 'Rent', name: 'Rent', amount: 30050 }, { key: 'nisa', name: 'NISA', amount: p.final.nisa }]);
  assert.deepEqual(s.auto.map(f => f.name), ['Phone']);
});

test('moveSteps: high pay — nothing to deposit, the extra for food and fun is pulled from the pay bank', () => {
  const p = month1({ payYen: 150000, allowanceYen: 40000 }), s = moveSteps(p, M.fixedCosts);
  assert.equal(s.deposit, 0);
  assert.equal(s.pullPay, 3000 + p.final.food + p.final.fun - 40000);
});

test('moveSteps: the pay bank and the cash always come out exactly right', () => {
  for (const payYen of [0, 20000, 50000, 80000, 200000]) for (const allowanceYen of [40000, 60000, 90000]) for (const foodLeft of [0, 4000]) for (const emergency of [0, 300000]) {
    const p = planMonth(base({ payYen, allowanceYen, foodLeft, balances: { emergency, buffer: 0, nisa: 0, fun: 0 } }));
    const s = moveSteps(p, M.fixedCosts);
    const bank = floorK(payYen) + s.deposit - s.pullPay - s.transfers.reduce((t, x) => t + floorK(x.amount), 0) - s.auto.reduce((t, x) => t + floorK(x.amount), 0);
    assert.equal(bank, p.final.buffer + p.final.emergency);
    assert.equal(s.pullAllowance + p.leftovers - s.deposit + s.pullPay, s.keep.reduce((t, x) => t + x.amount, 0));
  }
});

test('moveSteps: the cash to put in can always be made from the 10k and 1k notes the ATM gave', () => {
  let rounded = 0, exact = 0;
  for (let allowanceYen = 30000; allowanceYen <= 99000; allowanceYen += 1000) for (const payYen of [0, 20000, 50000, 80000]) for (const foodLeft of [0, 4000]) {
    const s = flow({ payYen, allowanceYen, foodLeft });
    assert.ok([s.pullAllowance, s.deposit, s.pullPay].every(x => x % 1000 === 0));
    if (!s.deposit) { assert.equal(s.extra, 0); continue; }
    if (s.deposit <= allowanceYen) assert.ok(s.deposit % 10000 <= allowanceYen % 10000, `${s.deposit} from ${allowanceYen}`);
    else assert.equal(s.extra, 0);
    if (s.extra) rounded++; else exact++;
    assert.ok(s.extra >= 0 && s.extra < 10000);
  }
  assert.ok(rounded && exact);
});
