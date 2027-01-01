// Monthly money plan: income → fixed costs → pots in whole thousands, with caps and
// overflow rules. Pure functions. The owner's real numbers are NOT in this public repo:
// they are imported once from a private settings file and then live in their account.

export const POTS = ['food', 'fun', 'emergency', 'nisa', 'buffer'];

// Neutral placeholders until the owner imports their settings file or edits them in ⚙.
export const DEFAULT_MONEY = {
  allowanceIdr: 0,
  fixedCosts: [],
  split: {
    normal: { food: 50, fun: 10, emergency: 20, nisa: 15, buffer: 5 },
    tight: { food: 60, fun: 5, emergency: 30, nisa: 0, buffer: 5 },
  },
  tightBelow: 0,
  caps: { emergency: 300000, buffer: 50000 },
  bufferOverflow: { emergency: 50, nisa: 50 },
  emergencyOverflow: { nisa: 50, fun: 50 },
  accounts: { food: 'Cash', fun: 'Cash', emergency: 'Savings', nisa: 'Investment account', buffer: 'Savings' },
  banks: { pay: '', allowance: '' }, // the owner's names for the two banks
  transferInfo: {}, // {cost name or 'nisa': the owner's own note on where to transfer it}
  start: null, // {month:'YYYY-MM', emergency, buffer, nisa, fun, at?: ms when typed in}
  months: {},  // {'YYYY-MM': {payActual?, allowanceActual?, foodLeft?, utilLeft?, funLeft?, confirmed?, payUsed?, allowanceUsed?, moved?: {step: true}}}
  spends: [],  // money used from a saved pot: {id, at (ms), date, pot, amount, note, after: last confirmed month then, or ''}
};
export const SAVED_POTS = ['buffer', 'emergency', 'fun', 'nisa']; // pots that keep a balance

export const floorK = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n / 1000) * 1000 : 0);

// Split a whole-thousand total by percentages into whole thousands that add up exactly:
// each pot rounded to the nearest ¥1,000, and the difference goes to NISA (or, when NISA
// gets 0% as in a tight month, to the emergency fund) — as on the user's own sheet.
export function splitK(total, pct) {
  const units = Math.round(total / 1000);
  const out = Object.fromEntries(POTS.map(k => [k, Math.round((units * (pct[k] || 0)) / 100)]));
  const diff = units - Object.values(out).reduce((a, b) => a + b, 0);
  const sink = (pct.nisa || 0) > 0 ? 'nisa' : 'emergency';
  out[sink] = Math.max(0, out[sink] + diff);
  for (const k of POTS) out[k] *= 1000;
  return out;
}

// Split an overflow: first share rounded down to ¥1,000, the second gets the rest.
const splitOverflow = (amount, firstPct) => {
  const first = floorK((amount * firstPct) / 100);
  return [first, amount - first];
};

export function planMonth({ payYen, allowanceYen, foodLeft = 0, utilLeft = 0, funLeft = 0, funUsed = 0, balances, settings }) {
  const s = settings;
  const incomeK = floorK(payYen) + floorK(allowanceYen);
  const fixedK = s.fixedCosts.reduce((t, f) => t + floorK(f.amount), 0);
  const remaining = Math.max(0, incomeK - fixedK);
  const tight = incomeK < s.tightBelow;
  const alloc = splitK(remaining, tight ? s.split.tight : s.split.normal);
  const leftovers = floorK(foodLeft) + floorK(utilLeft);

  // Buffer first (its overflow can feed the emergency fund), then the emergency fund.
  const bufferIn = alloc.buffer + leftovers;
  const bufferExcess = Math.max(0, balances.buffer + bufferIn - s.caps.buffer);
  const toE = Math.min(bufferExcess, bufferIn);
  const [bufferToEmergency, bufferToNisa] = splitOverflow(toE, s.bufferOverflow.emergency);

  const emergencyIn = alloc.emergency + bufferToEmergency;
  const emergencyExcess = Math.min(emergencyIn, Math.max(0, balances.emergency + emergencyIn - s.caps.emergency));
  const [emergencyToNisa, emergencyToFun] = splitOverflow(emergencyExcess, s.emergencyOverflow.nisa);

  const final = {
    food: alloc.food,
    fun: alloc.fun + emergencyToFun,
    emergency: emergencyIn - emergencyExcess,
    nisa: alloc.nisa + bufferToNisa + emergencyToNisa,
    buffer: bufferIn - toE,
  };
  const after = {
    emergency: balances.emergency + final.emergency,
    buffer: balances.buffer + final.buffer,
    nisa: balances.nisa + final.nisa,
    fun: Math.max(0, balances.fun + floorK(funLeft) - (Number(funUsed) > 0 ? Number(funUsed) : 0)),
  };
  return {
    payK: floorK(payYen), allowanceK: floorK(allowanceYen), incomeK, fixedK, remaining, tight, alloc, leftovers,
    overflow: { bufferToEmergency, bufferToNisa, emergencyToNisa, emergencyToFun },
    final, after,
    warning: incomeK < fixedK ? `Income is ¥${(fixedK - incomeK).toLocaleString('en-US')} short of fixed costs.` : null,
  };
}

