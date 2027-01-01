// Health rules: sleep steps, daily needs, dinners that fit the schedule, shopping, weekly look.
// Pure. Clock times are minutes since midnight; `occ` = one day's events from the Schedule.
import { ING, RECIPES, STAFF_MEAL, STAFF_HALF, KEEP, FREEZE, CHOP } from './foods.js';
export { KEEP };
import { addDays, toMin, jobFor } from '../pay.js';

export const clock = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const hours = (min) => `${Math.floor(min / 60)} h ${String(Math.round(min) % 60).padStart(2, '0')} min`;
const avg = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
// Nights cross midnight, so they are compared as minutes since noon.
const sinceNoon = (min) => (min + 720) % 1440;

// ---------- sleep ----------
export const bedDate = (today, now) => (now >= 720 ? addDays(today, 1) : today);   // the morning a night belongs to
export const tonightDate = (today, now) => (now >= 300 ? addDays(today, 1) : today);
export const eatDate = (today, now) => (now < 240 ? addDays(today, -1) : today);

export function sleepMin(day) {
  const from = day?.asleep || day?.bed;
  if (!from || !day?.up) return null;
  const m = (toMin(day.up) - toMin(from) + 1440) % 1440;
  return m >= 60 && m <= 960 ? m : null;
}

export const fellAsleep = (bed, wait) => clock(toMin(bed) + wait);

const GET_READY = 75; // from waking up to a class or shift starting
export function wakePlan(occ, main) {
  const usual = toMin(main.wake);
  const first = [...occ].sort((a, b) => a.start.localeCompare(b.start))[0];
  return first && toMin(first.start) - GET_READY < usual ? { wake: Math.max(0, toMin(first.start) - GET_READY), why: first } : { wake: usual, why: null };
}

// Bedtime starts at 1:00. After 3 good nights out of the last 5 it moves 15 minutes earlier, until the goal.
// Late nights never move it. Only nights with a real "fell asleep" time count, not the bedtime button.
const FIRST_BED = sinceNoon(60), STEP = 15;
export const GOOD_NIGHTS = 3, LATE_OK = 20; // up to 20 minutes after bedtime is still a good night
function bedStep(h, before, goal) {
  let bed = Math.max(goal, FIRST_BED), last = [];
  for (const d of Object.keys(h.days).filter(d => d < before && h.days[d]?.asleep).sort()) {
    last = [...last, sinceNoon(toMin(h.days[d].asleep)) <= bed + LATE_OK].slice(-5);
    if (bed > goal && last.filter(Boolean).length >= GOOD_NIGHTS) { bed = Math.max(goal, bed - STEP); last = []; }
  }
  return { bed, good: last.filter(Boolean).length };
}

export function tonight(h, today, now, occ) {
  const date = tonightDate(today, now);
  const { wake, why } = wakePlan(occ, h.main);
  const goal = sinceNoon(toMin(h.main.wake) - h.main.sleepMin + 1440);
  const { bed, good } = bedStep(h, date, goal);
  const back = (x) => (x + 720) % 1440;
  return { date, wake, why, goal: back(goal), sleep: back(bed), ready: back(bed - 30), next: back(Math.max(goal, bed - STEP)), good, step: bed !== goal };
}

// ---------- food ----------
export function needs(p, year = new Date().getFullYear()) {
  if (!p?.height || !p?.weight || !p?.born) return null;
  const rest = 10 * p.weight + 6.25 * p.height - 5 * (year - p.born) + (p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78);
  const keep = Math.round(rest * 1.5 / 50) * 50; // biking most days
  const bmi = p.weight / (p.height / 100) ** 2;
  const lose = p.goal === 'lose' && bmi >= 21;
  return { kcal: lose ? Math.max(Math.ceil(rest / 50) * 50, keep - 300) : keep, p: Math.round(p.weight * 1.2 / 5) * 5, v: 5, lose };
}

export function staffMeals(occ, settings, day, now = 1440) {
  if (day?.noStaff) return [];
  return occ.filter(e => e.type === 'work' && e.ate !== false && jobFor(settings, e.job).meal > 0 && toMin(e.start) <= now).map(() => (day?.halfRice ? STAFF_HALF : STAFF_MEAL));
}

