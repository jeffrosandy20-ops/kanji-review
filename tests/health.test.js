// Health tool rules. Made-up people and dates only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ING, RECIPES, FOODS, SECTIONS, nutrition } from '../js/health/foods.js';
import { cleanHealth, emptyHealth, healthDocs, healthFromDocs } from '../js/health/state.js';
import { measure, dryRice, spoon, bedDate, eatDate, sleepMin, fellAsleep, wakePlan, tonight, needs, staffMeals, dayTotals, dinnerRoom, planWeek, swapDinner, dinnerOn, shoppingList, weekLook, amount, startPlan, useUp, lastTrip, planMornings, addMornings, swapMorning, erasePlan, fitPlan, bought, periods, thaw, healthSteps, shopStarted, KEEP } from '../js/health/plan.js';
import { nextSteps, backLink } from '../js/next.js';
import { withDefaults, withMoneyDefaults } from '../js/data.js';
import { emptyJp } from '../js/jp/progress.js';

const D = '2030-03-04';
const ev = (o) => ({ id: 'x' + Math.random(), type: 'class', title: 'Class', date: D, start: '10:00', end: '12:00', ...o });
const settings = withDefaults(null);

test('recipes: real ingredients, no carrots, no deep frying, sensible numbers', () => {
  const ids = new Set();
  for (const r of RECIPES) {
    assert.ok(!ids.has(r.id), r.id); ids.add(r.id);
    for (const [i, g] of r.ing) { assert.ok(ING[i], `${r.id}: ${i}`); assert.ok(g > 0); }
    const text = JSON.stringify(r).toLowerCase();
    assert.ok(!/deep.?fr/.test(text), r.id);
    assert.ok(!r.ing.some(([i]) => /carrot/i.test(ING[i].name)), r.id);
    assert.ok(r.kcal >= 330 && r.kcal <= (r.mine ? 1400 : 950), `${r.id} ${r.kcal}`);
    assert.ok(r.p >= 14, `${r.id} protein ${r.p}`);
    assert.ok(r.v >= 0.5 || /vegetable/.test(r.note), `${r.id} veg ${r.v}`);
    assert.ok(r.steps.length >= 2 && r.min >= 5);
    assert.ok(r.kind === 'batch' ? r.serves > 1 : r.serves === 1, r.id);
  }
  assert.ok(RECIPES.filter(r => r.kind === 'main' && r.min <= 10).length >= 3);
  for (const i of Object.values(ING)) assert.ok(SECTIONS[i.section], i.id);
  for (const l of Object.values(FOODS)) for (const f of l) assert.ok(f.name && f.kcal > 0);
  assert.deepEqual(nutrition([['egg', 100]], 2), { kcal: 70, p: 6, v: 0, yen: 30 });
});

test('recipes from the owner\'s notes: all there, two-meal ones also fit busy evenings', () => {
  const own = RECIPES.filter(r => r.mine);
  assert.equal(own.length, 11);
  const h = emptyHealth(); h.main.hidden = RECIPES.filter(r => r.id !== 'bulgogi-pork').map(r => r.id);
  const plan = planWeek(h, D, () => [ev({ start: '16:20', end: '17:50' })], settings);
  assert.deepEqual(plan[D], { t: 'cook', r: 'bulgogi-pork' });
  assert.deepEqual(plan['2030-03-05'], { t: 'left', r: 'bulgogi-pork' });
});

test('recipe amounts: exact grams plus spoons or a count, and dry rice', () => {
  assert.equal(measure(ING.soy, 27), '1½ tbsp (27 g)');
  assert.equal(measure(ING.butter, 15), '15 g');
  assert.equal(measure(ING.egg, 100), '100 g (about 2 eggs)');
  assert.equal(measure(ING.egg, 55), '55 g (about 1 egg)');
  assert.equal(measure(ING.onion, 50), '50 g (about ¼ onion)');
  assert.equal(measure(ING.rice, 180), '180 g');
  assert.deepEqual(dryRice(400), { dry: 180, water: 250 });
  for (const r of RECIPES) {
    for (const [i, g] of r.ing) assert.match(measure(ING[i], g), /\d g/, r.id);
    for (const s of r.steps) assert.ok(!/splash|spoon of|(?<!each of |tsp )\bsalt and pepper/i.test(s), `${r.id}: ${s}`);
  }
});

test('small amounts are shown in spoons', () => {
  assert.equal(spoon(ING.soy, 18), '1 tbsp');
  assert.equal(spoon(ING.soy, 27), '1½ tbsp');
  assert.equal(spoon(ING.sugar, 3), '1 tsp');
  assert.equal(spoon(ING.ginger, 1), '¼ tsp');
});

const none = () => [];
const planned = (from, days, extra = {}) => { const h = emptyHealth(); h.main = startPlan(h, { from, days, ...extra }, none, settings); return h; };

test('dates to plan for: the next two half months, or two weeks from today', () => {
  const f = (t) => periods(t).map(p => [p.from, p.days, !!p.half]);
  assert.deepEqual(f('2029-12-30'), [['2030-01-01', 15, true], ['2030-01-16', 16, true], ['2029-12-30', 14, false]]);
  assert.deepEqual(f('2030-02-01'), [['2030-02-01', 15, true], ['2030-02-16', 13, true], ['2030-02-01', 14, false]]);
  assert.deepEqual(f('2030-02-10')[0], ['2030-02-16', 13, true]);
  assert.deepEqual(f('2030-02-16')[0], ['2030-02-16', 13, true]);
});

