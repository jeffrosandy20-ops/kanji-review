// Health tool UI. Screens:
//  #health            Today: sleep, dinner, food, biking      #health/add       log something you ate
//  #health/cook[/id]  recipes, one recipe                     #health/new[/id]  your own recipe
//  #health/use         what can I cook with the food I have left
//  #health/shop       shopping list                           #health/week      dinners + how the week went
//  #health/settings   your details and wake-up time
import { FOODS, ING, SECTIONS, SIZES } from './foods.js';
import { clock, hours, bedDate, tonightDate, eatDate, sleepMin, fellAsleep, GOOD_NIGHTS, LATE_OK, tonight, needs, staffMeals, dayTotals, allRecipes, recipe, dinnerRoom, startPlan, useUp, lastTrip, addMornings, swapMorning, erasePlan, shopStarted, bought, amount, periods, lastDay, thaw, swapDinner, setDinner, dinnerOn, eaten, shoppingList, weekLook, sleepFeel, measure, dryRice } from './plan.js';
import { expandEvents, parseTime, newId } from '../events.js';
import { addDays, parseDate, toMin } from '../pay.js';
import { planChain } from '../money.js';

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
const nowMin = () => toMin(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()));
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayLabel = (d) => (d === today() ? 'Today' : d === addDays(today(), 1) ? 'Tomorrow' : `${DOW[parseDate(d).getUTCDay()]} ${Number(d.slice(8))}`);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = (d) => `${Number(d.slice(8))} ${MON[Number(d.slice(5, 7)) - 1]}`;
const span = (p) => { const e = lastDay(p); return p.days === 1 ? dm(e) : p.from.slice(0, 7) === e.slice(0, 7) ? `${Number(p.from.slice(8))}–${dm(e)}` : `${dm(p.from)} – ${dm(e)}`; };
const yen = (n) => '¥' + Math.round(n).toLocaleString('en-US');
const WAITS = [[15, '15 min or less'], [30, '30 min'], [60, '1 hour'], [90, '1½ hours'], [120, '2 hours'], [180, '3 hours']];
const AGO = [[15, '15 min ago'], [30, '30 min ago'], [60, '1 hour ago'], [120, '2 hours ago']];
const FEEL = ['Very tired', 'Tired', 'Okay', 'Good', 'Great'];
const kcal = (x) => (x === null || x === undefined ? 'calories not known' : `about ${x} kcal`);
const veg = (v) => v === 0 ? 'add a vegetable' : `${v} handful${v === 1 ? '' : 's'} of veg`;

let data = null, route = [], filter = 'all', mine = false;
const state = () => data.health.get();
const settings = () => data.settings.get();
const occ = (d) => expandEvents(data.events.list(), d, d);

// Every change goes through here: copy, change, save (the save redraws the screen).
function change(fn) { const h = structuredClone(state()); fn(h); mine = true; data.health.set(h); mine = false; render(); }
const changeDay = (d, fn) => change(h => { h.days[d] ??= {}; fn(h.days[d], h); });

export function mountHealth(d) {
  data = d;
  // Never redraw a form or the tap-to-add list under your fingers.
  const redraw = () => { if (!mine && !['add', 'new', 'settings'].includes(route[0]) && location.hash.startsWith('#health') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) render(); };
  for (const s of [data.health, data.events, data.settings, data.money]) s.onChange(redraw);
}
export function routeHealth(parts) { route = parts; render(); }

function render() {
  const open = [...app.querySelectorAll('details[open][id]')].map(e => e.id);
  const [screen, arg] = route;
  if (!state().main.started && screen !== 'settings') welcome();
  else ({ add: addScreen, cook: () => (arg ? recipeScreen(arg) : cookScreen()), new: () => ownScreen(arg), use: useScreen, shop: shopScreen, week: weekScreen, settings: settingsScreen }[screen] || todayScreen)();
  for (const id of open) document.getElementById(id)?.setAttribute('open', '');
}

const $ = (s) => app.querySelector(s);
const on = (s, fn, type = 'click') => app.querySelectorAll(s).forEach(e => e.addEventListener(type, (ev) => fn(e, ev)));

function nav(active) {
  const tab = (key, href, label) => `<a class="tab ${active === key ? 'on' : ''}" href="${href}">${label}</a>`;
  return `<nav class="tabs">${tab('today', '#health', 'Today')}${tab('cook', '#health/cook', 'Cook')}${tab('shop', '#health/shop', 'Shop')}${tab('week', '#health/week', 'My week')}</nav>`;
}

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

function welcome() {
  app.innerHTML = `<section class="card hero"><h1>Health</h1>
    <p>Small steps for sleep, food and energy.</p>
    <p class="muted">Missed a day? It just stays blank. There are no streaks here.</p>
    <a class="btn primary block" href="#health/settings">Start</a></section>`;
}

