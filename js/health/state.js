// Health data: one "main" record (settings, plan, own recipes) and one small record per day.
// Pure: cleans untrusted data and maps it to one Firestore document per day.
import { parseDate } from '../pay.js';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[\w-]{1,64}$/;
const time = (x) => (typeof x === 'string' && TIME.test(x) ? x : null);
const str = (x, n = 80) => (typeof x === 'string' ? x.trim().slice(0, n) : '');
const num = (x, lo, hi) => (Number.isFinite(x) && x >= lo && x <= hi ? x : null);
const isDate = (d) => DATE.test(d) && !isNaN(parseDate(d)) && parseDate(d).toISOString().startsWith(d);
const lines = (x) => (Array.isArray(x) ? x.map(l => str(l, 300)).filter(Boolean).slice(0, 60) : []);

// Recipes that were replaced: a plan made before still works.
const REPLACED = { 'natto-egg-rice': 'tuna-egg-rice', 'pork-kimchi-udon': 'pork-yaki-udon', 'kimchi-tofu-soup': 'niku-dofu' };

export const emptyHealth = () => ({
  main: { started: false, wake: '07:45', sleepMin: 450, profile: {}, hidden: [], own: [], plan: {}, got: {} },
  days: {},
});

function cleanProfile(p) {
  const s = isObj(p) ? p : {}, out = {};
  for (const [k, lo, hi] of [['height', 100, 250], ['weight', 30, 300], ['born', 1900, 2100]]) { const v = num(s[k], lo, hi); if (v !== null) out[k] = v; }
  if (['m', 'f'].includes(s.sex)) out.sex = s.sex;
  if (s.goal === 'lose') out.goal = 'lose';
  return out;
}

export function cleanOwn(r) {
  if (!isObj(r) || !ID.test(r.id ?? '') || !String(r.id).startsWith('own-') || !str(r.name)) return null;
  return {
    id: r.id, name: str(r.name), min: num(r.min, 1, 600) ?? 20, kcal: num(r.kcal, 0, 5000), p: num(r.p, 0, 500) ?? 0, v: num(r.v, 0, 20) ?? 0,
    lines: lines(r.lines), steps: lines(r.steps), link: /^https?:\/\//i.test(r.link ?? '') ? str(r.link, 500) : '',
  };
}

function cleanDay(d) {
  if (!isObj(d)) return null;
  const out = {};
  for (const k of ['bed', 'asleep', 'up']) if (time(d[k])) out[k] = d[k];
  if ([1, 2, 3, 4, 5].includes(d.feel)) out.feel = d.feel;
  for (const k of ['bike', 'noStaff', 'halfRice', 'noMorning']) if (d[k] === true) out[k] = true;
  const meals = (Array.isArray(d.meals) ? d.meals : []).filter(m => isObj(m) && ID.test(m.id ?? '') && str(m.n))
    .map(m => ({ id: m.id, n: str(m.n), kcal: num(m.kcal, 0, 9999), p: num(m.p, 0, 999) ?? 0, v: num(m.v, 0, 50) ?? 0, ...(ID.test(m.r ?? '') ? { r: m.r } : {}) }));
  if (meals.length) out.meals = meals;
  const prep = (Array.isArray(d.prep) ? d.prep : []).filter(x => typeof x === 'string' && ID.test(x));
  if (prep.length) out.prep = prep;
  return Object.keys(out).length ? out : null;
}

export function cleanHealth(raw) {
  const src = isObj(raw) ? raw : {}, m = isObj(src.main) ? src.main : {}, base = emptyHealth();
  const main = {
    started: m.started === true, wake: time(m.wake) ?? base.main.wake, sleepMin: num(m.sleepMin, 360, 600) ?? base.main.sleepMin,
    profile: cleanProfile(m.profile),
    hidden: (Array.isArray(m.hidden) ? m.hidden : []).filter(x => typeof x === 'string' && ID.test(x) && !REPLACED[x]),
    own: (Array.isArray(m.own) ? m.own : []).map(cleanOwn).filter(Boolean),
    plan: {}, got: {},
  };
  for (const [d, x] of Object.entries(isObj(m.plan) ? m.plan : {})) {
    if (isDate(d) && isObj(x) && ['cook', 'left', 'staff', 'none'].includes(x.t)) main.plan[d] = { t: x.t, ...(ID.test(x.r ?? '') ? { r: REPLACED[x.r] ?? x.r } : {}) };
  }
  for (const [k, v] of Object.entries(isObj(m.got) ? m.got : {})) if (v === true) main.got[k.slice(0, 300)] = true;
  const pd = m.period; // the dates of the current dinner plan
  if (isObj(pd) && isDate(pd.from) && Number.isInteger(pd.days) && pd.days >= 1 && pd.days <= 35) main.period = { from: pd.from, days: pd.days, ...(pd.half === true ? { half: true } : {}) };
  if (isObj(m.morning)) main.morning = Object.fromEntries(Object.entries(m.morning).filter(([d, x]) => isDate(d) && typeof x === 'string' && ID.test(x)).map(([d, x]) => [d, REPLACED[x] ?? x]));
  if (isObj(m.have) && isDate(m.have.d) && Array.isArray(m.have.ids)) main.have = { d: m.have.d, ids: m.have.ids.filter(x => typeof x === 'string' && ID.test(x)) }; // food left at home
  if (isObj(m.rooms)) main.rooms = Object.fromEntries(Object.entries(m.rooms).filter(([d, x]) => isDate(d) && num(x, 0, 60) !== null)); // cooking time each day had when it was planned
  if (Array.isArray(m.changed)) main.changed = m.changed.filter(d => typeof d === 'string' && isDate(d));
  if (Array.isArray(m.spare)) main.spare = m.spare.filter(x => typeof x === 'string' && ID.test(x)).slice(0, 30);
  const days = {};
  for (const [d, x] of Object.entries(isObj(src.days) ? src.days : {})) { const c = isDate(d) ? cleanDay(x) : null; if (c) days[d] = c; }
  return { main, days };
}

// `got` is stored as a list: shopping lines can hold characters a field name can't.
export function healthDocs(h) {
  const out = { main: { ...h.main, got: Object.keys(h.main.got) } };
  for (const [d, x] of Object.entries(h.days)) out[`d-${d}`] = x;
  return out;
}
export function healthFromDocs(docs) {
  const src = isObj(docs) ? docs : {}, days = {};
  for (const [id, d] of Object.entries(src)) if (id.startsWith('d-')) days[id.slice(2)] = d;
  const m = isObj(src.main) ? src.main : {};
  return cleanHealth({ main: { ...m, got: Object.fromEntries((Array.isArray(m.got) ? m.got : []).map(k => [String(k), true])) }, days });
}