export function dayTotals(meals) {
  const t = { kcal: 0, p: 0, v: 0, unknown: 0 };
  for (const m of meals) { if (m.kcal === null || m.kcal === undefined) t.unknown++; else t.kcal += m.kcal; t.p += m.p || 0; t.v += m.v || 0; }
  return t;
}

// ---------- dinners ----------
export const allRecipes = (main) => [...RECIPES, ...main.own.map(r => ({ ...r, kind: 'main', serves: 1, ing: [], own: true }))];
export const recipe = (main, id) => allRecipes(main).find(r => r.id === id) || null;

export function dinnerRoom(occ, settings) {
  if (occ.some(e => e.type === 'work' && e.ate !== false && jobFor(settings, e.job).meal > 0 && toMin(e.end) > 1110)) return { staff: true, batch: false, min: 0 };
  const end = Math.max(0, ...occ.map(e => toMin(e.end)));
  return { staff: false, batch: end < 1020, min: end >= 1200 ? 10 : end >= 1110 ? 15 : end >= 1020 ? 20 : 60 };
}

const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const dinners = (main) => allRecipes(main).filter(r => r.kind !== 'breakfast' && !main.hidden.includes(r.id));

// Everything is bought at the start, so a recipe only fits while its ingredients still keep.
const dayNo = (from, d) => Math.round((Date.parse(d) - Date.parse(from)) / 864e5);
const keeps = (r, day) => r.ing.every(([id]) => (KEEP[id] ?? 99) >= day);
const inPlan = (h, d) => (h.main.period && d >= h.main.period.from ? dayNo(h.main.period.from, d) : 0);

// ---------- food left at home ----------
const fresh = (r) => r.ing.filter(([id]) => ING[id].section !== 'home'); // seasonings and rice are always there
const haveIds = (h, day) => (h.main.have && Math.abs(dayNo(h.main.have.d, day)) <= 5 ? h.main.have.ids : []);
export function useUp(h, today) {
  const have = new Set(haveIds(h, today));
  const list = have.size ? allRecipes(h.main).filter(r => !h.main.hidden.includes(r.id)).map(r => ({ r, use: fresh(r).filter(([id]) => have.has(id)), miss: fresh(r).filter(([id]) => !have.has(id)) }))
    .filter(x => x.use.length).sort((a, b) => a.miss.length - b.miss.length || b.use.length - a.use.length || a.r.min - b.r.min) : [];
  return { now: list.filter(x => !x.miss.length), almost: list.filter(x => x.miss.length === 1 || x.miss.length === 2) };
}
// Everything the last shopping trip was for: the likeliest things to have left.
export function lastTrip(h, today) {
  const p = h.main.period, end = p && p.from > today ? addDays(p.from, -1) : addDays(today, 2);
  const ids = [...Object.entries(h.main.plan).map(([d, x]) => [d, x.r]), ...Object.entries(h.main.morning || {})].filter(([d]) => d >= addDays(today, -21) && d <= end)
    .flatMap(([, id]) => { const r = recipe(h.main, id); return r ? fresh(r).map(([i]) => i) : []; });
  return [...new Set(ids)];
}