test('a plan for later: only those days, nearer dinners stay, one list for all of it', () => {
  const h = emptyHealth(); h.main.plan = { [D]: { t: 'cook', r: 'gyudon' }, '2030-03-20': { t: 'cook', r: 'gyudon' }, '2030-04-20': { t: 'cook', r: 'gyudon' } }; h.main.got = { onion: true };
  h.main = startPlan(h, { from: '2030-03-16', days: 16, half: true }, none, settings);
  const days = Object.keys(h.main.plan).sort();
  assert.equal(days.length, 17); assert.equal(days[0], D); assert.equal(days[1], '2030-03-16'); assert.equal(days.at(-1), '2030-03-31');
  assert.deepEqual(h.main.got, {}); assert.deepEqual(h.main.period, { from: '2030-03-16', days: 16, half: true });
  const l = shoppingList(h, D, none, settings);
  assert.ok(!l.items.some(i => i.id === 'beef') || Object.entries(h.main.plan).some(([d, x]) => d > D && x.r === 'gyudon'));
  assert.deepEqual(l.before, [{ d: D, r: 'gyudon' }]);
  assert.deepEqual(cleanHealth(h).main.period, h.main.period);
  assert.deepEqual(healthFromDocs(healthDocs(h)).main.period, h.main.period);
  assert.equal(cleanHealth({ main: { period: { from: 'x', days: 5 } } }).main.period, undefined);
});

test('two or three weeks from one shopping trip: nothing is planned after it would spoil', () => {
  const by = Object.fromEntries(RECIPES.map(r => [r.id, r]));
  for (const days of [14, 16, 21]) for (const busy of [none, () => [ev({ start: '18:00', end: '20:30' })], () => [ev({ start: '17:00', end: '19:00' })]]) {
    const h = emptyHealth(), plan = planWeek(h, D, busy, settings, null, days), list = Object.entries(plan).sort();
    assert.equal(list.length, days);
    assert.ok(list.every(([, x]) => x.t === 'cook' || x.t === 'left'), `${days}`);
    list.forEach(([d, x], i) => { if (x.t === 'cook') for (const [id] of by[x.r].ing) assert.ok((KEEP[id] ?? 99) >= i, `${x.r} ${id} on day ${i}`); });
    for (let i = 1; i < list.length; i++) if (list[i][1].t === 'cook' && list[i - 1][1].t === 'cook') assert.notEqual(list[i][1].r, list[i - 1][1].r);
    for (let i = 0; i + 7 <= days; i++) assert.ok(list.slice(i, i + 7).filter(([, x]) => x.t === 'cook' && by[x.r].kind === 'batch').length <= 2);
  }
  const h = planned(D, 14), late = Object.keys(h.main.plan).sort()[12];
  const x = swapDinner(h, late, [], settings)[late];
  for (const [id] of by[x.r].ing) assert.ok((KEEP[id] ?? 99) >= 12);
});

test('freezing: one bag per dinner for meat and fish used after the first two days', () => {
  const h = emptyHealth(); h.main.period = { from: D, days: 14 };
  h.main.plan = { [D]: { t: 'cook', r: 'yakisoba' }, '2030-03-06': { t: 'cook', r: 'pork-napa-hotpot' }, '2030-03-10': { t: 'cook', r: 'niku-dofu' } };
  const l = shoppingList(h, D, none, settings);
  assert.deepEqual(l.freeze.find(f => f.id === 'pork').bags, [120, 100]);
  assert.ok(!l.freeze.some(f => ['egg', 'cabbage', 'tofu'].includes(f.id)));
  assert.deepEqual(thaw(h, '2030-03-09', none, settings), ['pork']); // the evening before
  assert.deepEqual(thaw(h, D, none, settings), []);
  assert.equal(l.rice, dryRice(300).dry);
});

test('microwave steps use a setting the oven has: 200, 500 or 700 W', () => {
  for (const r of RECIPES) for (const t of [...r.steps, r.note]) {
    for (const w of t.matchAll(/(\d+) W\b/g)) assert.ok(['200', '500', '700'].includes(w[1]), `${r.id}: ${t}`);
    if (/microwave/i.test(t)) assert.match(t, /(200|500|700) W/, `${r.id}: ${t}`);
  }
});