// ---------- today ----------
function sleepCard() {
  const h = state(), t = today(), n = nowMin(), day = h.days[t] || {};
  const night = tonight(h, t, n, occ(tonightDate(t, n)));
  const slept = sleepMin(day), morning = n >= 300 && n < 900, inBed = h.days[night.date]?.bed;
  const prep = h.days[night.date]?.prep || [];
  const checks = [
    ['heat', `Set the air conditioner to turn on at ${clock(night.wake - 30)}`],
    ['alarm', `Alarm at ${clock(night.wake)}, one backup at ${clock(night.wake + 5)}, phone away from the bed`],
    ['clothes', 'Hoodie and socks next to the phone'],
    ['rice', `Rice cooker timer for ${clock(night.wake)}`],
  ];
  const feel = `<p class="small" style="margin-bottom:6px"><b>How did you feel this morning?</b> About an hour after waking up. Getting tired later doesn't change it.</p><div class="feel">${FEEL.map((f, i) => `<button type="button" data-feel="${i + 1}" class="${day.feel === i + 1 ? 'primary' : ''}">${f}</button>`).join('')}</div>`;
  return `<section class="card"><h2>Sleep</h2>
    ${morning && !day.up ? `<button type="button" id="up" class="primary block">I'm up</button><p class="muted small">Take the blanket with you if it's cold. Standing up is the only job.</p>
      <p class="small" style="margin-bottom:6px">Already up for a while? I woke up:</p><div class="chips">${AGO.map(([m, l]) => `<button type="button" data-ago="${m}">${l}</button>`).join('')}</div>` : ''}
    ${day.up ? `<p>${slept && day.asleep ? `You slept about <b>${hours(slept)}</b> (${day.asleep} to ${day.up}).` : `Woke up at <b>${day.up}</b>.`}</p>
      ${day.asleep ? '' : day.bed ? `<p class="small" style="margin-bottom:6px"><b>How long did it take to fall asleep?</b> You went to bed at ${day.bed}. A guess is fine.</p><div class="feel">${WAITS.map(([m, l]) => `<button type="button" data-wait="${m}">${l}</button>`).join('')}</div>` : '<p class="muted small">Bedtime not saved. You can type when you fell asleep below.</p>'}${feel}` : ''}
    <div class="tonight"><b>Tonight: go to bed at ${clock(night.sleep)}, not earlier</b>
      <div class="muted small">Get ready at ${clock(night.ready)} · up at ${clock(night.wake)}${night.why ? ` because of ${esc(night.why.title || 'work')} at ${night.why.start}` : ''}</div>
      ${night.step ? `<div class="muted small">Asleep by ${clock(night.sleep + LATE_OK)} is a good night. After ${GOOD_NIGHTS} good nights (${night.good} so far), bedtime moves to ${clock(night.next)}. If not, it stays at ${clock(night.sleep)}.</div>` : ''}</div>
    <p class="small"><b>Still awake after about 20 minutes?</b> Get up and do something boring in dim light, without your phone. Go back when your eyes feel heavy.</p>
    ${inBed ? `<p class="good">✓ Good night. Went to bed at ${inBed}. <button type="button" id="unbed" class="link">Undo</button></p>` : `<button type="button" id="bed" class="block ${n >= 1200 || n < 300 ? 'primary' : ''}">I'm going to bed</button>`}
    <details id="d-prep"><summary>Before bed: make the morning easier (${prep.length}/${checks.length})</summary>
      ${checks.map(([id, text]) => `<label class="check"><input type="checkbox" data-prep="${id}" ${prep.includes(id) ? 'checked' : ''}> ${text}</label>`).join('')}
      <p class="muted small">Only use a timer with an air conditioner, never a kerosene or small electric heater.</p></details>
    <details id="d-times"><summary>Forgot to tap, or a time is wrong? Type last night's times</summary>
      <form id="times" class="two"><div><label for="tb">Fell asleep</label><input id="tb" inputmode="decimal" autocomplete="off" placeholder="01:00" value="${day.asleep || ''}"></div>
      <div><label for="tu">Woke up</label><input id="tu" inputmode="decimal" autocomplete="off" placeholder="07:45" value="${day.up || ''}"></div>
      <button class="block" style="grid-column:1/-1">Save times</button></form><p id="terr" class="err small" role="alert"></p></details>
  </section>`;
}

function wireSleep() {
  const t = today(), n = nowMin(), night = tonightDate(t, n);
  on('#up', () => changeDay(t, d => { d.up = clock(nowMin()); }));
  on('#bed', () => { changeDay(bedDate(today(), nowMin()), d => { d.bed = clock(nowMin()); delete d.asleep; }); toast('Good night'); });
  on('#unbed', () => changeDay(night, d => { delete d.bed; delete d.asleep; }));
  on('[data-ago]', (e) => changeDay(t, d => { d.up = clock(nowMin() - Number(e.dataset.ago)); }));
  on('[data-wait]', (e) => changeDay(t, d => { d.asleep = fellAsleep(d.bed, Number(e.dataset.wait)); }));
  on('[data-feel]', (e) => changeDay(t, d => { d.feel = Number(e.dataset.feel); }));
  on('[data-prep]', (e) => changeDay(night, d => { d.prep = (d.prep || []).filter(x => x !== e.dataset.prep); if (e.checked) d.prep.push(e.dataset.prep); }), 'change');
  on('#times', (e, ev) => {
    ev.preventDefault();
    const b = $('#tb').value.trim(), u = $('#tu').value.trim(), pb = parseTime(b), pu = parseTime(u);
    if ((b && !pb) || (u && !pu)) { $('#terr').textContent = 'Type times like 00:15 or 7:45.'; return; }
    if (pb && pu && sleepMin({ asleep: pb, up: pu }) === null) { $('#terr').textContent = 'Those times don\'t make one night. Check them again.'; return; }
    changeDay(t, d => { if (pb) d.asleep = pb; else delete d.asleep; if (pu) d.up = pu; else delete d.up; });
    toast('Saved');
  }, 'submit');
}

const logRecipe = (d, r) => { (d.meals ??= []).push({ id: newId(), n: r.name, kcal: r.kcal, p: r.p, v: r.v, r: r.id }); };

function morningCard(d) {
  const h = state(), r = recipe(h.main, h.main.morning?.[d]);
  if (!r) return '';
  return `<section class="card"><h2>Breakfast or snack</h2>
    <a class="chapter" href="#health/cook/${esc(r.id)}"><div class="grow"><div class="name">${esc(r.name)}</div><div class="muted">${r.min} min · ${kcal(r.kcal)}</div></div><span class="muted">Recipe ›</span></a>
    ${eaten(h.days[d], r.id) ? '<p class="good">✓ Eaten</p>' : h.days[d]?.noMorning ? '<p>No breakfast today. That\'s fine. <button type="button" id="yes-am" class="link">Undo</button></p><button type="button" id="ate-am" class="block">I ate it later as a snack</button>'
    : '<div class="two"><button type="button" id="ate-am">I ate this</button><button type="button" id="other-am">Something else</button></div><button type="button" id="no-am" class="block" style="margin-top:10px">No breakfast today</button>'}</section>`;
}
function dinnerCard(d) {
  const ice = thaw(state(), d, occ, settings()).map(id => ING[id].name.toLowerCase());
  return dinnerBody(d).replace(/<\/section>$/, `${ice.length ? `<p class="small"><b>For tomorrow:</b> move the ${ice.join(' and ')} from the freezer to the fridge tonight.</p>` : ''}</section>`);
}
function dinnerBody(d) {
  const h = state(), x = dinnerOn(h, d, occ(d), settings());
  if (x.t === 'staff') return `<section class="card"><h2>Dinner</h2><p><b>Staff meal at work.</b> <span class="muted">Nothing to cook today.</span></p></section>`;
  if (!x.r) return `<section class="card"><h2>Dinner</h2><p class="muted">Nothing planned.</p><a class="btn primary block" href="#health/week">Plan my meals</a><a class="btn block" href="#health/cook">Just pick a recipe</a>${useLink}</section>`;
  const r = recipe(h.main, x.r), done = eaten(h.days[d], r.id);
  return `<section class="card"><h2>Dinner</h2>
    <a class="chapter" href="#health/cook/${esc(r.id)}"><div class="grow"><div class="name">${esc(r.name)}</div><div class="muted">${x.t === 'left' ? 'Leftovers, just heat well' : `${r.min} min`} · ${kcal(r.kcal)}</div></div><span class="muted">Recipe ›</span></a>
    ${done ? '<p class="good">✓ Eaten</p>' : `<div class="two"><button type="button" id="ate" data-r="${esc(r.id)}" class="primary">I ate this</button><button type="button" id="other">Something else</button></div>`}</section>`;
}

function todayScreen() {
  const h = state(), n = nowMin(), d = eatDate(today(), n), day = h.days[d] || {};
  const staff = staffMeals(occ(d), settings(), day, d === today() ? n : 1440);
  const t = dayTotals([...(day.meals || []), ...staff]), need = needs(h.main.profile, Number(d.slice(0, 4)));
  const bar = (label, v, goal, text) => `<div class="hbar"><div class="row"><span class="grow">${label}</span><span>${text}</span></div>${goal ? `<div class="meter"><div class="good" style="width:${Math.min(100, v / goal * 100)}%"></div></div>` : ''}</div>`;
  const sleep = sleepCard(), dinner = morningCard(d) + dinnerCard(d);
  app.innerHTML = `${nav('today')}${sleep}${dinner}
    <section class="card"><h2>Food today</h2>
      ${bar('Calories', t.kcal, need?.kcal, need ? `${t.kcal} of about ${need.kcal}` : `about ${t.kcal}`)}
      ${bar('Protein', t.p, need?.p, need ? `${t.p} of about ${need.p} g` : `about ${t.p} g`)}
      ${bar('Vegetables & fruit', t.v, 5, `${t.v} of 5 handfuls`)}
      ${need ? '' : '<p class="small"><a href="#health/settings">Add your height and weight</a> to see how much you need.</p>'}
      ${(day.meals || []).map(m => `<div class="row use"><span class="grow">${esc(m.n)}<br><span class="muted small">${kcal(m.kcal)}</span></span><button type="button" class="link" data-del="${esc(m.id)}" aria-label="Remove ${esc(m.n)}">Remove</button></div>`).join('')}
      ${staff.map(m => `<div class="row use"><span class="grow">${m.name}<br><span class="muted small">about ${m.kcal} kcal · added from your Schedule</span></span><button type="button" class="link" id="nostaff">Didn't eat it</button></div>
        <button type="button" class="block" id="halfrice" style="margin-bottom:8px">${m.half ? 'I ate all the rice' : 'I ate half the rice'}</button>`).join('')}
      ${day.noStaff ? '<p class="muted small">Staff meal not counted today. <button type="button" class="link" id="yesstaff">Count it</button></p>' : ''}
      <a class="btn primary block" href="#health/add">Add what I ate</a>
      <p class="muted small">All numbers are rough. Over or under on one day is fine.</p></section>
    <section class="card"><label class="check" style="margin:0"><input type="checkbox" id="bike" ${day.bike ? 'checked' : ''}> I biked today</label></section>
    <p class="center"><a href="#health/settings">Change my details or wake-up time</a></p>`;
  wireSleep();
  on('#ate', (e) => { changeDay(d, x => logRecipe(x, recipe(h.main, e.dataset.r))); toast('Added'); });
  on('#ate-am', () => { changeDay(d, x => logRecipe(x, recipe(h.main, h.main.morning[d]))); toast('Added'); });
  on('#no-am', () => changeDay(d, x => { x.noMorning = true; }));
  on('#yes-am', () => changeDay(d, x => { delete x.noMorning; }));
  on('#other-am', () => change(x => { x.main.morning = swapMorning(x, d); }));
  on('#other', () => change(x => { x.main.plan = refill(x, swapDinner(x, d, occ(d), settings())); }));
  on('[data-del]', (e) => changeDay(d, x => { x.meals = x.meals.filter(m => m.id !== e.dataset.del); }));
  on('#nostaff', () => changeDay(d, x => { x.noStaff = true; }));
  on('#halfrice', () => changeDay(d, x => { if (x.halfRice) delete x.halfRice; else x.halfRice = true; }));
  on('#yesstaff', () => changeDay(d, x => { delete x.noStaff; }));
  on('#bike', (e) => changeDay(d, x => { if (e.checked) x.bike = true; else delete x.bike; }), 'change');
}

// After a change, days that lost their leftovers get a new dinner.
function refill(h, plan) {
  let p = plan;
  for (const d of Object.keys(p)) if (d >= today() && p[d].t === 'none') p = swapDinner({ ...h, main: { ...h.main, plan: p } }, d, occ(d), settings());
  return p;
}

// ---------- add food ----------
function addScreen() {
  const h = state(), d = eatDate(today(), nowMin());
  const recent = [];
  for (const x of Object.keys(h.days).sort().reverse()) for (const m of h.days[x].meals || []) if (recent.length < 6 && !recent.some(y => y.n === m.n)) recent.push(m);
  const items = [];
  const btn = (f) => { items.push(f); return `<button type="button" class="food" data-i="${items.length - 1}"><span class="grow">${esc(f.name)}</span><span class="muted small">${f.kcal ?? '?'}</span></button>`; };
  app.innerHTML = `<h1>What did you eat?</h1><p class="muted">Tap everything you had. The number is calories.</p>
    <button type="button" id="guess" class="block">Not in the list? Just say how big it was</button>
    <p id="count" class="good" role="status">&nbsp;</p>
    ${recent.length ? `<h2>You had these before</h2><div class="foods">${recent.map(m => btn({ name: m.n, kcal: m.kcal, p: m.p, v: m.v, r: m.r })).join('')}</div>` : ''}
    ${Object.entries(FOODS).map(([g, l]) => `<h2>${g}</h2><div class="foods">${l.map(btn).join('')}</div>`).join('')}
    <details id="d-rec"><summary>Something from the recipes</summary><div class="foods">${allRecipes(h.main).map(r => btn({ name: r.name, kcal: r.kcal, p: r.p, v: r.v, r: r.id })).join('')}</div></details>
    <h2>Not in the list?</h2>
    <form id="own" class="card" style="scroll-margin-top:80px"><label for="on" style="margin-top:0">What was it? (you can leave this empty)</label><input id="on" autocomplete="off" maxlength="80">
      <label class="check"><input type="checkbox" id="ov"> It had vegetables</label>
      <p>How big was it? Tap one to add it. A guess is fine.</p>
      <div class="foods" style="grid-template-columns:1fr">${SIZES.map((s, i) => `<button type="button" class="food size" data-s="${i}"><span class="grow">${s.name}<br><span class="muted small">${s.hint}</span></span><span class="muted small">about ${s.kcal} kcal</span></button>`).join('')}</div>
      <p id="oerr" class="err small" role="alert"></p>
      <details id="d-know"><summary>I know the calories</summary><div class="two"><div><label for="ok">Calories</label><input id="ok" inputmode="numeric" autocomplete="off"></div><div><label for="op">Protein g (if you know)</label><input id="op" inputmode="numeric" autocomplete="off"></div></div>
      <button class="block">Add with these numbers</button></details></form>
    <a class="btn primary block" href="#health">Done</a>`;
  let n = 0;
  const put = (f) => {
    // Saved without a redraw, so you can keep tapping from the same place.
    const s = structuredClone(state()); (((s.days[d] ??= {}).meals) ??= []).push({ id: newId(), n: f.name, kcal: f.kcal ?? null, p: f.p || 0, v: f.v || 0, ...(f.r ? { r: f.r } : {}) });
    mine = true; data.health.set(s); mine = false;
    n++; $('#count').textContent = `✓ ${n} added`; toast(`Added ${f.name}`);
  };
  on('#guess', () => $('#own').scrollIntoView({ block: 'start' }));
  on('.size', (e) => {
    const s = SIZES[Number(e.dataset.s)];
    put({ name: $('#on').value.trim() || s.name, kcal: s.kcal, p: s.p, v: $('#ov').checked ? 1 : 0 }); $('#own').reset();
  });
  on('.food[data-i]', (e) => put(items[Number(e.dataset.i)]));
  on('#own', (e, ev) => {
    ev.preventDefault();
    const num = (id) => { const v = $(id).value.trim(); return v === '' ? null : Number(v); };
    const f = { name: $('#on').value.trim(), kcal: num('#ok'), p: num('#op'), v: $('#ov').checked ? 1 : 0 };
    const bad = (x) => x !== null && !(x >= 0 && x <= 5000);
    if (!f.name || f.kcal === null || bad(f.kcal) || bad(f.p)) { $('#oerr').textContent = !f.name ? 'Type what it was, or just tap a size.' : f.kcal === null ? 'Tap a size, or type the calories below.' : 'Type numbers only.'; return; }
    $('#oerr').textContent = ''; put(f); e.reset();
  }, 'submit');
}

// ---------- recipes ----------
const FILTERS = { all: ['All', () => true], quick: ['10 min', r => r.min <= 10], breakfast: ['Breakfast', r => r.kind === 'breakfast'], batch: ['Cook once, eat 2-4 times', r => r.kind === 'batch'], own: ['From my notes', r => r.own || r.mine] };
const useLink = '<a class="btn block" href="#health/use" style="margin:8px 0 12px">What can I cook with what I have left?</a>';
// Food left at home: tap it, see what it makes.
function useScreen() {
  const h = state(), t = today(), old = !h.main.have || Math.abs(Date.parse(t) - Date.parse(h.main.have.d)) > 5 * 864e5, ids = old ? [] : h.main.have.ids, u = useUp(h, t);
  const trip = lastTrip(h, t), others = Object.values(ING).filter(i => i.section !== 'home' && !trip.includes(i.id)).map(i => i.id);
  const chips = (l) => `<div class="chips">${l.map(id => `<button type="button" data-have="${id}" aria-pressed="${ids.includes(id)}" class="${ids.includes(id) ? 'primary' : ''}">${ING[id].name}</button>`).join('')}</div>`;
  const list = (l) => l.map(([id, g]) => { const x = ING[id], n = x.name.toLowerCase(), a = amount(x, g); return x.pieceName && n.includes(x.pieceName) ? a : `${n} ${a}`; }).join(', ');
  const card = ({ r, use, miss }) => `<a class="card chapter" href="#health/cook/${esc(r.id)}/use"><div class="grow"><div class="name">${esc(r.name)}</div><div class="muted small">${r.min} min${r.serves > 1 ? ` · ${r.serves} meals` : ''} · uses ${list(use)}</div>${miss.length ? `<div class="small"><b>Buy:</b> ${list(miss)}</div>` : ''}</div><span class="muted">›</span></a>`;
  const pd = h.main.period, soon = pd && pd.from >= t && ids.length && !shopStarted(h.main.got);
  app.innerHTML = `${nav('cook')}<h1>What do you have left?</h1>
    <p class="muted">Tap everything you still have. No need to add rice or seasonings.</p>
    ${trip.length ? `${chips(trip)}<details id="d-else"><summary>Something else</summary>${chips(others)}</details>` : chips(others)}
    ${ids.length ? `<h2>You can cook this now</h2>${u.now.slice(0, 8).map(card).join('') || '<p class="muted">Nothing with only these. Look below.</p>'}
      ${u.almost.length ? `<h2>Buy only 1 or 2 things</h2>${u.almost.slice(0, 6).map(card).join('')}` : ''}
      <p class="muted small">Amounts are for the whole recipe. Have a bit less? Just make a smaller one. Check the dates, and throw away anything that looks or smells wrong.</p>
      ${soon ? `<section class="card"><h2>Next plan: ${span(pd)}</h2><p>Use this food in the first days, so nothing is left over.</p><button type="button" id="usefirst" class="block">Plan it in first</button></section>` : '<p class="small">When you plan your next meals, this food is used in the first days.</p>'}
      <button type="button" id="nohave" class="block">Clear</button>` : ''}`;
  on('[data-have]', (e) => change(x => { const id = e.dataset.have; x.main.have = { d: t, ids: ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id] }; }));
  on('#nohave', () => change(x => { delete x.main.have; }));
  on('#usefirst', () => { if (!confirm(`Make the plan for ${span(pd)} again, using this food first?`)) return; change(x => { x.main = startPlan(x, pd, occ, settings()); }); toast('Planned in first'); location.hash = '#health/week'; });
}
function cookScreen() {
  const h = state(), all = allRecipes(h.main), shown = all.filter(r => !h.main.hidden.includes(r.id) && FILTERS[filter][1](r)).sort((a, b) => a.min - b.min);
  const hidden = all.filter(r => h.main.hidden.includes(r.id));
  app.innerHTML = `${nav('cook')}
    ${useLink}
    <div class="chips">${Object.entries(FILTERS).map(([k, [l]]) => `<button type="button" data-f="${k}" class="${filter === k ? 'primary' : ''}">${l}</button>`).join('')}</div>
    ${shown.map(r => `<a class="card chapter" href="#health/cook/${esc(r.id)}"><div class="grow"><div class="name">${esc(r.name)}</div><div class="muted">${r.min} min · ${kcal(r.kcal)}${r.own ? '' : ` · ${veg(r.v)}`}${r.serves > 1 ? ` · ${r.serves} meals` : ''}</div></div><span class="muted">›</span></a>`).join('') || '<p class="muted">Nothing here yet.</p>'}
    <a class="btn block" href="#health/new">Add my own recipe</a>
    ${hidden.length ? `<details id="d-hid"><summary>Hidden recipes (${hidden.length})</summary>${hidden.map(r => `<div class="row use"><span class="grow">${esc(r.name)}</span><button type="button" class="link" data-show="${esc(r.id)}">Show again</button></div>`).join('')}</details>` : ''}`;
  on('[data-f]', (e) => { filter = e.dataset.f; render(); });
  on('[data-show]', (e) => change(x => { x.main.hidden = x.main.hidden.filter(i => i !== e.dataset.show); }));
}

function recipeScreen(id) {
  const h = state(), r = recipe(h.main, id);
  if (!r) { location.replace('#health/cook'); return; }
  const d = eatDate(today(), nowMin()), hidden = h.main.hidden.includes(id);
  const fmt = ([i, g]) => { const x = ING[i]; return `<tr><td>${x.name} <span class="muted jp">${x.jp}</span></td><td>${measure(x, g)}</td></tr>`; };
  const rice = r.ing.find(([i]) => i === 'rice'), dry = rice && !r.steps.some(s => /dry rice/.test(s)) && dryRice(rice[1]);
  app.innerHTML = `<h1>${esc(r.name)}</h1>
    <p class="muted">${r.min} minutes · makes ${r.serves === 1 ? '1 meal' : `${r.serves} meals`}${r.own ? '' : ` · about ${yen(r.yen)} each`}</p>
    <p>One meal: <b>${kcal(r.kcal)}</b>${r.p ? `, ${r.p} g protein` : ''}${r.v ? `, ${r.v} handfuls of vegetables` : ''}</p>
    ${r.note ? `<p class="muted">${esc(r.note)}</p>` : ''}
    <div class="two"><button type="button" id="eat" class="primary">I ate this</button><button type="button" id="plan">Cook it tonight</button></div>
    ${r.ing.length ? `<h2>You need</h2><table class="sum">${r.ing.map(fmt).join('')}</table>${r.serves > 1 ? `<p class="muted small">These amounts are for all ${r.serves} meals together.</p>` : ''}${dry ? `<p class="muted small">Rice: ${rice[1]} g cooked is about ${dry.dry} g dry rice with ${dry.water} ml water.${dry.dry < 150 ? ' Easier: cook 1 rice cup (150 g dry, 210 ml water), weigh out what you need and freeze the rest.' : ''}</p>` : ''}` : ''}
    ${r.own && r.lines.length ? `<h2>You need</h2><ul>${r.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
    ${r.steps.length ? `<h2>Steps</h2><ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    ${r.link ? `<p><a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">Open the video or page</a></p>` : ''}
    ${r.serves > 1 ? '<p class="muted small">In the fridge it keeps about 2 days. Freeze what you won\'t eat by then. Heat it until it steams.</p>' : ''}
    ${r.own ? `<a class="btn block" href="#health/new/${esc(id)}">Change this recipe</a>` : `<button type="button" id="hide" class="block">${hidden ? 'Show this recipe again' : 'I don\'t like this one'}</button>`}`;
  on('#eat', () => { changeDay(d, x => logRecipe(x, r)); toast('Added to today'); location.hash = '#health'; });
  on('#plan', () => { change(x => { x.main.plan = refill(x, setDinner(x, d, id)); }); toast(dinnerRoom(occ(d), settings()).staff ? 'Planned, but you have a staff meal today' : 'Planned for tonight'); location.hash = '#health'; });
  on('#hide', () => {
    change(x => { x.main.hidden = hidden ? x.main.hidden.filter(i => i !== id) : [...x.main.hidden, id];
      if (!hidden) for (const [day, y] of Object.entries(x.main.plan)) if (day >= today() && y.r === id && y.t === 'cook') x.main.plan = refill(x, swapDinner(x, day, occ(day), settings()));
      if (!hidden) for (const [day, y] of Object.entries(x.main.morning || {})) if (day >= today() && y === id) x.main.morning = swapMorning(x, day); });
    toast(hidden ? 'Back in the list' : 'It won\'t be suggested again'); location.hash = '#health/cook';
  });
}

function ownScreen(id) {
  const r = state().main.own.find(x => x.id === id);
  const v = (k) => esc(r?.[k] ?? '');
  app.innerHTML = `<h1>${r ? 'Change my recipe' : 'Add my own recipe'}</h1><p class="muted">Only the name is needed. You can fill in the rest later.</p>
    <form id="rf"><label for="rn">Name</label><input id="rn" maxlength="80" autocomplete="off" value="${v('name')}">
      <label for="rl">Link to the video or page</label><input id="rl" inputmode="url" autocomplete="off" placeholder="https://" value="${v('link')}">
      <div class="two"><div><label for="rm">Minutes to make</label><input id="rm" inputmode="numeric" autocomplete="off" placeholder="20" value="${v('min')}"></div><div><label for="rk">Calories (if you know)</label><input id="rk" inputmode="numeric" autocomplete="off" value="${v('kcal')}"></div></div>
      <label for="ri">Ingredients, one on each line (they go on your shopping list)</label><textarea id="ri" class="plain" rows="5">${esc((r?.lines || []).join('\n'))}</textarea>
      <label for="rs">Steps, one on each line</label><textarea id="rs" class="plain" rows="5">${esc((r?.steps || []).join('\n'))}</textarea>
      <p id="rerr" class="err" role="alert"></p><button class="primary block">Save recipe</button></form>
    ${r ? '<p><button type="button" id="rdel" class="danger block">Delete this recipe</button></p>' : ''}`;
  on('#rf', (e, ev) => {
    ev.preventDefault();
    const num = (s) => { const x = $(s).value.trim(); return x === '' ? null : Number(x); };
    const name = $('#rn').value.trim(), link = $('#rl').value.trim(), min = num('#rm'), k = num('#rk');
    const err = !name ? 'Give it a name.' : link && !/^https?:\/\//i.test(link) ? 'The link should start with https://' : (min !== null && !(min >= 1 && min <= 600)) || (k !== null && !(k >= 0 && k <= 5000)) ? 'Type numbers only for minutes and calories.' : '';
    if (err) { $('#rerr').textContent = err; return; }
    const split = (s) => $(s).value.split('\n').map(x => x.trim()).filter(Boolean);
    const next = { id: r?.id || `own-${newId()}`, name, link, min: min ?? 20, kcal: k, p: r?.p || 0, v: r?.v || 0, lines: split('#ri'), steps: split('#rs') };
    mine = true; const h = structuredClone(state()); h.main.own = [...h.main.own.filter(x => x.id !== next.id), next]; data.health.set(h); mine = false;
    toast('Recipe saved'); location.hash = `#health/cook/${next.id}`;
  }, 'submit');
  on('#rdel', () => {
    if (!confirm(`Delete ${r.name}?`)) return;
    mine = true; const h = structuredClone(state()); h.main.own = h.main.own.filter(x => x.id !== r.id); data.health.set(h); mine = false;
    location.hash = '#health/cook';
  });
}

