// Shift pay, weekly hours, monthly totals and the yearly income tracker.
// Shifts: {date:'YYYY-MM-DD', start:'HH:MM', end:'HH:MM', ate:boolean}. Pure functions.

export const DEFAULT_SETTINGS = {
  job: {
    name: 'Work',
    businessStart: '11:30',
    businessEnd: '20:30',
    rates: [{ from: '2000-01-01', business: 1160, prep: 1122 }],
    breakAfterMin: 405,
    breakMin: 45,
    transport: 460,
    meal: 300,
    payday: 25,
  },
  limits: { main: 1080000, secondary: 1100000 },
  weeklyCapHours: 28,
  otherJobs: [],
  slips: {},
};

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// Dates as UTC midnight so weekday/day arithmetic never depends on the device time zone.
export const parseDate = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day));
};
export const fmtDate = (dt) => dt.toISOString().slice(0, 10);
export const addDays = (d, n) => fmtDate(new Date(parseDate(d).getTime() + n * 864e5));
export const mondayOf = (d) => addDays(d, -((parseDate(d).getUTCDay() + 6) % 7));

export function rateFor(job, date) {
  const rates = [...job.rates].sort((a, b) => a.from.localeCompare(b.from));
  let r = rates[0];
  for (const x of rates) if (x.from <= date) r = x;
  // A rate row may also carry the meal price from that date (まかない went ¥250 → ¥300).
  let meal = job.meal;
  for (const x of rates) if (x.from <= date && Number.isFinite(x.meal)) meal = x.meal;
  return { business: r.business, prep: r.prep, meal };
}

const overlap = (a1, a2, b1, b2) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));

export function shiftPay(shift, job) {
  const s = toMin(shift.start), e = toMin(shift.end);
  const onSiteMin = Math.max(0, e - s);
  let businessMin = overlap(s, e, toMin(job.businessStart), toMin(job.businessEnd));
  let prepMin = onSiteMin - businessMin;
  const breakMin = onSiteMin >= job.breakAfterMin ? Math.min(job.breakMin, onSiteMin) : 0;
  // The break is usually mid-service, so it comes out of business minutes first.
  const fromBusiness = Math.min(breakMin, businessMin);
  businessMin -= fromBusiness;
  prepMin -= breakMin - fromBusiness;
  const rate = rateFor(job, shift.date);
  const wage = Math.round((prepMin * rate.prep + businessMin * rate.business) / 60);
  const transport = onSiteMin > 0 ? job.transport : 0;
  const meal = shift.ate === false ? 0 : rate.meal;
  return {
    onSiteMin, prepMin, businessMin, breakMin, paidMin: prepMin + businessMin,
    wage, transport, meal, net: wage + transport - meal,
  };
}

// Extra jobs paid one flat hourly rate (no 営業/仕込み split): settings.otherJobs.
// A work shift belongs to job shift.job (an otherJobs id), or to the main job when unset.
export function flatJob(o) {
  return {
    id: o.id, name: o.name, flat: true, businessStart: '00:00', businessEnd: '24:00',
    rates: [{ from: '2000-01-01', business: o.rate, prep: o.rate }],
    breakAfterMin: o.breakAfterMin, breakMin: o.breakMin, transport: o.transport, meal: o.meal, payday: o.payday,
  };
}
export function jobFor(settings, id) {
  const o = id && (settings.otherJobs || []).find(x => x.id === id);
  return o ? flatJob(o) : settings.job;
}
// Functions below take either one job object or the whole settings (then each shift uses its own job).
const isSettings = (x) => !!(x && x.job && typeof x.job === 'object' && x.limits);
const resolver = (src) => isSettings(src) ? (s) => jobFor(src, s.job) : () => src;
export const jobKey = (s) => s.job || 'main';

export function weekHours(shifts, src, date) {
  const mon = mondayOf(date), sun = addDays(mon, 6), jobOf = resolver(src);
  const min = shifts.filter(s => s.date >= mon && s.date <= sun).reduce((t, s) => t + shiftPay(s, jobOf(s)).paidMin, 0);
  return min / 60;
}

export function paydayFor(month, job) {
  const [y, m] = month.split('-').map(Number);
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  const d = `${ny}-${String(nm).padStart(2, '0')}-${String(job.payday).padStart(2, '0')}`;
  // On a weekend, pay comes the Friday before.
  const dow = parseDate(d).getUTCDay();
  return dow === 6 ? addDays(d, -1) : dow === 0 ? addDays(d, -2) : d;
}