// How a fixed cost is paid: by transfer, taken from the bank automatically, or in cash.
export const HOWS = ['transfer', 'auto', 'cash'];
export const payHow = (f) => (HOWS.includes(f.how) ? f.how : /rent/i.test(f.name) ? 'transfer' : /phone|internet/i.test(f.name) ? 'auto' : 'cash');

// What to do at the banks. Work pay and allowance arrive in different banks. The whole
// allowance is pulled as cash; food and fun stay cash, and the rest goes into the pay bank,
// which pays the transfers and automatic bills and keeps the buffer and emergency money.
export function moveSteps(plan, fixedCosts) {
  const by = (how) => fixedCosts.filter(f => payHow(f) === how && f.amount > 0);
  const bills = by('cash').map(f => ({ name: f.name, amount: floorK(f.amount) }));
  const spare = plan.allowanceK + plan.leftovers - plan.final.food - plan.final.fun;
  // ATMs give 10k and 1k notes. If there aren't enough 1k notes to put in the exact amount,
  // put in one more 10k note and take the difference back out of the pay bank.
  const noChange = spare > 0 && spare <= plan.allowanceK && spare % 10000 > plan.allowanceK % 10000;
  const extra = noChange ? 10000 - spare % 10000 : 0;
  return {
    pullAllowance: plan.allowanceK,
    deposit: Math.max(0, spare) + extra,
    extra,
    pullPay: bills.reduce((t, b) => t + b.amount, 0) + Math.max(0, -spare) + extra,
    transfers: [...by('transfer').map(f => ({ key: f.name, name: f.name, amount: f.amount })),
      ...(plan.final.nisa ? [{ key: 'nisa', name: 'NISA', amount: plan.final.nisa }] : [])],
    auto: by('auto'),
    keep: [{ name: 'Food', amount: plan.final.food }, { name: 'Fun', amount: plan.final.fun }, ...bills].filter(x => x.amount),
  };
}

export const nextMonth = (m) => {
  const [y, mo] = m.split('-').map(Number);
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`;
};
export const prevMonth = (m) => {
  const [y, mo] = m.split('-').map(Number);
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`;
};

// Money used since the starting balances were typed in (older uses are already in those numbers).
export const activeSpends = (money) => (money.spends || []).filter(s => !(money.start?.at >= s.at));