export function planWeek(h, from, occOf, settings, left = null, days = 7) {
  const last = {};
  for (const [d, x] of Object.entries(h.days)) for (const m of x?.meals || []) if (m.r && !(last[m.r] > d)) last[m.r] = d;
  const order = dinners(h.main).sort((a, b) => (last[a.id] || '').localeCompare(last[b.id] || '') || hash(from + a.id) - hash(from + b.id));
  const plan = {}, used = {}, batchDays = [], have = new Set(haveIds(h, from));
  let prev = null;
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), room = dinnerRoom(occOf(d), settings);
    if (room.staff) { plan[d] = { t: 'staff' }; prev = null; continue; }
    if (left && d <= left.until && left.n > 0 && (left.fresh || room.min <= 15)) { plan[d] = { t: 'left', r: left.r }; left.n--; left.fresh = false; continue; }
    const more = batchDays.filter(b => b > i - 7).length < 2; // big pots: two in any 7 days
    const can = order.filter(r => r.min <= room.min && keeps(r, i));
    const pick = (fits) => {
      const pool = room.batch && more && fits.some(r => r.kind === 'batch') ? fits.filter(r => r.kind === 'batch') : fits.filter(r => r.kind !== 'batch' || (r.mine && more)); // quick two-meal dinners fit busy days too
      return pool.find(x => !x.main || x.main !== prev) || pool[0];
    };
    // First days: whatever uses up the most food that is already at home.
    const score = (r) => { const f = fresh(r), n = f.filter(([id]) => have.has(id)).length; return n && 2 * n - (f.length - n); };
    const useFirst = i < 4 && have.size ? can.filter(r => !(r.id in used) && (r.kind !== 'batch' || more) && fresh(r).some(([id]) => have.has(id))).sort((a, b) => score(b) - score(a))[0] : null;
    // Something new if possible, otherwise the one cooked longest ago.
    const r = useFirst || pick(can.filter(r => !(r.id in used))) || can.filter(r => r.id in used && r.kind !== 'batch').sort((a, b) => used[a.id] - used[b.id])[0];
    if (!r) { plan[d] = { t: 'none' }; continue; }
    plan[d] = { t: 'cook', r: r.id }; used[r.id] = i; prev = r.main;
    for (const [id] of r.ing) have.delete(id);
    if (r.kind === 'batch') { batchDays.push(i); left = { r: r.id, n: r.serves - 1, until: addDays(d, 2), fresh: true }; }
  }
  return plan;
}

// Breakfasts (or snacks) for the same days, never eggs two days in a row.
const mornings = (h, day) => allRecipes(h.main).filter(r => r.kind === 'breakfast' && !h.main.hidden.includes(r.id) && keeps(r, day));
const eggy = (r) => !!r?.ing.some(([id]) => id === 'egg');
export function planMornings(h, { from, days }, occOf, start = from) {
  const out = {}, used = {}, have = new Set(haveIds(h, from)), n = (r) => fresh(r).filter(([id]) => have.has(id)).length;
  let prev = null;
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), early = occOf(d).some(e => toMin(e.start) < 630);
    if (d < start) continue;
    const can = mornings(h, i), quick = can.filter(r => r.min <= 5);
    const ring = (early && quick.length ? quick : can).sort((x, y) => (used[x.id] ?? -1) - (used[y.id] ?? -1) || hash(from + x.id) - hash(from + y.id));
    const ok = ring.filter(x => x.id !== prev?.id && !(eggy(x) && eggy(prev)));
    const r = (i < 4 && ok.filter(n).sort((x, y) => n(y) - n(x))[0]) || ok[0] || ring.find(x => x.id !== prev?.id) || ring[0];
    if (r) { out[d] = r.id; used[r.id] = i; prev = r; for (const [id] of r.ing) have.delete(id); }
  }
  return out;
}
export const addMornings = (h, today, occOf) => ({ ...h.main, morning: { ...h.main.morning, ...planMornings(h, h.main.period, occOf, today) } });
export function swapMorning(h, d) {
  const ring = mornings(h, inPlan(h, d)), at = ring.findIndex(r => r.id === h.main.morning?.[d]);
  return ring.length ? { ...h.main.morning, [d]: ring[(at + 1) % ring.length].id } : h.main.morning;
}

// Shopping happens around the 1st and the middle of the month, so those are the ready-made choices.
const halfEnd = (d) => (Number(d.slice(8)) <= 15 ? `${d.slice(0, 8)}15` : addDays(`${addDays(`${d.slice(0, 8)}28`, 4).slice(0, 8)}01`, -1));
const half = (from) => ({ from, days: dayNo(from, halfEnd(from)) + 1, half: true });
export const lastDay = (p) => addDays(p.from, p.days - 1);
export function periods(today) {
  const starts = /-(01|16)$/.test(today) ? today : addDays(halfEnd(today), 1), a = half(starts);
  return [a, half(addDays(lastDay(a), 1)), { from: today, days: 14 }];
}