test('breakfasts: planned for the same days, never spoiled, quick when the day starts early', () => {
  const by = Object.fromEntries(RECIPES.map(r => [r.id, r])), h = emptyHealth();
  assert.ok(RECIPES.filter(r => r.kind === 'breakfast' && r.ing.every(([id]) => (KEEP[id] ?? 99) >= 20)).length >= 5);
  const m = planMornings(h, { from: D, days: 21 }, none), list = Object.entries(m).sort();
  assert.equal(list.length, 21);
  list.forEach(([d, id], i) => { assert.equal(by[id].kind, 'breakfast'); for (const [x] of by[id].ing) assert.ok((KEEP[x] ?? 99) >= i, `${id} ${x} ${i}`); if (i) assert.notEqual(id, list[i - 1][1]); });
  for (const id of Object.values(planMornings(h, { from: D, days: 14 }, () => [ev({ start: '09:00' })]))) assert.ok(by[id].min <= 5, id);
  const eggy = (id) => by[id].ing.some(([x]) => x === 'egg');
  assert.ok(RECIPES.filter(r => r.kind === 'breakfast' && !eggy(r.id)).length >= 5);
  for (const n of [14, 16, 21]) { const l = Object.entries(planMornings(h, { from: D, days: n }, none)).sort().map(([, id]) => id); assert.ok(l.filter(eggy).length <= Math.ceil(n / 2)); l.forEach((id, i) => { if (i) assert.ok(!(eggy(id) && eggy(l[i - 1]))); }); }
  h.main.hidden = ['banana-oats']; assert.ok(!Object.values(planMornings(h, { from: D, days: 14 }, none)).includes('banana-oats'));
});

test('breakfasts: on the shopping list, kept on staff-meal days, erased and renewed with the plan', () => {
  const h = emptyHealth(); h.main.period = { from: D, days: 3 }; h.main.plan = { [D]: { t: 'staff' } }; h.main.morning = { [D]: 'egg-bacon-bowl' };
  const work = () => [ev({ type: 'work', start: '17:00', end: '22:00' })];
  assert.equal(shoppingList(h, D, work, settings).items.find(i => i.id === 'bacon').text, '2 slices');
  h.days[D] = { meals: [{ id: 'a', n: 'x', kcal: 1, p: 1, v: 0, r: 'egg-bacon-bowl' }] }; // eaten as a snack counts too
  assert.equal(shoppingList(h, D, work, settings).items.length, 0);
  const p = planned('2030-03-01', 15, { half: true });
  assert.equal(Object.keys(p.main.morning).length, 15);
  const r = startPlan(p, { from: '2030-03-16', days: 16, half: true }, none, settings);
  assert.equal(Object.keys(r.morning).length, 31);
  assert.deepEqual(cleanHealth(p).main.morning, p.main.morning); assert.deepEqual(cleanHealth(p).main.period, p.main.period);
  assert.deepEqual(Object.keys(erasePlan(p, '2030-03-05').morning), ['2030-03-01', '2030-03-02', '2030-03-03', '2030-03-04']);
  // a plan made before breakfasts existed: add them, dinners untouched
  const old = planned(D, 14); delete old.main.morning;
  const a = addMornings(old, '2030-03-06', none);
  assert.equal(Object.keys(a.morning).sort()[0], '2030-03-06'); assert.equal(Object.keys(a.morning).length, 12); assert.deepEqual(a.plan, old.main.plan);
  const s = swapMorning({ ...old, main: a }, '2030-03-16'), was = a.morning['2030-03-16'];
  assert.notEqual(s['2030-03-16'], was); for (const [x] of RECIPES.find(q => q.id === s['2030-03-16']).ing) assert.ok((KEEP[x] ?? 99) >= 12);
});

test('no breakfast today: off the list, still fine as a snack, and counted before the next shop', () => {
  const h = emptyHealth(); h.main.period = { from: D, days: 2 }; h.main.morning = { [D]: 'egg-bacon-bowl' }; h.days[D] = { noMorning: true };
  assert.equal(shoppingList(h, D, none, settings).items.length, 0);
  assert.deepEqual(cleanHealth(h).days[D], { noMorning: true });
  assert.equal(shoppingList(h, D, none, settings).skipped, 0);
  h.days['2030-03-01'] = { noMorning: true }; h.main.morning['2030-03-01'] = 'banana-oats';
  h.days['2030-03-02'] = { noMorning: true, meals: [{ id: 'a', n: 'x', kcal: 1, p: 1, v: 0, r: 'egg-rice-soup' }] }; h.main.morning['2030-03-02'] = 'egg-rice-soup'; // had it as a snack
  assert.equal(shoppingList(h, D, none, settings).skipped, 1);
});

test('leftover ingredients: what you can cook now, then what needs one or two more things', () => {
  const h = emptyHealth(), have = (...ids) => { h.main.have = { d: D, ids }; return useUp(h, D); };
  assert.deepEqual(have(), { now: [], almost: [] });
  let u = have('beef', 'onion');
  assert.equal(u.now[0].r.id, 'gyudon'); assert.deepEqual(u.now[0].use.map(x => x[0]).sort(), ['beef', 'onion']); // seasonings and rice are not counted
  for (const x of u.almost) assert.ok(x.miss.length >= 1 && x.miss.length <= 2 && x.use.length >= 1);
  h.main.hidden = ['gyudon']; assert.ok(!useUp(h, D).now.some(x => x.r.id === 'gyudon')); h.main.hidden = [];
  assert.ok(have('egg', 'spinach').now.some(x => x.r.id === 'egg-rice-soup')); // breakfasts too
  assert.deepEqual(useUp(h, '2030-03-12'), { now: [], almost: [] }); // too old: that food is gone
  assert.deepEqual(cleanHealth(h).main.have, h.main.have); assert.equal(cleanHealth({ main: { have: { d: 'x', ids: ['egg'] } } }).main.have, undefined);
});