// ---------- shopping ----------
function foodMoney() {
  const m = data.money.get(), month = today().slice(0, 7);
  return m.start && m.months[month]?.confirmed ? planChain(m, m.months, {}, month)[month]?.final.food ?? null : null;
}
function shopScreen() {
  const h = state(), l = shoppingList(h, today(), occ, settings()), got = h.main.got, food = foodMoney(), pd = h.main.period;
  const row = (key, text, sub, done = got[key]) => `<label class="check buy ${done ? 'gotit' : ''}"><input type="checkbox" data-got="${esc(key)}" ${done ? 'checked' : ''}><span class="grow">${text}</span><span class="muted">${sub}</span></label>`;
  // A dinner added after shopping: ask only for what is missing.
  const item = (i) => { const had = bought(got, i.id), more = had > 0 && had < i.total; return row(`${i.id}@${i.total}`, `${i.name} <span class="muted jp">${i.jp}</span>${i.left ? '<br><span class="good small">You have some left</span>' : ''}`, more ? `${amount(ING[i.id], i.total - had)} more` : i.text, had >= i.total); };
  const empty = !l.items.length && !l.own.length;
  app.innerHTML = `${nav('shop')}<h1>Shopping list</h1>
    ${empty ? '<p class="muted">The list is made from your planned meals. Nothing is planned yet.</p><a class="btn primary block" href="#health/week">Plan my meals</a>' + useLink : `
    <p class="muted">${pd ? `For your meals on <b>${span(pd)}</b>${today() > pd.from ? ', from today on' : ''}. ` : 'For your planned dinners. '}Tap what you have or have bought. Staples like rice and soy sauce come after the food.</p>
    ${l.skipped ? `<p class="small"><b>You skipped ${l.skipped} breakfast${l.skipped === 1 ? '' : 's'} before this.</b> Look for leftover bread, eggs and cans at home first.</p>` : ''}
    ${useLink}
    ${l.before.length ? `<p class="small">Not on this list: ${l.before.map(x => `<a href="#health/cook/${esc(x.r)}">${esc(recipe(h.main, x.r).name)}</a> (${dayLabel(x.d)})`).join(', ')}, because this list starts on ${dm(pd.from)}.</p>` : ''}
    ${Object.entries(SECTIONS).filter(([k]) => k !== 'home').map(([k, name]) => { const x = l.items.filter(i => i.section === k); return x.length ? `<section class="card"><h2>${name}</h2>${x.map(item).join('')}</section>` : ''; }).join('')}
    ${l.own.length ? `<section class="card"><h2>From my own recipes</h2>${[...new Set(l.own)].map(x => row(`own:${x}`, esc(x), '')).join('')}</section>` : ''}
    ${l.home.length ? `<section class="card"><h2>${SECTIONS.home}</h2><p class="muted small">Tick what you have. Buy the ones left without a tick. Ticks stay when you make a new plan, so check the new amounts and untick anything you ran out of.</p>${l.home.map(i => row(i.id, `${i.name} <span class="muted jp">${i.jp}</span>`, i.text)).join('')}</section>` : ''}
    ${(l.freeze.length || l.chop.length) && today() <= addDays(pd.from, 2) ? `<section class="card"><h2>When you get home: freeze these</h2>
      <p class="muted small">One bag for each dinner, pressed flat. Do it the day you buy them.${l.items.some(i => i.id === 'bread') ? ' Freeze the bread too, and toast it from frozen.' : ''}</p>
      ${l.freeze.map(f => `<p><b>${f.name}</b><br>${f.bags.map(g => `${g} g`).join(' · ')}</p>`).join('')}
      ${l.chop.length ? `<p><b>${l.chop.join(', ')}</b><br>Cut, then freeze what you won't use in the first few days. Cook it from frozen.</p>` : ''}
      <p class="muted small">Meat for the first 2 days stays in the fridge. Check the dates on tofu and eggs.</p></section>` : ''}
    <p>About <b>${yen(l.yen)}</b> of food.${food ? ` Try to stay under <b>${pd ? `${yen(Math.floor(food * pd.days / 3040) * 100)}</b> for these ${pd.days} days` : `${yen(Math.floor(food / 430) * 100)}</b> a week`}. That is this trip's share of your ${yen(food)} food money for the month.` : ''}</p>
    <p class="muted small">This doesn't count staples. Prices are guesses, and shops sell bigger packs, so you may pay more at the till.</p>`}`;
  on('[data-got]', (e) => change(x => { const k = e.dataset.got, id = k.split('@')[0], g = x.main.got; if (!k.startsWith('own:')) for (const o of Object.keys(g)) if (o === id || o.startsWith(`${id}@`)) delete g[o]; if (e.checked) g[k] = true; else delete g[k]; }), 'change');
}

// ---------- week ----------
function weekScreen() {
  const h = state(), t = today(), w = weekLook(h, t, occ, settings()), f = sleepFeel(h);
  const pd = h.main.period, ahead = Object.keys(h.main.plan).filter(d => d >= t).sort(), has = ahead.length > 0;
  const dates = has ? Array.from({ length: Math.min(40, Math.round((Date.parse(ahead.at(-1)) - Date.parse(ahead[0])) / 864e5) + 1) }, (_, i) => addDays(ahead[0], i)) : [];
  const choices = periods(t), spare = (h.main.spare || []).map(id => recipe(h.main, id)).filter(Boolean);
  const hasAm = Object.keys(h.main.morning || {}).some(d => d >= t);
  const choose = `<p style="margin-bottom:8px">Which days are you shopping for?</p>
      ${choices.map((p, i) => `<button type="button" class="block" data-period="${i}" style="margin-bottom:8px"><b>${span(p)}</b><br><span class="muted small">${p.half ? `${p.days} days${p.from === t ? ', from today' : ''}` : '2 weeks from today'}</span></button>`).join('')}
      <details id="d-dates"><summary>Other dates</summary><form id="pf" class="two"><div><label for="pa">First day</label><input id="pa" type="date" min="${t}" value="${t}"></div><div><label for="pz">Last day</label><input id="pz" type="date" min="${t}" value="${addDays(t, 13)}"></div>
      <button class="block" style="grid-column:1/-1">Plan these days</button></form><p id="perr" class="err small" role="alert"></p></details>`;
  const line = (d) => {
    const x = dinnerOn(h, d, occ(d), settings()), r = x.r && recipe(h.main, x.r);
    const am = recipe(h.main, h.main.morning?.[d]);
    const meal = (label, body, btn) => `<div class="plan-meal"><div class="grow"><span class="muted small">${label}</span><br>${body}</div>${btn}</div>`;
    const dinner = `${x.t === 'staff' ? 'Staff meal' : r ? `<a href="#health/cook/${esc(r.id)}">${esc(r.name)}</a>` : '<span class="muted">Nothing planned</span>'}${h.main.changed?.includes(d) ? '<div class="good small">Changed to fit your schedule</div>' : ''}`;
    return `<div class="plan-day"><b>${dayLabel(d)}</b><div class="grow">${am ? meal(`Breakfast · ${am.min} min`, `<a href="#health/cook/${esc(am.id)}">${esc(am.name)}</a>`, eaten(h.days[d], am.id) ? '' : `<button type="button" class="link" data-swapam="${d}" aria-label="Change breakfast for ${dayLabel(d)}">Change</button>`) : ''}
      ${meal(`Dinner${r && x.t !== 'staff' ? ` · ${x.t === 'left' ? 'leftovers' : `${r.min} min`}` : ''}`, dinner, x.t === 'staff' || eaten(h.days[d], x.r) ? '' : `<button type="button" class="link" data-swap="${d}" aria-label="Change dinner for ${dayLabel(d)}">Change</button>`)}</div></div>`;
  };
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, none = '<span class="muted">not enough yet</span>';
  app.innerHTML = `${nav('week')}
    <section class="card"><h2>${has ? `Meals${pd && lastDay(pd) >= t ? ` · ${span({ from: dates[0], days: dates.length })}` : ''}` : 'Plan my meals'}</h2>
      ${has ? `<a class="btn primary block" href="#health/shop">See the shopping list</a>${useLink}
        ${dates.slice(0, 7).map(line).join('')}
        ${dates.length > 7 ? `<details id="d-more"><summary>Show the other ${dates.length - 7} days</summary>${dates.slice(7).map(line).join('')}</details>` : ''}
        ${spare.length ? `<p class="small"><b>Lost its day because of a shift:</b> ${spare.map(r => `<a href="#health/cook/${esc(r.id)}">${esc(r.name)}</a>`).join(', ')}. Already bought the food? Keep it in the freezer. It comes back if a day opens up.</p>` : ''}
        ${pd ? '<p class="muted small">Shifts can still change. Update your Schedule and the dinners here follow.</p>' : ''}
        ${pd && lastDay(pd) >= t && !hasAm ? '<button type="button" id="addam" class="block primary" style="margin-bottom:8px">Add breakfasts to this plan</button>' : ''}
        <button type="button" id="erase" class="block">Erase this plan</button>
        <details id="d-new" ${pd && lastDay(pd) >= t ? '' : 'open'}><summary>Make a new plan or choose other days</summary>${choose}</details>
        <p class="muted small">A new plan is only made when you choose the days yourself.</p>`
    : `<p class="muted">Picks breakfasts and dinners that fit your classes and shifts, and makes one shopping list for all of them. Food that spoils fast is only planned for the first days.</p>${choose}${useLink}`}</section>
    <section class="card"><h2>One thing to try</h2><p><b>${w.tip.text}</b></p></section>
    <section class="card"><h2>Your last 7 days</h2><table class="sum">
      ${row('Sleep', w.sleep ? `${hours(w.sleep)} a night` : none)}
      ${row('Feeling in the morning', w.feel ? FEEL[Math.round(w.feel) - 1] : none)}
      ${row('Calories', w.kcal ? `about ${w.kcal} a day` : none)}
      ${row('Protein', w.p !== null ? `about ${w.p} g a day` : none)}
      ${row('Vegetables & fruit', w.v !== null ? `${w.v} handfuls a day` : none)}
      ${row('Home-cooked meals', w.cooked)}${row('Days you biked', w.bike)}</table>
      <p class="muted small">Only days you filled in are counted.</p>
      ${f ? `<p class="small">After 7 hours or more of sleep, your mornings feel <b>${FEEL[Math.round(f.long) - 1].toLowerCase()}</b> on average. After less, <b>${FEEL[Math.round(f.short) - 1].toLowerCase()}</b>.</p>` : ''}</section>
    <p class="muted small">Still tired after 2-3 weeks of good sleep? Ask your school's health centre or a doctor.</p>`;
  on('#addam', () => { change(x => { x.main = addMornings(x, t, occ); }); toast('Breakfasts added to the plan and the list'); });
  const start = (p) => {
    if (ahead.some(d => d >= p.from) && !confirm(`Replace the meals from ${dm(p.from)} on?`)) return;
    app.querySelector('#d-new')?.removeAttribute('open');
    change(x => { x.main = startPlan(x, p, occ, settings()); }); toast(`Planned ${span(p)}`); scrollTo(0, 0);
  };
  on('#erase', () => { if (confirm('Erase all planned meals from today on, and the shopping list? Your staples stay ticked.')) { change(x => { x.main = erasePlan(x, t); }); toast('Erased'); scrollTo(0, 0); } });
  on('[data-period]', (e) => start(choices[Number(e.dataset.period)]));
  on('#pf', (e, ev) => {
    ev.preventDefault();
    const a = $('#pa').value, z = $('#pz').value, n = a && z ? Math.round((Date.parse(z) - Date.parse(a)) / 864e5) + 1 : 0;
    if (!(a >= t) || n < 1) { $('#perr').textContent = 'Pick a first day from today on, and a last day after it.'; return; }
    if (n > 21) { $('#perr').textContent = 'Up to 3 weeks at a time, so the food stays good.'; return; }
    start({ from: a, days: n });
  }, 'submit');
  on('[data-swapam]', (e) => change(x => { x.main.morning = swapMorning(x, e.dataset.swapam); }));
  on('[data-swap]', (e) => change(x => { x.main.plan = refill(x, swapDinner(x, e.dataset.swap, occ(e.dataset.swap), settings())); }));
}

// ---------- details ----------
function settingsScreen() {
  const m = state().main, p = m.profile, first = !m.started;
  const opt = (name, val, cur, label) => `<option value="${val}" ${cur === val ? 'selected' : ''}>${label}</option>`;
  app.innerHTML = `<h1>${first ? 'A few details' : 'My details'}</h1>
    <form id="sf"><section class="card"><h2>Sleep</h2>
      <div class="two" style="margin-top:0"><div><label for="sw">I want to be up at</label><input id="sw" inputmode="decimal" autocomplete="off" value="${m.wake}"></div>
      <div><label for="ss">Hours of sleep</label><select id="ss">${[420, 450, 480, 510, 540].map(x => opt('ss', x, m.sleepMin, hours(x))).join('')}</select></div></div>
      <p class="muted small">If a class or shift starts early, the wake-up time moves earlier by itself.</p></section>
    <section class="card"><h2>Food (you can skip this)</h2><p class="muted small">Used to work out how much you need. A guess is fine, and only you can see it.</p>
      <div class="two"><div><label for="ph">Height (cm)</label><input id="ph" inputmode="decimal" autocomplete="off" value="${p.height ?? ''}"></div><div><label for="pw">Weight (kg)</label><input id="pw" inputmode="decimal" autocomplete="off" value="${p.weight ?? ''}"></div>
      <div><label for="pb">Year you were born</label><input id="pb" inputmode="numeric" autocomplete="off" placeholder="2000" value="${p.born ?? ''}"></div><div><label for="px">Sex (changes the calories)</label><select id="px">${opt('px', '', p.sex ?? '', 'Skip')}${opt('px', 'm', p.sex, 'Male')}${opt('px', 'f', p.sex, 'Female')}</select></div></div>
      <label for="pg">Calories</label><select id="pg">${opt('pg', '', p.goal ?? '', 'Eat enough to stay the same')}${opt('pg', 'lose', p.goal, 'Slowly lose a little weight')}</select>
      <p class="muted small">While you are very tired, "stay the same" is the better choice.</p></section>
    <p id="serr" class="err" role="alert"></p><button class="primary block">${first ? 'Start' : 'Save'}</button></form>`;
  on('#sf', (e, ev) => {
    ev.preventDefault();
    const wake = parseTime($('#sw').value), prof = {};
    let bad = wake ? '' : 'Type the time like 7:45.';
    for (const [id, k, lo, hi, name] of [['#ph', 'height', 100, 250, 'height in cm'], ['#pw', 'weight', 30, 300, 'weight in kg'], ['#pb', 'born', 1900, Number(today().slice(0, 4)), 'birth year']]) {
      const s = $(id).value.trim(); if (!s) continue;
      const x = Number(s); if (x >= lo && x <= hi) prof[k] = x; else bad ||= `Check your ${name}.`;
    }
    if (bad) { $('#serr').textContent = bad; return; }
    if ($('#px').value) prof.sex = $('#px').value;
    if ($('#pg').value) prof.goal = $('#pg').value;
    mine = true; const h = structuredClone(state()); Object.assign(h.main, { started: true, wake, sleepMin: Number($('#ss').value), profile: prof }); data.health.set(h); mine = false;
    toast('Saved'); location.hash = '#health';
  }, 'submit');
}