// Food cooked in the last 2 days before a plan may still have portions left.
function leftBefore(h, from) {
  const plan = h.main.plan;
  let left = null;
  for (const d of [addDays(from, -2), addDays(from, -1)]) {
    const r = plan[d]?.t === 'cook' && recipe(h.main, plan[d].r);
    if (!r || r.kind !== 'batch') continue;
    const n = r.serves - 1 - Object.entries(plan).filter(([k, x]) => k > d && k < from && x.t === 'left' && x.r === r.id).length;
    if (n > 0) left = { r: r.id, n, until: addDays(d, 2), fresh: n === r.serves - 1 };
  }
  return left;
}

// A new plan for these dates. Dinners before them stay; anything later is replaced.
// Staples last through many plans, so their ticks stay. Fresh food is a new shopping trip each time.
const isStaple = (k) => k === 'salt' || k === 'pepper' || k === 'rice' || ING[k]?.section === 'home';
const stapleTicks = (got = {}) => Object.fromEntries(Object.entries(got).filter(([k]) => isStaple(k)));
export const shopStarted = (got) => Object.keys(got).some(k => !isStaple(k));

export function startPlan(h, period, occOf, settings) {
  const past = Object.fromEntries(Object.entries(h.main.plan).filter(([d]) => d < period.from));
  const plan = planWeek(h, period.from, occOf, settings, leftBefore(h, period.from), period.days);
  const near = (d) => d < period.from && d >= addDays(period.from, -21);
  const rooms = Object.fromEntries([...Object.entries(h.main.rooms || {}).filter(([d]) => near(d)), ...Object.keys(plan).map(d => [d, dinnerRoom(occOf(d), settings).min])]);
  const morning = { ...Object.fromEntries(Object.entries(h.main.morning || {}).filter(([d]) => d < period.from)), ...planMornings(h, period, occOf) };
  return { ...h.main, plan: { ...past, ...plan }, morning, period, rooms, changed: [], spare: [], got: stapleTicks(h.main.got) };
}

export function erasePlan(h, today) {
  const { period, rooms, changed, spare, ...main } = h.main;
  return { ...main, plan: Object.fromEntries(Object.entries(main.plan).filter(([d]) => d < today)), morning: Object.fromEntries(Object.entries(main.morning || {}).filter(([d]) => d < today)), got: stapleTicks(main.got) };
}

// Shifts and classes changed after planning: only the days whose cooking time changed are looked at again.
// Dinners that lose their day are used first for days that need one, so the shopping stays the same if it can.
export function fitPlan(h, today, occOf, settings) {
  const { period, rooms } = h.main;
  if (!period || !rooms) return null;
  const now = (d) => dinnerRoom(occOf(d), settings).min; // 0 = staff meal
  const moved = Object.keys(rooms).filter(d => d >= today && h.main.plan[d] && now(d) !== rooms[d] && !(h.main.plan[d].r && eaten(h.days[d], h.main.plan[d].r))).sort();
  if (!moved.length) return null;
  let plan = { ...h.main.plan }, spare = [...(h.main.spare || [])];
  const open = new Set();
  for (const d of moved) {
    const x = plan[d], room = now(d);
    if (x.t === 'cook' && recipe(h.main, x.r) && recipe(h.main, x.r).min > room) {
      spare.push(x.r); open.add(d);
      for (const [k, y] of Object.entries(plan)) if (y.t === 'left' && y.r === x.r && k > d && k <= addDays(d, 2)) { plan[k] = { t: 'none' }; open.add(k); }
    } else if (x.t === 'staff' || x.t === 'none') open.add(d);
    if (!room) { plan[d] = { t: 'staff' }; open.delete(d); } else if (open.has(d)) plan[d] = { t: 'none' };
  }
  for (const d of [...open].sort()) {
    if (plan[d].t !== 'none' || !now(d)) continue;
    const at = (day) => ({ ...h, main: { ...h.main, plan: day } });
    const id = spare.find(i => { const r = recipe(h.main, i); return r && r.min <= now(d) && keeps(r, inPlan(h, d)); });
    if (!id) { plan = swapDinner(at(plan), d, occOf(d), settings); continue; }
    spare.splice(spare.indexOf(id), 1); plan[d] = { t: 'cook', r: id };
    let n = recipe(h.main, id).serves - 1;
    for (const k of [addDays(d, 1), addDays(d, 2)]) if (n > 0 && open.has(k) && plan[k].t === 'none' && now(k)) { plan[k] = { t: 'left', r: id }; n--; }
  }
  const touched = Object.keys(plan).filter(d => JSON.stringify(plan[d]) !== JSON.stringify(h.main.plan[d]));
  const changed = [...new Set([...(h.main.changed || []), ...touched])].filter(d => d >= today).sort();
  return { ...h.main, plan, spare, changed, rooms: { ...rooms, ...Object.fromEntries(moved.map(d => [d, now(d)])) } };
}