test('leftover ingredients go into the first days of the next plan', () => {
  const h = planned('2030-03-01', 15, { half: true }), next = { from: '2030-03-16', days: 16, half: true };
  h.main.have = { d: '2030-03-15', ids: ['beef', 'onion'] };
  const m = startPlan(h, next, none, settings), first = Object.entries(m.plan).filter(([d]) => d >= '2030-03-16' && d < '2030-03-20').map(([, x]) => RECIPES.find(r => r.id === x.r));
  assert.ok(first.some(r => r.ing.some(([i]) => i === 'beef')));
  assert.equal(shoppingList({ ...h, main: m }, '2030-03-15', none, settings).items.find(i => i.id === 'beef').left, true);
  h.main.have.ids = ['banana']; assert.ok(Object.entries(startPlan(h, next, none, settings).morning).some(([d, r]) => d >= '2030-03-16' && d < '2030-03-20' && r === 'banana-oats')); h.main.have.ids = ['beef', 'onion'];
  h.main.have.d = '2030-02-20'; assert.deepEqual(startPlan(h, next, none, settings).plan, startPlan({ ...h, main: { ...h.main, have: undefined } }, next, none, settings).plan); // old notes are ignored
  assert.ok(lastTrip(h, '2030-03-15').includes('egg')); assert.ok(!lastTrip(h, '2030-03-15').includes('soy'));
  assert.deepEqual(backLink(['health', 'use']), ['#health/cook', 'Cook']); assert.deepEqual(backLink(['health', 'cook', 'gyudon', 'use']), ['#health/use', 'What I have']);
});

test('staples: every one the plan needs, with amounts, salt and pepper too', () => {
  const h = emptyHealth(); h.main.plan = { [D]: { t: 'cook', r: 'oyakodon' }, '2030-03-05': { t: 'cook', r: 'garlic-butter-pork' } };
  const home = shoppingList(h, D, none, settings).home, of = (id) => home.find(i => i.id === id);
  assert.equal(home[0].id, 'rice'); assert.equal(of('rice').text, '90 g dry');
  assert.equal(of('soy').text, 'about 40 g'); assert.ok(of('salt') && of('pepper'));
  h.main.plan = { [D]: { t: 'cook', r: 'yakisoba' } };
  const y = shoppingList(h, D, none, settings).home.map(i => i.id);
  assert.ok(!y.includes('salt') && !y.includes('pepper')); // green pepper is a vegetable
  h.main.plan = {}; assert.deepEqual(shoppingList(h, D, none, settings).home, []);
});

test('erasing a plan clears it from today on, and nothing plans itself again', () => {
  const h = planned('2030-03-01', 15, { half: true }); h.main.got = { 'pork@100': true }; h.main.own = [];
  h.main = erasePlan(h, '2030-03-09');
  assert.deepEqual(Object.keys(h.main.plan).sort().at(-1), '2030-03-08');
  assert.equal(h.main.period, undefined); assert.deepEqual(h.main.got, {});
  for (const d of ['2030-03-09', '2030-03-14', '2030-04-01']) { assert.equal(fitPlan(h, d, none, settings), null); }
});

test('staples stay ticked when a plan is erased or renewed, fresh food starts again', () => {
  const h = planned('2030-03-01', 15, { half: true }), ticks = { rice: true, soy: true, salt: true, pepper: true };
  h.main.got = { ...ticks, 'pork@100': true, onion: true, 'own:soy': true };
  h.main = erasePlan(h, '2030-03-01'); assert.deepEqual(h.main.got, ticks);
  h.main = startPlan(h, { from: '2030-03-01', days: 15, half: true }, none, settings); assert.deepEqual(h.main.got, ticks);
  const l = shoppingList(h, '2030-03-01', none, settings);
  assert.ok(l.home.every(i => i.id in ticks || !h.main.got[i.id])); assert.ok(l.home.some(i => h.main.got[i.id]));
  assert.equal(shopStarted(h.main.got), false); // only staples: the new list still says it is ready
  assert.equal(shopStarted({ ...ticks, 'pork@100': true }), true);
});

