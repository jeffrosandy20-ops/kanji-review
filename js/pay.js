// Shift pay, weekly hours, monthly totals and the yearly income tracker.
// Shifts: {date:'YYYY-MM-DD', start:'HH:MM', end:'HH:MM', ate:boolean}. Pure functions.

export const DEFAULT_SETTINGS = {
  job: {
    name: 'Work',
    businessStart: '11:30',
    businessEnd: '20:30',
    rates: [{ from: '2000-01-01', business: 1160, prep: 1122 }],
    breakAfterMin: 420,
    breakMin: 45,
    transport: 460,
    meal: 300,
    payday: 25,
  },
  limits: { main: 1080000, secondary: 1100000 },
  weeklyCapHours: 28,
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
  return { business: r.business, prep: r.prep };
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
  const meal = shift.ate === false ? 0 : job.meal;
  return {
    onSiteMin, prepMin, businessMin, breakMin, paidMin: prepMin + businessMin,
    wage, transport, meal, net: wage + transport - meal,
  };
}

export function weekHours(shifts, job, date) {
  const mon = mondayOf(date), sun = addDays(mon, 6);
  const min = shifts.filter(s => s.date >= mon && s.date <= sun).reduce((t, s) => t + shiftPay(s, job).paidMin, 0);
  return min / 60;
}

export function paydayFor(month, job) {
  const [y, m] = month.split('-').map(Number);
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  return `${ny}-${String(nm).padStart(2, '0')}-${String(job.payday).padStart(2, '0')}`;
}

export function monthSummary(shifts, job, month) {
  const sum = { shifts: 0, paidMin: 0, wage: 0, transport: 0, meal: 0, net: 0, payday: paydayFor(month, job) };
  for (const s of shifts) {
    if (!s.date.startsWith(month + '-')) continue;
    const p = shiftPay(s, job);
    sum.shifts++;
    sum.paidMin += p.paidMin; sum.wage += p.wage; sum.transport += p.transport; sum.meal += p.meal; sum.net += p.net;
  }
  return sum;
}