export function swapDinner(h, date, occ, settings) {
  const plan = { ...h.main.plan }, old = plan[date]?.r;
  const room = dinnerRoom(occ, settings);
  const taken = new Set(Object.values(plan).map(x => x.r));
  const ring = dinners(h.main).filter(r => (r.kind !== 'batch' || r.mine) && r.min <= (room.staff ? 20 : room.min) && keeps(r, inPlan(h, date))).sort((a, b) => hash(date + a.id) - hash(date + b.id));
  const at = ring.findIndex(r => r.id === old);
  const next = [...ring.slice(at + 1), ...ring.slice(0, Math.max(0, at))].find(r => !taken.has(r.id));
  if (!next) return plan;
  return setDinner(h, date, next.id);
}

export function setDinner(h, date, id) {
  const plan = { ...h.main.plan }, old = plan[date];
  plan[date] = { t: 'cook', r: id };
  // Leftovers of a dinner that is no longer cooked can't be eaten.
  if (old?.t === 'cook' && old.r !== id) for (const [d, x] of Object.entries(plan)) if (x.t === 'left' && x.r === old.r && d > date) plan[d] = { t: 'none' };
  return plan;
}

export function dinnerOn(h, date, occ, settings) {
  if (dinnerRoom(occ, settings).staff) return { t: 'staff' };
  const x = h.main.plan[date];
  if (!x || x.t === 'staff' || (x.r && !recipe(h.main, x.r))) return { t: 'none' };
  return x;
}
export const eaten = (day, id) => !!day?.meals?.some(m => m.r === id);

// ---------- shopping ----------
export function amount(x, g) {
  if (!x.piece) return `${Math.ceil(g / 10) * 10} g`;
  const n = Math.max(1, Math.ceil(g / x.piece - 0.05));
  return `${n} ${x.pieceName}${n === 1 ? '' : /o$/.test(x.pieceName) ? 'es' : 's'}`;
}

// Seasonings in spoons: grams in one tablespoon differ a lot between them.
export function spoon(x, g) {
  const half = (n) => { const h = Math.max(1, Math.round(n * 2)); return `${h > 1 ? Math.floor(h / 2) : ''}${h % 2 ? '½' : ''}`; };
  const t = g / (x.tbsp || 15);
  return t >= 0.9 ? `${half(t)} tbsp` : t * 3 >= 0.4 ? `${half(t * 3)} tsp` : '¼ tsp';
}

// Recipe screen: the exact weight for a kitchen scale, plus spoons or a count.
export function measure(x, g) {
  if (x.section === 'home' && x !== ING.rice) return `${spoon(x, g)} (${g} g)`;
  if (!x.piece) return `${g} g`;
  const n = Math.max(0.25, Math.round(g / x.piece * 4) / 4);
  const count = `${Math.floor(n) || ''}${['', '¼', '½', '¾'][n % 1 * 4]} ${x.pieceName}${n <= 1 ? '' : /o$/.test(x.pieceName) ? 'es' : 's'}`;
  return `${g} g (about ${count})`;
}

// Cooked rice weighs about 2.2 times the dry rice; it takes about 1.4 ml water per dry gram.
export function dryRice(g) {
  const dry = Math.round(g / 2.2 / 5) * 5;
  return { dry, water: Math.round(dry * 1.4 / 10) * 10 };
}

// How much of something was ticked off: "pork@580". Older ticks have no amount and count as enough.
export function bought(got, id) {
  return Math.max(0, ...Object.keys(got).map(k => (k === id ? Infinity : k.startsWith(`${id}@`) ? Number(k.slice(id.length + 1)) || 0 : 0)));
}