test('shifts that change after planning: the plan follows, keeping what was bought', () => {
  const shift = (end = '22:00') => [ev({ type: 'work', start: '17:00', end })], late = () => [ev({ start: '18:00', end: '20:30' })];
  const h = planned(D, 14);
  assert.equal(fitPlan(h, D, none, settings), null); // nothing changed
  // a shift on a big-pot day: its leftovers can't exist, and the pot moves to the next open day
  const [pot, x] = Object.entries(h.main.plan).sort().find(([d, y]) => y.t === 'cook' && Object.values(h.main.plan).some(z => z.t === 'left' && z.r === y.r));
  const occ1 = (d) => (d === pot ? shift() : []);
  const m = fitPlan(h, D, occ1, settings);
  assert.equal(m.plan[pot].t, 'staff');
  for (const [d, y] of Object.entries(m.plan)) if (y.t === 'left') assert.ok(Object.entries(m.plan).some(([c, z]) => z.t === 'cook' && z.r === y.r && c < d && (Date.parse(d) - Date.parse(c)) / 864e5 <= 2));
  assert.ok(Object.values(m.plan).some(y => y.t === 'cook' && y.r === x.r));
  assert.equal(fitPlan({ ...h, main: m }, D, occ1, settings), null); // settles
  // the shift is taken away again: that day gets a dinner
  const back = fitPlan({ ...h, main: m }, D, none, settings);
  assert.equal(back.plan[pot].t, 'cook'); assert.ok(back.changed.includes(pot));
  // a one-meal dinner whose day got a shift is remembered, and used when a day opens up
  const one = emptyHealth(); one.main = { ...one.main, period: { from: D, days: 3 }, plan: { [D]: { t: 'staff' }, '2030-03-05': { t: 'cook', r: 'gyudon' }, '2030-03-06': { t: 'cook', r: 'oyakodon' } }, rooms: { [D]: 0, '2030-03-05': 60, '2030-03-06': 60 } };
  const w = fitPlan(one, D, d => (d < '2030-03-06' ? shift() : []), settings);
  assert.deepEqual(w.spare, ['gyudon']); assert.equal(w.plan['2030-03-05'].t, 'staff');
  const y = fitPlan({ ...one, main: w }, D, d => (d === '2030-03-05' ? shift() : []), settings);
  assert.deepEqual([y.plan[D], y.spare], [{ t: 'cook', r: 'gyudon' }, []]);
  // a later finish: a dinner that takes too long is changed, a quick one stays
  const z = fitPlan(h, D, late, settings), by = Object.fromEntries(RECIPES.map(r => [r.id, r]));
  for (const v of Object.values(z.plan)) if (v.t === 'cook') assert.ok(by[v.r].min <= 10, v.r);
  // a slow dinner picked by hand on a busy day is left alone, and so are past and eaten dinners
  const own = { ...h, main: { ...h.main, rooms: { [D]: 10 }, plan: { [D]: { t: 'cook', r: 'tonjiru' } } } };
  assert.equal(fitPlan(own, D, late, settings), null);
  assert.equal(fitPlan(one, '2030-03-07', () => shift(), settings), null);
  const c = cleanHealth({ main: { ...w, rooms: { ...w.rooms, x: 5, '2030-03-09': 'a' } } }).main;
  assert.deepEqual([c.rooms, c.spare, c.changed], [w.rooms, w.spare, w.changed]);
});

test('ticks remember how much you bought, so an extra dinner asks only for the rest', () => {
  assert.equal(bought({ pork: true }, 'pork'), Infinity); assert.equal(bought({ 'pork@200': true, 'porkmince@900': true }, 'pork'), 200); assert.equal(bought({}, 'pork'), 0);
  const h = emptyHealth(); h.main.period = { from: D, days: 5 };
  h.main.plan = { [D]: { t: 'cook', r: 'yakisoba' }, '2030-03-05': { t: 'cook', r: 'pork-napa-hotpot' } };
  assert.equal(shoppingList(h, D, none, settings).items.find(i => i.id === 'pork').total, 210);
  h.main.plan['2030-03-03'] = { t: 'cook', r: 'tonjiru' };
  assert.equal(shoppingList(h, '2030-03-03', none, settings).items.find(i => i.id === 'pork').total, 210); // not this trip
  const later = shoppingList(h, '2030-03-05', none, settings).items.find(i => i.id === 'pork');
  assert.deepEqual([later.total, later.text], [210, '120 g']); // cooking some of it doesn't untick it
});

test('a new plan uses up portions cooked at the end of the last one', () => {
  const h = emptyHealth();
  for (let i = 4; i <= 9; i++) h.main.plan[`2030-03-0${i}`] = { t: 'cook', r: 'gyudon' };
  h.main.plan['2030-03-10'] = { t: 'cook', r: 'tonjiru' }; h.main.period = { from: D, days: 7 };
  const left = { t: 'left', r: 'tonjiru' };
  const free = startPlan(h, { from: '2030-03-11', days: 7 }, () => [], settings).plan;
  assert.deepEqual([free['2030-03-11'], free['2030-03-12'].t], [left, 'cook']); // a free day gets something new
  const busy = startPlan(h, { from: '2030-03-11', days: 7 }, () => [ev({ start: '17:00', end: '19:00' })], settings).plan;
  assert.deepEqual([busy['2030-03-11'], busy['2030-03-12'], busy['2030-03-13'].t], [left, left, 'cook']);
});

test('a shift added after planning takes its dinner off the shopping list', () => {
  const h = emptyHealth(); h.main.plan = { [D]: { t: 'cook', r: 'gyudon' } };
  assert.ok(shoppingList(h, D, () => [], settings).items.length);
  const shift = ev({ type: 'work', title: 'Work', start: '17:00', end: '22:00' });
  assert.equal(dinnerRoom([shift], settings).staff, true);
  assert.equal(shoppingList(h, D, () => [shift], settings).items.length, 0);
});

test('nothing with kimchi, natto or chili; curry roux is the mild one', () => {
  const all = JSON.stringify([RECIPES, ING, FOODS]);
  assert.ok(!/kimchi|natto|chil[il]|gochu|douban|納豆|キムチ|唐辛子/i.test(all));
  assert.match(ING.roux.name, /mild/i); assert.match(ING.roux.jp, /甘口/);
});