// What a payslip says for one work month (typed in by hand). All yen except hours/days.
// taxable = base + extra (調整手当, 特別休日手当, ヘルプ, 紹介料 …); net = 差引支給額.
export function slipTotals(slip) {
  const taxable = slip.base + slip.extra;
  const expectedNet = taxable + slip.transport - slip.meal;
  return { taxable, expectedNet, otherDeductions: expectedNet - slip.net };
}

// Transport is paid once per day per job: a later shift the same day (e.g. dinner after
// lunch) gets none. Meals still count per shift.
export function laterSameDay(s, shifts) {
  return shifts.some(o => o !== s && o.date === s.date && jobKey(o) === jobKey(s) && (o.start < s.start || (o.start === s.start && shifts.indexOf(o) < shifts.indexOf(s))));
}
export function dayPay(s, shifts, job) {
  const p = shiftPay(s, job);
  return laterSameDay(s, shifts) ? { ...p, transport: 0, net: p.net - p.transport } : p;
}

// With settings: jobId limits it to one job ('main' or an otherJobs id); without, all jobs.
export function monthSummary(shifts, src, month, jobId) {
  const jobOf = resolver(src);
  const payJob = isSettings(src) ? jobFor(src, jobId === 'main' ? null : jobId) : src;
  const sum = { shifts: 0, days: 0, businessMin: 0, prepMin: 0, paidMin: 0, wage: 0, transport: 0, meal: 0, net: 0, payday: paydayFor(month, payJob) };
  for (const s of shifts) {
    if (!s.date.startsWith(month + '-')) continue;
    if (jobId && jobKey(s) !== jobId) continue;
    const p = dayPay(s, shifts, jobOf(s));
    sum.shifts++;
    if (!laterSameDay(s, shifts)) sum.days++;
    sum.businessMin += p.businessMin; sum.prepMin += p.prepMin;
    sum.paidMin += p.paidMin; sum.wage += p.wage; sum.transport += p.transport; sum.meal += p.meal; sum.net += p.net;
  }
  return sum;
}

const monthList = (year) => {
  const out = [`${year - 1}-12`];
  for (let m = 1; m <= 11; m++) out.push(`${year}-${String(m).padStart(2, '0')}`);
  return out;
};

// Income for the tax year counts by PAYDAY: year Y = work from Dec (Y-1) to Nov (Y).
// Wages only — transport and meals are left out.
export function yearTracker(shifts, settings, year, today) {
  const job = settings.job, main = settings.limits.main;
  const months = monthList(year);
  const first = `${months[0]}-01`, last = `${year}-11-30`;
  const todayMonth = today.slice(0, 7);
  let earned = 0, scheduled = 0;
  const byMonth = Object.fromEntries(months.map(m => [m, { wage: 0, count: 0, slip: false }]));
  // A month with a payslip uses the slip's taxable pay for the main job instead of the calendar.
  const slips = settings.slips || {};
  for (const m of months) {
    if (!slips[m]) continue;
    const t = slipTotals(slips[m]).taxable;
    Object.assign(byMonth[m], { wage: t, count: 1, slip: true });
    earned += t;
  }
  for (const s of shifts) {
    if (s.date < first || s.date > last) continue;
    if (!s.job && byMonth[s.date.slice(0, 7)].slip) continue;
    const wage = shiftPay(s, jobFor(settings, s.job)).wage;
    const bm = byMonth[s.date.slice(0, 7)];
    bm.wage += wage; bm.count++;
    if (s.date <= today) earned += wage; else scheduled += wage;
  }
  const done = months.filter(m => m < todayMonth && byMonth[m].count);
  const avg = done.length ? done.reduce((t, m) => t + byMonth[m].wage, 0) / done.length : 0;
  const emptyFuture = months.filter(m => m > todayMonth && !byMonth[m].count).length;
  const forecast = Math.round(earned + scheduled + avg * emptyFuture);
  const status = forecast > main ? 'over' : forecast >= main * 0.9 ? 'near' : 'ok';
  const from = today < first ? first : addDays(today, 1);
  const weeksLeft = from > last ? 0 : ((parseDate(last) - parseDate(from)) / 864e5 + 1) / 7;
  const budget = main - earned - scheduled;
  const hoursPerWeekLeft = weeksLeft > 0 && budget > 0
    ? Math.round((budget / rateFor(job, today).business / weeksLeft) * 10) / 10 : 0;
  return {
    year, earned, scheduled, forecast, left: main - forecast, status, hoursPerWeekLeft,
    months: months.map(m => ({ month: m, wage: byMonth[m].wage, slip: byMonth[m].slip, payday: paydayFor(m, job), done: m < todayMonth })),
  };
}