export function shoppingList(h, today, occOf, settings) {
  const need = {}, total = {}, own = [], before = [], bags = {}, chop = new Set(), season = new Set(), start = h.main.period?.from;
  const meals = [...Object.entries(h.main.plan), ...Object.entries(h.main.morning || {}).map(([d, r]) => [d, { t: 'cook', r, am: true }])];
  for (const [d, x] of meals.sort((a, b) => a[0].localeCompare(b[0]))) {
    if (x.t !== 'cook' || (d < today && !(start && d >= start))) continue;
    if (!x.am && occOf && dinnerRoom(occOf(d), settings).staff) continue; // a shift was added later: you eat at work
    if (start && d < start) { if (!x.am && !eaten(h.days[d], x.r)) before.push({ d, r: x.r }); continue; } // bought on the trip before
    const r = recipe(h.main, x.r);
    for (const [id, g] of r?.ing || []) total[id] = (total[id] || 0) + g;   // everything this trip was for, cooked or not
    if (d < today || eaten(h.days[d], x.r) || (x.am && h.days[d]?.noMorning)) continue;
    if (r?.own) own.push(...r.lines);
    const steps = (r?.steps || []).join(' ');
    if (/\bsalt\b/i.test(steps)) season.add('salt');
    if (/(?<!green )\bpepper\b/i.test(steps)) season.add('pepper');
    for (const [id, g] of r?.ing || []) {
      need[id] = (need[id] || 0) + g;
      if (FREEZE.includes(id) && inPlan(h, d) >= 2) (bags[id] ??= []).push(g);
      if (inPlan(h, d) > CHOP[id]) chop.add(id);
    }
  }
  const all = Object.entries(need).map(([id, g]) => ({ id, name: ING[id].name, jp: ING[id].jp, section: ING[id].section, total: total[id], ...(start && haveIds(h, start).includes(id) ? { left: true } : {}), text: amount(ING[id], g), yen: ING[id].yen * (ING[id].piece ? Math.max(1, Math.ceil(g / ING[id].piece - 0.05)) * ING[id].piece : g) / 100 }));
  const items = all.filter(i => i.section !== 'home');
  const freeze = Object.entries(bags).map(([id, b]) => ({ id, name: ING[id].name, bags: b }));
  // Breakfasts skipped before this shopping trip: some of that food is probably still there.
  const skipped = start ? Object.entries(h.main.morning || {}).filter(([d, r]) => d < start && d >= addDays(start, -21) && h.days[d]?.noMorning && !eaten(h.days[d], r)).length : 0;
  const dry = dryRice(need.rice || 0).dry;
  const home = [
    ...(dry ? [{ id: 'rice', name: 'Rice', jp: '米', text: dry >= 1000 ? `${(Math.ceil(dry / 100) / 10).toFixed(1)} kg dry` : `${dry} g dry` }] : []),
    ...all.filter(i => i.section === 'home' && i.id !== 'rice').map(i => ({ ...i, text: `about ${i.text}` })).sort((a, b) => a.name.localeCompare(b.name)),
    ...[['salt', 'Salt', '塩'], ['pepper', 'Pepper', 'こしょう']].filter(([id]) => season.has(id)).map(([id, name, jp]) => ({ id, name, jp, text: 'a little' })),
  ];
  return { items, skipped, rice: dry, before, freeze, chop: [...chop].map(id => ING[id].name), home, own, yen: Math.round(items.reduce((t, i) => t + i.yen, 0) / 100) * 100 };
}

// Meat and fish to move from the freezer to the fridge tonight, for tomorrow's dinner.
export function thaw(h, today, occOf, settings) {
  const d = addDays(today, 1), x = dinnerOn(h, d, occOf(d), settings);
  return x.t === 'cook' && inPlan(h, d) >= 2 ? recipe(h.main, x.r).ing.map(([id]) => id).filter(id => FREEZE.includes(id)) : [];
}