test('a plan made with a replaced recipe shows the new one', () => {
  const h = cleanHealth({ main: { plan: { [D]: { t: 'cook', r: 'pork-kimchi-udon' }, '2030-03-05': { t: 'cook', r: 'kimchi-tofu-soup' }, '2030-03-06': { t: 'cook', r: 'gyudon' } }, hidden: ['natto-egg-rice'] } });
  const ids = new Set(RECIPES.map(r => r.id));
  for (const x of Object.values(h.main.plan)) assert.ok(ids.has(x.r), x.r);
  assert.equal(h.main.plan['2030-03-06'].r, 'gyudon');
  assert.equal(shoppingList(h, D, () => [], settings).items.length > 5, true);
  assert.deepEqual(h.main.hidden, []);
});

test('a night belongs to the morning you wake up', () => {
  assert.equal(bedDate(D, 23 * 60 + 50), '2030-03-05');
  assert.equal(bedDate(D, 90), D);
  assert.equal(eatDate(D, 90), '2030-03-03'); // a 1:30 snack is still "today"
  assert.equal(eatDate(D, 8 * 60), D);
  assert.equal(sleepMin({ bed: '00:15', up: '07:45' }), 450);
  assert.equal(sleepMin({ bed: '23:30', up: '07:00' }), 450);
  assert.equal(sleepMin({ bed: '08:00', up: '07:00' }), null); // not a real night
  assert.equal(sleepMin({ up: '07:00' }), null);
});

test('wake-up time: the usual one, or earlier when something starts early', () => {
  const m = emptyHealth().main;
  assert.equal(wakePlan([], m).wake, 465);
  assert.equal(wakePlan([ev({ start: '09:00' })], m).wake, 465);
  const early = wakePlan([ev({ start: '08:00', title: 'Trip' })], m);
  assert.equal(early.wake, 405); assert.equal(early.why.title, 'Trip');
});

test('bedtime starts at 1:00 and moves 15 minutes earlier only after 3 good nights', () => {
  const at = (nights, main = {}) => { const h = emptyHealth(); Object.assign(h.main, main); nights.forEach((x, i) => { h.days[`2030-02-${String(i + 1).padStart(2, '0')}`] = typeof x === 'string' ? { asleep: x, up: '07:45' } : x; }); return tonight(h, D, 22 * 60, []); };
  let t = at([]);
  assert.equal(t.sleep, 60); assert.equal(t.ready, 30); assert.equal(t.goal, 15); assert.equal(t.good, 0); assert.ok(t.step); assert.equal(t.next, 45);
  t = at(['01:00', '01:20']); assert.equal(t.sleep, 60); assert.equal(t.good, 2);
  t = at(['01:00', '01:20', '00:40']); assert.equal(t.sleep, 45); assert.equal(t.good, 0);
  assert.equal(at(['02:00', '03:00', '01:21', '02:30', '02:00', '02:00']).sleep, 60);   // late nights: it stays
  assert.equal(at(['01:00', '02:00', '01:00', '02:00', '01:00']).sleep, 45);            // one late night doesn't start it over
  assert.equal(at(['01:00', '03:00', '03:00', '03:00', '01:00', '01:00']).sleep, 60);   // only the last 5 nights count
  assert.equal(at([...Array(3).fill('01:00'), ...Array(8).fill('03:00')]).sleep, 45);   // never moves later again
  assert.equal(at(Array(20).fill('23:50')).sleep, 15); assert.equal(at(Array(20).fill('23:50')).step, false); // stops at the goal
  assert.equal(at(Array(5).fill({ bed: '00:30', up: '07:45' })).sleep, 60);              // pressing the button is not falling asleep
  assert.equal(at([], { wake: '10:00' }).sleep, 150);                                    // a later goal is never pulled earlier
  assert.equal(tonight(emptyHealth(), D, 22 * 60, [ev({ start: '07:00' })]).sleep, 60);  // an early shift doesn't mean lying awake
  assert.equal(tonight(emptyHealth(), D, 22 * 60, []).date, '2030-03-05');
  assert.equal(tonight(emptyHealth(), D, 60, []).date, D); // 1 a.m.: still this night
});

test('sleep is counted from falling asleep, not from going to bed', () => {
  assert.equal(sleepMin({ bed: '00:15', asleep: '01:15', up: '08:45' }), 450);
  assert.equal(fellAsleep('23:30', 60), '00:30');
  assert.equal(fellAsleep('00:15', 15), '00:30');
  assert.deepEqual(cleanHealth({ days: { [D]: { bed: '00:15', asleep: '01:15', up: '08:45' } } }).days[D], { bed: '00:15', asleep: '01:15', up: '08:45' });
  assert.deepEqual(cleanHealth({ days: { [D]: { asleep: '25:00' } } }).days, {});
});

test('daily needs: from height and weight; losing weight is gentle and has a floor', () => {
  assert.equal(needs({}), null);
  const p = { height: 170, weight: 70, born: 2005, sex: 'm' };
  const n = needs(p, 2030);
  assert.equal(n.kcal, 2450); assert.equal(n.p, 85);
  assert.equal(needs({ ...p, goal: 'lose' }, 2030).kcal, 2150);
  assert.equal(needs({ ...p, weight: 55, goal: 'lose' }, 2030).kcal, needs({ ...p, weight: 55 }, 2030).kcal); // already light
});