// Plans from the start month up to `until`, each month starting from the previous month's balances.
// estimates: {'YYYY-MM': {pay, allowance, paySlip?}} used when no actual number was entered.
export function planChain(money, months, estimates, until) {
  const out = {};
  if (!money.start || !/^\d{4}-\d{2}$/.test(money.start.month) || until < money.start.month) return out;
  let bal = {
    emergency: Number(money.start.emergency) || 0, buffer: Number(money.start.buffer) || 0,
    nisa: Number(money.start.nisa) || 0, fun: Number(money.start.fun) || 0,
  };
  const spends = activeSpends(money);
  const take = (from, list) => {
    const b = { ...from };
    for (const s of list) b[s.pot] = Math.max(0, b[s.pot] - s.amount);
    return b;
  };
  bal = take(bal, spends.filter(s => s.after < money.start.month));
  for (let m = money.start.month; m <= until; m = nextMonth(m)) {
    const rec = months[m] || {};
    const est = estimates[m] || {};
    const pick = (used, actual, estimate) => (rec.confirmed && Number.isFinite(used) ? [used, false]
      : Number.isFinite(actual) ? [actual, false] : [Number(estimate) || 0, true]);
    // A typed-in payslip counts as an actual number, not an estimate.
    const [payYen, payIsEstimate0] = pick(rec.payUsed, rec.payActual, est.pay);
    const payFromSlip = payIsEstimate0 && !!est.paySlip;
    const payIsEstimate = payIsEstimate0 && !payFromSlip;
    const [allowanceYen, allowanceIsEstimate] = pick(rec.allowanceUsed, rec.allowanceActual, est.allowance);
    const plan = planMonth({ payYen, allowanceYen, foodLeft: rec.foodLeft, utilLeft: rec.utilLeft, funLeft: rec.funLeft, funUsed: rec.funUsed, balances: bal, settings: money });
    const here = spends.filter(s => s.after === m);
    plan.after = take(plan.after, here);
    const used = Object.fromEntries(SAVED_POTS.map(p => [p, here.reduce((t, s) => t + (s.pot === p ? s.amount : 0), 0)]));
    out[m] = { ...plan, used, month: m, payYen, allowanceYen, payIsEstimate, payFromSlip, allowanceIsEstimate, confirmed: !!rec.confirmed, balancesBefore: bal };
    bal = plan.after;
  }
  return out;
}

// What each saved pot holds right now: the last confirmed month's result (or the starting
// balances) minus everything used. estimatesUntil(month) gives planChain's estimates.
export function moneyNow(money, estimatesUntil) {
  const { month, ...st } = money.start;
  const confirmed = Object.keys(money.months).filter(m => m >= month && money.months[m]?.confirmed).sort();
  const last = confirmed[confirmed.length - 1] || '';
  const base = last ? planChain(money, money.months, estimatesUntil(last), last)[last].after : st;
  const later = activeSpends(money).filter(s => !last || s.after > last);
  const balances = {};
  for (const p of ['emergency', 'buffer', 'nisa', 'fun']) {
    balances[p] = Math.max(0, (Number(base[p]) || 0) - later.reduce((t, s) => t + (s.pot === p ? s.amount : 0), 0));
  }
  return { lastConfirmed: last, balances };
}

// Type in what you really have. moved = this plan month's money is already in those numbers,
// so the plan continues from the month after it.
export function fixBalances(money, vals, { today, moved, at }) {
  const now = planMonthFor(today), month = moved ? nextMonth(now) : now;
  const months = Object.fromEntries(Object.entries(money.months).map(([m, r]) => {
    if (m < month) return [m, r];
    const { confirmed, payUsed, allowanceUsed, ...rest } = r;
    return [m, rest];
  }));
  return { ...money, months, start: { month, ...vals, at } };
}

// Record money used from a pot. Returns {money} or {error: 'pot' | 'amount' | 'short'}.
export function addSpend(money, { pot, amount, note = '' }, estimatesUntil, { id, at, date }) {
  if (!SAVED_POTS.includes(pot)) return { error: 'pot' };
  if (!Number.isInteger(amount) || amount <= 0) return { error: 'amount' };
  const now = moneyNow(money, estimatesUntil);
  if (amount > now.balances[pot]) return { error: 'short' };
  const spend = { id, at, date, pot, amount, note: String(note).trim(), after: now.lastConfirmed };
  return { money: { ...money, spends: [...(money.spends || []), spend] } };
}

// Around the 25th you plan next month; early in the month you look at the current one.
export const planMonthFor = (today) => (Number(today.slice(8, 10)) >= 15 ? nextMonth(today.slice(0, 7)) : today.slice(0, 7));
// Plan month M is paid on the 25th of M−1 for work done in M−2.
export const workMonthFor = (planMonth) => prevMonth(prevMonth(planMonth));