// ---------- weekly look ----------
export function weekLook(h, today, occOf, settings) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const days = dates.map(d => h.days[d] || {});
  const nights = days.map(sleepMin).filter(x => x !== null);
  const beds = days.map(d => d.asleep || d.bed).filter(Boolean).map(x => sinceNoon(toMin(x)));
  const food = days.map((d, i) => ({ own: d.meals?.length || 0, t: dayTotals([...(d.meals || []), ...staffMeals(occOf(dates[i]), settings, d)]) })).filter(x => x.own);
  const n = needs(h.main.profile);
  const w = {
    nights: nights.length, sleep: nights.length ? Math.round(avg(nights)) : null, spread: beds.length > 1 ? Math.max(...beds) - Math.min(...beds) : 0,
    feel: avg(days.map(d => d.feel).filter(Boolean)), foodDays: food.length,
    kcal: food.length ? Math.round(avg(food.map(x => x.t.kcal)) / 10) * 10 : null, p: food.length ? Math.round(avg(food.map(x => x.t.p))) : null, v: food.length ? Math.round(avg(food.map(x => x.t.v)) * 2) / 2 : null,
    cooked: days.reduce((t, d) => t + (d.meals || []).filter(m => m.r).length, 0), bike: days.filter(d => d.bike).length,
  };
  const tip = (id, text) => ({ id, text });
  w.tip = w.nights < 2 && w.foodDays < 2 ? tip('start', 'Just tap "I\'m going to bed" and "I\'m up" for a few days. That is enough to begin.')
    : w.nights >= 2 && w.sleep < 420 ? tip('sleep', 'Go to bed at the time on the Today screen, not earlier, and get up at the same time every day.')
    : w.nights >= 3 && w.spread > 90 ? tip('steady', 'Try to fall asleep at about the same time each night.')
    : w.foodDays >= 2 && w.v < 3 ? tip('veg', 'Add one vegetable or fruit a day. Frozen spinach or a banana counts.')
    : w.foodDays >= 2 && n && w.p < n.p * 0.8 ? tip('protein', 'Add one egg, a can of tuna or some tofu to a meal each day.')
    : w.foodDays >= 2 && !w.cooked ? tip('cook', 'Cook one easy 10-minute dinner this week.')
    : tip('keep', 'This is going well. Keep doing the same.');
  return w;
}

// Does sleeping longer go with feeling better? Needs a few days of each before it says anything.
export function sleepFeel(h) {
  const l = Object.values(h.days).map(d => ({ m: sleepMin(d), f: d?.feel })).filter(x => x.m !== null && x.f);
  const long = l.filter(x => x.m >= 420), short = l.filter(x => x.m < 420);
  return long.length >= 3 && short.length >= 3 ? { long: avg(long.map(x => x.f)), short: avg(short.map(x => x.f)) } : null;
}

// ---------- start screen ----------
export function healthSteps(h, today, now, occOf, settings) {
  if (!h.main.started) return [{ id: 'health', icon: '🌱', title: 'Set up Health', text: 'Sleep, food and easy cooking', href: '#health' }];
  const out = [], day = eatDate(today, now), dinner = dinnerOn(h, day, occOf(day), settings);
  if (now >= 300 && now < 720 && !h.days[today]?.up) out.push({ id: 'sleep', icon: '☀️', title: 'Good morning', text: 'Tap when you are up', href: '#health' });
  if (dinner.r && (now >= 960 || now < 240) && !eaten(h.days[day], dinner.r)) out.push({ id: 'dinner', icon: '🍳', title: `Dinner: ${recipe(h.main, dinner.r).name}`, text: dinner.t === 'left' ? 'Already cooked. Just heat it well.' : `About ${recipe(h.main, dinner.r).min} minutes`, href: `#health/cook/${dinner.r}` });
  const p = h.main.period;
  if (p && today >= addDays(p.from, -3) && today <= addDays(p.from, 1) && !shopStarted(h.main.got)) out.push({ id: 'shop', icon: '🛒', title: 'Your shopping list is ready', text: `Dinners for ${p.days} days`, href: '#health/shop' });
  const t = tonight(h, today, now, occOf(tonightDate(today, now)));
  const until = sinceNoon(t.ready) - sinceNoon(now);
  if ((now >= 1200 || now < 300) && until <= 60 && !h.days[t.date]?.bed) out.push({ id: 'bed', icon: '🌙', title: `Get ready for bed at ${clock(t.ready)}`, text: `In bed at ${clock(t.sleep)}, up at ${clock(t.wake)}`, href: '#health' });
  return out;
}