test('half rice at work: fewer calories that day only, kept when saved, counted in the week', () => {
  const occ = [ev({ type: 'work', start: '17:00', end: '22:00' })], full = staffMeals(occ, settings, {})[0], half = staffMeals(occ, settings, { halfRice: true })[0];
  assert.equal(full.kcal - half.kcal, 150); assert.ok(half.p < full.p && half.v === full.v); assert.ok(half.half && !full.half);
  assert.equal(staffMeals(occ, settings, { halfRice: true, noStaff: true }).length, 0);
  const h = emptyHealth(); h.days[D] = { halfRice: true }; assert.deepEqual(cleanHealth(h).days[D], { halfRice: true });
  h.days[D].meals = [{ id: 'a', n: 'x', kcal: 500, p: 10, v: 1 }];
  const wk = () => weekLook(h, D, (d) => (d === D ? occ : []), settings).kcal, less = wk(); delete h.days[D].halfRice; assert.equal(wk() - less, 150);
});

test('staff meals come from the schedule once the shift has started', () => {
  const occ = [ev({ type: 'work', title: '', start: '17:00', end: '21:30' }), ev({ type: 'work', start: '11:00', end: '14:00', ate: false })];
  assert.equal(staffMeals(occ, settings, {}, 16 * 60).length, 0);
  assert.equal(staffMeals(occ, settings, {}, 18 * 60).length, 1);
  assert.equal(staffMeals(occ, settings, { noStaff: true }, 18 * 60).length, 0);
  assert.equal(staffMeals([ev({ type: 'work', job: 'j1' })], withDefaults({ otherJobs: [{ id: 'j1', name: 'J', rate: 1000, meal: 0 }] }), {}, 1200).length, 0);
  const t = dayTotals([{ kcal: 500, p: 20, v: 1 }, { kcal: null, p: 0, v: 0 }]);
  assert.deepEqual(t, { kcal: 500, p: 20, v: 1, unknown: 1 });
});

test('cooking time follows the day', () => {
  assert.equal(dinnerRoom([], settings).batch, true);
  assert.equal(dinnerRoom([ev({ end: '17:50', start: '16:20' })], settings).min, 20);
  assert.equal(dinnerRoom([ev({ end: '20:30', start: '18:20' })], settings).min, 10);
  assert.equal(dinnerRoom([ev({ type: 'work', start: '17:00', end: '21:30' })], settings).staff, true);
  assert.equal(dinnerRoom([ev({ type: 'work', start: '11:00', end: '14:00' })], settings).staff, false);
});

test('week plan: fits the time, uses leftovers within 2 days, skips hidden, no repeats', () => {
  const busy = Object.fromEntries(['04', '06'].map(d => [`2030-03-${d}`, [ev({ start: '18:00', end: '20:30' })]]));
  busy['2030-03-08'] = [ev({ type: 'work', start: '17:00', end: '21:30' })];
  const h = emptyHealth(); h.main.hidden = ['pork-sprouts'];
  const plan = planWeek(h, D, d => busy[d] || [], settings);
  assert.equal(Object.keys(plan).length, 7);
  const by = Object.fromEntries(RECIPES.map(r => [r.id, r]));
  const cooked = Object.entries(plan).filter(([, x]) => x.t === 'cook');
  assert.equal(new Set(cooked.map(([, x]) => x.r)).size, cooked.length);
  assert.ok(!cooked.some(([, x]) => x.r === 'pork-sprouts' || by[x.r].kind === 'breakfast'));
  for (const [d, x] of cooked) assert.ok(by[x.r].min <= dinnerRoom(busy[d] || [], settings).min, `${d} ${x.r}`);
  assert.equal(plan['2030-03-08'].t, 'staff');
  const left = Object.entries(plan).filter(([, x]) => x.t === 'left');
  assert.ok(left.length >= 1);
  for (const [d, x] of left) {
    const src = cooked.find(([, c]) => c.r === x.r)[0];
    assert.ok(d > src && (Date.parse(d) - Date.parse(src)) / 864e5 <= 2);
  }
  assert.deepEqual(plan, planWeek(h, D, d => busy[d] || [], settings)); // steady, not random
});

test('swapping a dinner gives another one that fits; a dropped batch drops its leftovers', () => {
  const h = emptyHealth(); h.main.plan = planWeek(h, D, () => [], settings);
  const [d, x] = Object.entries(h.main.plan).find(([, y]) => y.t === 'cook' && RECIPES.find(r => r.id === y.r).kind === 'batch');
  const next = swapDinner(h, d, [], settings);
  assert.notEqual(next[d].r, x.r); assert.equal(next[d].t, 'cook');
  assert.ok(!Object.values(next).some(y => y.t === 'left' && y.r === x.r));
  h.main.plan = { [D]: { t: 'cook', r: 'yakisoba' } };
  assert.equal(dinnerOn(h, D, [ev({ type: 'work', start: '17:00', end: '21:30' })], settings).t, 'staff'); // a new shift wins
});

test('shopping list: adds up, rounds to pieces, skips cooked and past dinners', () => {
  const h = emptyHealth();
  h.main.own = [{ id: 'own-1', name: 'Mine', min: 10, kcal: null, p: 0, v: 0, lines: ['2 lemons'], steps: [], link: '' }];
  h.main.plan = { '2030-03-01': { t: 'cook', r: 'tonjiru' }, [D]: { t: 'cook', r: 'yakisoba' }, '2030-03-05': { t: 'cook', r: 'oyakodon' }, '2030-03-06': { t: 'cook', r: 'own-1' }, '2030-03-07': { t: 'left', r: 'tonjiru' } };
  const l = shoppingList(h, D);
  assert.equal(l.items.find(i => i.id === 'egg').text, '3 eggs');
  assert.ok(!l.items.some(i => i.id === 'tofu'));
  assert.deepEqual(l.own, ['2 lemons']);
  assert.ok(l.home.some(i => i.id === 'soy')); assert.ok(l.yen > 0);
  h.days[D] = { meals: [{ id: 'a', n: 'Y', kcal: 1, p: 1, v: 1, r: 'yakisoba' }] };
  assert.equal(shoppingList(h, D).items.find(i => i.id === 'egg').text, '2 eggs');
  assert.equal(amount(ING.pork, 90), '90 g'); assert.equal(amount(ING.tomatocan, 200), '1 can');
});

test('weekly look: averages only real entries and gives one tip', () => {
  const h = emptyHealth();
  assert.equal(weekLook(h, D, () => [], settings).tip.id, 'start');
  for (const d of ['02', '03', '04']) h.days[`2030-03-${d}`] = { bed: '02:00', up: '07:45', feel: 2, bike: true };
  const w = weekLook(h, D, () => [], settings);
  assert.equal(w.sleep, 345); assert.equal(w.nights, 3); assert.equal(w.feel, 2); assert.equal(w.bike, 3); assert.equal(w.tip.id, 'sleep');
  for (const d of ['02', '03', '04']) h.days[`2030-03-${d}`] = { bed: '00:00', up: '07:45', feel: 4, meals: [{ id: 'm', n: 'x', kcal: 500, p: 40, v: 0 }] };
  assert.equal(weekLook(h, D, () => [], settings).tip.id, 'veg');
});

test('saved data: one document per day, broken entries dropped', () => {
  const h = emptyHealth();
  h.days[D] = { bed: '00:15', up: '07:45', feel: 3, meals: [{ id: 'a', n: 'Rice', kcal: 200, p: 4, v: 0 }], bike: true };
  h.main.started = true;
  assert.deepEqual(healthFromDocs(healthDocs(h)), cleanHealth(h));
  assert.deepEqual(Object.keys(healthDocs(h)).sort(), [`d-${D}`, 'main']);
  const bad = cleanHealth({ main: { wake: '99:99', own: [{}, { id: 'own-1', name: 'A', link: 'javascript:alert(1)' }], hidden: [3] }, days: { nope: {}, [D]: { bed: 'x', feel: 9, meals: [null, { n: 'No id' }] } } });
  assert.equal(bad.main.wake, '07:45'); assert.equal(bad.main.own.length, 1); assert.equal(bad.main.own[0].link, '');
  assert.deepEqual(bad.days, {});
  assert.deepEqual(cleanHealth(null), emptyHealth());
});

test('start screen: says when a shopping list is ready, until you start ticking', () => {
  const h = planned('2030-03-16', 16); h.main.started = true;
  const has = (t) => healthSteps(h, t, 800, none, settings).some(x => x.id === 'shop');
  assert.deepEqual([has('2030-03-12'), has('2030-03-13'), has('2030-03-17'), has('2030-03-18')], [false, true, true, false]);
  h.main.got = { onion: true }; assert.equal(has('2030-03-16'), false);
});

test('start screen: gentle, only what fits the hour', () => {
  const base = { today: '2030-03-09', events: [{ id: 'jp-study-mon', type: 'other', title: 's', date: '2030-03-04', start: '09:00', end: '10:00' }], settings, money: withMoneyDefaults({ start: { month: '2030-05', emergency: 0, buffer: 0, nisa: 0, fun: 0 } }), jp: emptyJp() };
  const ids = (h, now) => nextSteps({ ...base, health: h, now }).map(x => x.id);
  const h = emptyHealth();
  assert.deepEqual(ids(h, 600), ['health']);
  h.main.started = true;
  assert.deepEqual(ids(h, 480), ['sleep']);
  assert.deepEqual(ids(h, 800), []);
  h.main.plan = { '2030-03-09': { t: 'cook', r: 'yakisoba' } };
  assert.deepEqual(ids(h, 1000), ['dinner']);
  assert.deepEqual(ids(h, 1415), ['dinner', 'bed']);
  h.days['2030-03-10'] = { bed: '23:00' };
  h.days['2030-03-09'] = { meals: [{ id: 'a', n: 'Y', kcal: 1, p: 1, v: 1, r: 'yakisoba' }] };
  assert.deepEqual(ids(h, 1415), []);
  assert.deepEqual(backLink(['health']), ['#hub', 'Menu']);
  assert.deepEqual(backLink(['health', 'cook', 'yakisoba']), ['#health/cook', 'Cook']);
  assert.deepEqual(backLink(['health', 'add']), ['#health', 'Health']);
});
