// Schedule tool UI. Screens:
//  #schedule[/week/<date>]   week list (default)      #schedule/month/<YYYY-MM>  month grid + pay
//  #schedule/new/<date>      add event                #schedule/edit/<id>/<date> edit event (date = tapped occurrence)
//  #schedule/money[/<year>]  yearly income tracker    #schedule/settings         pay settings + import/export
import { PERIODS, validateEvent, expandEvents, shiftsFrom, newId, cleanEvent, parseTime } from './events.js';
import { shiftPay, weekHours, monthSummary, yearTracker, rateFor, addDays, mondayOf, parseDate, toMin, jobFor, jobKey, dayPay, slipTotals } from './pay.js';
import { slipDue, monthName, dayName } from './next.js';
import { cleanJobs, cleanSlip, cleanSlips, SLIP_FIELDS } from './data.js';

const app = document.getElementById('app');
let data = null, screen = null, params = [];
let redrawSettingsOnce = false; // after adding/removing a rate, show the saved list

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = (n) => (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US');
const hm = (min) => `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} m` : ''}`;
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const todayTokyo = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
const dayLabel = (d) => `${DOW[(parseDate(d).getUTCDay() + 6) % 7]} ${Number(d.slice(8))} ${MON[Number(d.slice(5, 7)) - 1]}`;
const monthLabel = (m) => `${MON[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
const addMonths = (m, n) => {
  const [y, mo] = m.split('-').map(Number);
  const t = y * 12 + (mo - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
};
const lastDay = (m) => addDays(`${addMonths(m, 1)}-01`, -1);
// Tracker year that today's work will be paid in (Dec work → next year).
const currentTaxYear = () => { const t = todayTokyo(); return Number(t.slice(0, 4)) + (t.slice(5, 7) === '12' ? 1 : 0); };

// A time box you can type into ("17:00", "1700", "5pm"…), with a 🕒 button for the picker.
const timeField = (id, label, value) => `<div><label for="${id}">${label}</label>
  <div class="timebox"><input id="${id}" name="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="17:00" value="${esc(value)}">
  <button type="button" class="pick" data-for="${id}" aria-label="Choose ${label.toLowerCase()} from a list">🕒</button>
  <input type="time" class="picker" data-for="${id}" tabindex="-1" aria-hidden="true"></div></div>`;
const typedTime = (input) => parseTime(input.value) ?? input.value.trim();

function wireTimeFields(root) {
  root.querySelectorAll('.timebox').forEach(box => {
    const text = box.querySelector('input[type=text]'), picker = box.querySelector('.picker');
    text.addEventListener('blur', () => { const t = parseTime(text.value); if (t && t !== text.value) { text.value = t; text.dispatchEvent(new Event('input', { bubbles: true })); } });
    box.querySelector('.pick').onclick = () => {
      picker.value = parseTime(text.value) || '';
      try { picker.showPicker(); } catch { picker.focus(); picker.click(); }
    };
    const take = () => { if (picker.value) { text.value = picker.value; text.dispatchEvent(new Event('input', { bubbles: true })); } };
    picker.addEventListener('change', take);
    picker.addEventListener('input', take);
  });
}

const settings = () => data.settings.get();
const job = (id) => jobFor(settings(), id);
const occurrences = (from, to) => expandEvents(data.events.list(), from, to);
const shiftsBetween = (from, to) => shiftsFrom(occurrences(from, to));

function nav(active) {
  const t = todayTokyo();
  const tab = (key, href, label) => `<a class="tab ${active === key ? 'on' : ''}" href="${href}">${label}</a>`;
  return `<nav class="tabs">
    ${tab('week', '#schedule', 'Week')}${tab('month', `#schedule/month/${t.slice(0, 7)}`, 'Month')}
    ${tab('money', '#schedule/money', 'Income')}${tab('settings', '#schedule/settings', 'Settings')}
  </nav>${['week', 'month'].includes(active) ? slipBanner() : ''}`;
}

// A payslip that has arrived is offered here, whichever week or month is open.
function slipBanner() {
  const due = slipDue(data.events.list(), settings(), todayTokyo());
  return due ? `<a class="card chapter next" href="#schedule/slip/${due.month}"><span class="next-icon">🧾</span><div class="grow"><div class="name">Enter your payslip</div><div class="muted">Paid ${dayName(due.payday)}, for work in ${monthName(due.month)}</div></div><span class="muted">›</span></a>` : '';
}

function capBar(hours) {
  const cap = settings().weeklyCapHours;
  const pct = Math.min(100, (hours / cap) * 100);
  const cls = hours > cap ? 'bad' : hours > cap - 4 ? 'warn' : 'good';
  return `<div class="cap"><div class="row"><span class="grow">Work this week</span><b class="${cls}">${Math.round(hours * 10) / 10} / ${cap} h</b></div>
    <div class="meter"><div class="${cls}" style="width:${pct}%"></div></div></div>`;
}

function eventBlock(o, dayShifts = []) {
  const me = o.type === 'work' ? dayShifts.find(s => s.date === o.date && s.start === o.start && s.end === o.end && jobKey(s) === jobKey(o)) : null;
  const pay = o.type === 'work' ? (me ? dayPay(me, dayShifts, job(o.job)) : shiftPay({ ...o, ate: o.ate !== false }, job(o.job))) : null;
  const title = o.type === 'work' ? (o.title || job(o.job).name) : o.title;
  return `<a class="ev ${esc(o.type)}" href="#schedule/edit/${esc(o.id)}/${esc(o.date)}">
    <span class="ev-time">${esc(o.start)}–${esc(o.end)}</span>
    <span class="grow ev-title">${esc(title)}${o.repeatUntil ? ' <span class="muted">↻</span>' : ''}</span>
    ${pay ? `<span class="ev-pay">${yen(pay.net)}</span>` : ''}</a>`;
}

// ---------- week ----------
// Tapping the week/month title opens the phone's date/month picker to jump there.
function wireJump() {
  const inp = app.querySelector('.jumper');
  if (!inp) return;
  inp.addEventListener('change', () => {
    const v = inp.value;
    if (inp.dataset.to === 'month' && /^\d{4}-\d{2}$/.test(v)) location.hash = `#schedule/month/${v}`;
    if (inp.dataset.to === 'week' && DATE_RE.test(v)) location.hash = `#schedule/week/${v}`;
  });
  inp.addEventListener('click', () => { try { inp.showPicker(); } catch { /* the tap itself opens it */ } });
}

function renderWeek(date) {
  const today = todayTokyo();
  const mon = mondayOf(date && DATE_RE.test(date) ? date : today), sun = addDays(mon, 6);
  const occ = occurrences(mon, sun);
  const shifts = shiftsFrom(occ);
  const weekPay = shifts.reduce((t, s) => t + dayPay(s, shifts, job(s.job)).net, 0);
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  app.innerHTML = `${nav('week')}
    <div class="row navrow">
      <a class="btn" href="#schedule/week/${addDays(mon, -7)}" aria-label="Previous week">‹</a>
      <div class="grow center"><label class="jump"><b>${Number(mon.slice(8))} ${MON[Number(mon.slice(5, 7)) - 1]} – ${Number(sun.slice(8))} ${MON[Number(sun.slice(5, 7)) - 1]} ▾</b>
        <input type="date" class="jumper" data-to="week" value="${mon}" aria-label="Go to a date"></label>
        ${mon <= today && today <= sun ? '' : `<br><a href="#schedule/week/${today}" class="small">Back to today</a>`}</div>
      <a class="btn" href="#schedule/week/${addDays(mon, 7)}" aria-label="Next week">›</a>
    </div>
    ${capBar(weekHours(shifts, settings(), mon))}
    ${shifts.length ? `<p class="muted small">Shifts this week: ${shifts.length} · take-home ${yen(weekPay)}</p>` : ''}
    ${days.map(d => {
      const list = occ.filter(o => o.date === d);
      return `<section class="day ${d === today ? 'today' : ''}">
        <div class="row day-head"><span class="grow">${dayLabel(d)}</span>
          <a class="btn add" href="#schedule/new/${d}" aria-label="Add on ${dayLabel(d)}">+</a></div>
        ${list.map(o => eventBlock(o, shifts)).join('') || '<div class="muted small empty">—</div>'}
      </section>`;
    }).join('')}`;
  wireJump();
}

// ---------- month ----------
function renderMonth(month) {
  const today = todayTokyo();
  const m = /^\d{4}-\d{2}$/.test(month || '') ? month : today.slice(0, 7);
  const first = `${m}-01`, last = lastDay(m);
  const occ = occurrences(first, last);
  const shifts = shiftsFrom(occ);
  // One pay card per job: the main job always, other jobs only in months they have shifts.
  const jobIds = ['main', ...settings().otherJobs.map(o => o.id).filter(id => shifts.some(x => jobKey(x) === id))];
  const start = mondayOf(first);
  const cells = [];
  for (let d = start; d <= last || cells.length % 7; d = addDays(d, 1)) cells.push(d);
  app.innerHTML = `${nav('month')}
    <div class="row navrow">
      <a class="btn" href="#schedule/month/${addMonths(m, -1)}" aria-label="Previous month">‹</a>
      <div class="grow center"><label class="jump"><b>${monthLabel(m)} ▾</b>
        <input type="month" class="jumper" data-to="month" value="${m}" aria-label="Go to a month"></label>
        ${m === today.slice(0, 7) ? '' : `<br><a href="#schedule/month/${today.slice(0, 7)}" class="small">Back to this month</a>`}</div>
      <a class="btn" href="#schedule/month/${addMonths(m, 1)}" aria-label="Next month">›</a>
    </div>
    <div class="grid7">${DOW.map(x => `<div class="dow">${x}</div>`).join('')}
      ${cells.map(d => {
        const list = occ.filter(o => o.date === d);
        const types = [...new Set(list.map(o => o.type))];
        return `<a class="cell ${d.startsWith(m) ? '' : 'out'} ${d === today ? 'today' : ''}" href="#schedule/week/${d}">
          <span>${Number(d.slice(8))}</span><span class="dots">${types.map(t => `<i class="dot ${t}"></i>`).join('')}</span></a>`;
      }).join('')}
    </div>
    ${jobIds.map(id => payCard(monthSummary(shifts, settings(), m, id), m, jobIds.length > 1 ? job(id).name : '')).join('')}
    ${slipCard(monthSummary(shifts, settings(), m, 'main'), m)}
    <p class="muted small"><i class="dot class"></i> class <i class="dot work"></i> work <i class="dot other"></i> other</p>`;
  wireJump();
}

function payCard(sum, m, name) {
  return `<section class="card">
      <h2 style="margin-top:0">Pay for ${monthLabel(m)}${name ? ` · ${esc(name)}` : ''}</h2>
      <table class="sum">
        <tr><td>Shifts</td><td>${sum.shifts}</td></tr>
        <tr><td>Paid time</td><td>${hm(sum.paidMin)}</td></tr>
        <tr><td>Wages</td><td>${yen(sum.wage)}</td></tr>
        <tr><td>Transport</td><td>+${yen(sum.transport)}</td></tr>
        <tr><td>Meals (まかない)</td><td>−${yen(sum.meal)}</td></tr>
        <tr class="total"><td>Take-home</td><td>${yen(sum.net)}</td></tr>
      </table>
      <p class="muted small">Paid on ${dayLabel(sum.payday)} ${sum.payday.slice(0, 4)}. Before tax or other deductions.</p>
    </section>`;
}

// ---------- payslip ----------
// The month's payslip next to what the calendar says, so mistakes on either side show up.
function slipCard(sum, m) {
  const slip = settings().slips[m];
  if (!slip) {
    if (!sum.shifts) return '';
    const paid = `${dayLabel(sum.payday)} ${sum.payday.slice(0, 4)}`;
    // The slip for this month's work only exists from its payday on.
    if (todayTokyo() < sum.payday) return `<p class="muted small">The payslip for ${monthLabel(m)} work comes on ${paid}. The start screen will remind you.</p>`;
    return `<p><a class="btn block" href="#schedule/slip/${m}">Enter the payslip for ${monthLabel(m)} work (paid ${paid})</a></p>`;
  }
  const t = slipTotals(slip);
  const r = rateFor(job(), `${m}-15`);
  const shopMaths = Math.round(slip.regular * r.business + slip.prep * r.prep);
  const mark = (a, b, tol = 0) => Math.abs(a - b) <= tol ? '<span class="good">✓</span>' : `<span class="warn">${a > b ? '+' : '−'}${typeof a === 'number' && Math.abs(a - b) >= 100 ? yen(Math.abs(a - b)) : Math.round(Math.abs(a - b) * 100) / 100}</span>`;
  const h = (min) => Math.round(min / 60 * 100) / 100;
  const row = (label, cal, sl, diff) => `<tr><td>${label}</td><td>${cal}</td><td>${sl}</td><td>${diff ?? ''}</td></tr>`;
  return `<section class="card">
    <h2 style="margin-top:0">Payslip check · ${monthLabel(m)}</h2>
    <table class="sum slip">
      <tr><th></th><th>Calendar</th><th>Slip</th><th></th></tr>
      ${row('Days', sum.days, slip.days, mark(slip.days, sum.days))}
      ${row('営業 / 通常 h', h(sum.businessMin), slip.regular, mark(slip.regular, h(sum.businessMin)))}
      ${row('仕込み h', h(sum.prepMin), slip.prep, mark(slip.prep, h(sum.prepMin)))}
      ${row('Wages (基本給)', yen(sum.wage), yen(slip.base), mark(slip.base, sum.wage, 1))}
      ${slip.extra ? row('Other taxable (調整手当 …)', '—', yen(slip.extra)) : ''}
      ${row('Transport', yen(sum.transport), yen(slip.transport), mark(slip.transport, sum.transport))}
      ${row('Meals', yen(sum.meal), yen(slip.meal), mark(slip.meal, sum.meal))}
      <tr class="total"><td>Take-home</td><td>${yen(sum.net)}</td><td>${yen(slip.net)}</td><td>${mark(slip.net, sum.net, 1)}</td></tr>
    </table>
    <p class="small">Shop's maths: ${slip.regular} h × ${yen(r.business)} + ${slip.prep} h × ${yen(r.prep)} = ${yen(shopMaths)}
      ${Math.abs(shopMaths - slip.base) <= 1 ? '<span class="good">✓ matches 基本給</span>' : `<span class="warn">≠ 基本給 ${yen(slip.base)} (check the rate, or a wage change this month)</span>`}</p>
    ${t.otherDeductions ? `<p class="small warn">The slip's own sum is off by ${yen(t.otherDeductions)} (tax or another deduction?)</p>` : ''}
    ${slip.note ? `<p class="muted small">${esc(slip.note)}</p>` : ''}
    <p class="muted small">+ = the slip says more than the calendar. The yearly tracker uses the slip for this month.</p>
    <a class="btn block" href="#schedule/slip/${m}">Edit payslip</a>
  </section>`;
}

function renderSlip(month) {
  const m = /^\d{4}-(0[1-9]|1[0-2])$/.test(month || '') ? month : todayTokyo().slice(0, 7);
  const cur = settings().slips[m] || {};
  const sum = monthSummary(shiftsBetween(`${m}-01`, `${m}-31`), settings(), m, 'main');
  const hrs = (min) => Math.round(min / 60 * 100) / 100;
  const own = sum.shifts
    ? `If it is empty, use your own hours. Your Schedule says ${hrs(sum.businessMin)} 通常 and ${hrs(sum.prepMin)} 仕込. After you save, the site checks them against the pay.`
    : 'If it is empty, use the hours you wrote down yourself.';
  const f = (k, label, step = '1') => `<div><label for="sl-${k}">${label}</label><input id="sl-${k}" name="${k}" type="number" inputmode="decimal" min="0" step="${step}" value="${cur[k] ?? ''}"></div>`;
  app.innerHTML = `<h1>Payslip · ${monthLabel(m)} work</h1>
    <p class="muted small">Copy these numbers from the slip (給与支払明細書). Leave a box empty if it isn't on the slip.</p>
    <p class="muted small"><b>Hours:</b> look in the memo part at the bottom. ${own}</p>
    <form id="slf" novalidate>
      <div class="two">
        ${f('regular', '通常 (normal hours)', '0.25')}${f('prep', '仕込 (prep hours)', '0.25')}
        ${f('days', '出勤 (days worked)', '0.5')}${f('base', '基本給 (base pay) ¥')}
        ${f('extra', 'Extra pay ¥, added up (調整手当, 特別休日手当, ヘルプ, 紹介料 …)')}${f('transport', '非課税 交通 (transport) ¥, added up')}
        ${f('meal', '食事代控除 (meals) ¥')}${f('net', '差引支給額 (paid to you) ¥')}
      </div>
      <label for="sl-note">Note</label><input id="sl-note" name="note" value="${esc(cur.note || '')}" autocomplete="off">
      <p id="slerr" class="err" role="alert"></p>
      <button class="primary block">Save payslip</button>
    </form>
    ${settings().slips[m] ? '<p><button id="sldel" class="danger block">Delete this payslip</button></p>' : ''}
    <p><a class="btn block" href="#schedule/month/${m}">Cancel</a></p>`;
  const form = app.querySelector('#slf');
  form.onsubmit = (e) => {
    e.preventDefault();
    const raw = Object.fromEntries(SLIP_FIELDS.map(k => [k, form[k].value === '' ? 0 : Number(form[k].value)]));
    const c = cleanSlip({ ...raw, note: form.note.value });
    if (!c || !c.net) { app.querySelector('#slerr').textContent = 'Fill in at least 差引支給額 (paid to you). Numbers can\'t be negative.'; return; }
    data.settings.set({ ...settings(), slips: { ...settings().slips, [m]: c } });
    location.hash = `#schedule/month/${m}`;
  };
  app.querySelector('#sldel')?.addEventListener('click', () => {
    if (!confirm('Delete this payslip?')) return;
    const next = { ...settings().slips }; delete next[m];
    data.settings.set({ ...settings(), slips: next });
    location.hash = `#schedule/month/${m}`;
  });
}

// ---------- form ----------
function renderForm(id, date) {
  const existing = id ? data.events.list().find(e => e.id === id) : null;
  if (id && !existing) { location.hash = '#schedule'; return; }
  const ev = existing ? { ...existing } : {
    id: newId(), type: 'class', title: '', date: DATE_RE.test(date || '') ? date : todayTokyo(),
    start: PERIODS[0].start, end: PERIODS[0].end, ate: true,
  };
  const occDate = DATE_RE.test(date || '') ? date : ev.date;
  app.innerHTML = `
    <h1>${existing ? 'Edit' : 'Add'}</h1>
    <form id="evf" novalidate>
      <div class="seg" role="radiogroup">
        ${['class', 'work', 'other'].map(t => `<label><input type="radio" name="type" value="${t}" ${ev.type === t ? 'checked' : ''}><span>${t[0].toUpperCase() + t.slice(1)}</span></label>`).join('')}
      </div>
      ${settings().otherJobs.length ? `<div class="only-work"><label for="job">Job</label>
        <select id="job" name="job">${[{ id: 'main', name: settings().job.name }, ...settings().otherJobs]
          .map(o => `<option value="${esc(o.id)}" ${jobKey(ev) === o.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>` : ''}
      <label for="title">Title</label>
      <input id="title" name="title" value="${esc(ev.title)}" autocomplete="off">
      <div class="periods only-class"><span class="muted small">Period:</span>
        ${PERIODS.map(p => `<button type="button" class="pbtn" data-p="${p.n}">${p.n}</button>`).join('')}
      </div>
      <div class="two">
        <div><label for="date">Date</label><input id="date" name="date" type="date" value="${esc(ev.date)}"></div>
        <div></div>
        ${timeField('start', 'Start', ev.start)}
        ${timeField('end', 'End', ev.end)}
      </div>
      <label class="check"><input type="checkbox" name="repeat" ${ev.repeatUntil ? 'checked' : ''}> Repeats every week</label>
      <div class="repeat-until ${ev.repeatUntil ? '' : 'hidden'}"><label for="until">Until</label>
        <input id="until" name="until" type="date" value="${esc(ev.repeatUntil || '')}"></div>
      <label class="check only-work" id="ateRow"><input type="checkbox" name="ate" ${ev.ate !== false ? 'checked' : ''}> Ate staff meal (まかない −<span id="mealYen">${yen(job(ev.job).meal)}</span>)</label>
      <div id="preview" class="card only-work"></div>
      <label for="note">Note</label>
      <input id="note" name="note" value="${esc(ev.note || '')}" autocomplete="off">
      <p id="err" class="err" role="alert"></p>
      <button class="primary block">Save</button>
    </form>
    ${existing ? `<div class="two">
      ${existing.repeatUntil ? `<button id="skip" class="danger">Skip ${esc(dayLabel(occDate))} only</button>` : ''}
      <button id="del" class="danger">${existing.repeatUntil ? 'Delete all repeats' : 'Delete'}</button></div>` : ''}
    <p><a class="btn block" href="#schedule/week/${esc(occDate)}">Cancel</a></p>`;

  const f = app.querySelector('#evf');
  const read = () => {
    const type = f.type.value;
    const out = {
      ...ev, type, title: f.title.value.trim(), date: f.date.value, start: typedTime(f.start), end: typedTime(f.end),
      note: f.note.value.trim(),
    };
    if (f.repeat.checked) out.repeatUntil = f.until.value; else { delete out.repeatUntil; delete out.skipDates; }
    if (type === 'work') out.ate = f.ate.checked; else delete out.ate;
    if (type === 'work' && f.job && f.job.value !== 'main') out.job = f.job.value; else delete out.job;
    if (!out.note) delete out.note;
    return out;
  };
  const refresh = () => {
    const cur = read();
    app.querySelectorAll('.only-class').forEach(x => x.classList.toggle('hidden', cur.type !== 'class'));
    app.querySelectorAll('.only-work').forEach(x => x.classList.toggle('hidden', cur.type !== 'work'));
    const j = job(cur.job);
    f.title.placeholder = cur.type === 'work' ? j.name : cur.type === 'class' ? 'e.g. Modern Control Engineering' : 'e.g. Dentist';
    app.querySelector('#mealYen').textContent = yen(j.meal);
    if (cur.type === 'work') app.querySelector('#ateRow').classList.toggle('hidden', !j.meal);
    app.querySelector('.repeat-until').classList.toggle('hidden', !f.repeat.checked);
    const pv = app.querySelector('#preview');
    if (cur.type === 'work' && !validateEvent({ ...cur, repeatUntil: undefined })) {
      // Weekly hours with this shift (replacing its old version if editing).
      const mon = mondayOf(cur.date), sun = addDays(mon, 6);
      const others = shiftsFrom(expandEvents(data.events.list().filter(e => e.id !== ev.id), mon, sun));
      const meShift = { ...shiftsFrom([cur])[0] };
      const p = dayPay(meShift, [...others, meShift], j);
      const wk = weekHours([...others, { ...cur, ate: true }], settings(), cur.date);
      const cap = settings().weeklyCapHours;
      const r = rateFor(j, cur.date);
      pv.innerHTML = `<div><b>${hm(p.paidMin)}</b> paid${p.breakMin ? ` <span class="muted">(${p.breakMin} min break unpaid)</span>` : ''}</div>
        <div class="muted small">${j.flat ? `${hm(p.paidMin)} × ${yen(r.business)}` : `${p.prepMin ? `仕込み ${hm(p.prepMin)} × ${yen(r.prep)}` : ''}${p.prepMin && p.businessMin ? ' + ' : ''}${p.businessMin ? `営業 ${hm(p.businessMin)} × ${yen(r.business)}` : ''}`}</div>
        <div>${yen(p.wage)}${p.transport ? ` + ${yen(p.transport)} transport` : j.transport ? ' <span class="muted">(transport counted on the earlier shift)</span>' : ''}${p.meal ? ` − ${yen(p.meal)} meal` : ''} = <b>${yen(p.net)}</b></div>
        <div class="${wk > cap ? 'err' : 'muted'} small">That week: ${Math.round(wk * 10) / 10} / ${cap} h${wk > cap ? ' — over the limit!' : ''}</div>`;
    } else pv.innerHTML = '';
  };
  f.addEventListener('input', refresh);
  f.addEventListener('change', refresh);
  wireTimeFields(app);
  let pFirst = null;
  app.querySelectorAll('.pbtn').forEach(b => b.onclick = () => {
    const p = PERIODS[Number(b.dataset.p) - 1];
    // Tap one period, or tap a second later period to cover both (e.g. 3+4).
    if (pFirst && p.n > pFirst.n) { f.end.value = p.end; pFirst = null; }
    else { f.start.value = p.start; f.end.value = p.end; pFirst = p; }
    app.querySelectorAll('.pbtn').forEach(x => x.classList.toggle('on', toMin(PERIODS[x.dataset.p - 1].start) >= toMin(f.start.value) && toMin(PERIODS[x.dataset.p - 1].end) <= toMin(f.end.value)));
    refresh();
  });
  f.onsubmit = (e) => {
    e.preventDefault();
    const out = read();
    if (f.repeat.checked && !out.repeatUntil) { app.querySelector('#err').textContent = 'Pick the date it repeats until.'; return; }
    const err = validateEvent(out);
    if (err) { app.querySelector('#err').textContent = err; return; }
    if (out.type === 'work') {
      const mon = mondayOf(out.date), sun = addDays(mon, 6);
      const others = shiftsFrom(expandEvents(data.events.list().filter(x => x.id !== ev.id), mon, sun));
      const wk = weekHours([...others, { ...out, ate: true }], settings(), out.date);
      if (wk > settings().weeklyCapHours && !confirm(`That week would be ${Math.round(wk * 10) / 10} h — over your ${settings().weeklyCapHours} h limit. Save anyway?`)) return;
    }
    data.events.put(out);
    location.hash = `#schedule/week/${out.date}`;
  };
  app.querySelector('#del')?.addEventListener('click', () => {
    if (confirm(existing.repeatUntil ? 'Delete every week of this?' : 'Delete this?')) { data.events.remove(existing.id); location.hash = `#schedule/week/${occDate}`; }
  });
  app.querySelector('#skip')?.addEventListener('click', () => {
    data.events.put({ ...existing, skipDates: [...new Set([...(existing.skipDates || []), occDate])] });
    location.hash = `#schedule/week/${occDate}`;
  });
  refresh();
}

// ---------- money ----------
function renderMoney(yearParam) {
  const year = /^\d{4}$/.test(yearParam || '') ? Number(yearParam) : currentTaxYear();
  const s = settings();
  const shifts = shiftsBetween(`${year - 1}-12-01`, `${year}-11-30`);
  const t = yearTracker(shifts, s, year, todayTokyo());
  const max = Math.max(s.limits.main, s.limits.secondary, t.forecast) * 1.05;
  const pct = (v) => Math.min(100, (v / max) * 100);
  const cls = t.status === 'over' ? 'bad' : t.status === 'near' ? 'warn' : 'good';
  app.innerHTML = `${nav('money')}
    <div class="row navrow">
      <a class="btn" href="#schedule/money/${year - 1}" aria-label="Previous year">‹</a>
      <div class="grow center"><b>${year} income</b><br><span class="muted small">work Dec ${year - 1} – Nov ${year}, paid in ${year}</span></div>
      <a class="btn" href="#schedule/money/${year + 1}" aria-label="Next year">›</a>
    </div>
    <section class="card">
      <div class="big-num ${cls}">${yen(t.earned)}</div>
      <div class="muted small">earned so far (wages only)</div>
      <div class="track">
        <div class="track-earned" style="width:${pct(t.earned)}%"></div>
        <div class="track-forecast ${cls}" style="width:${pct(t.forecast)}%"></div>
        <div class="mark" style="left:${pct(s.limits.main)}%" title="Health insurance line"></div>
        <div class="mark second" style="left:${pct(s.limits.secondary)}%" title="Resident tax line"></div>
      </div>
      <table class="sum">
        <tr><td>Already in the calendar</td><td>+${yen(t.scheduled)}</td></tr>
        <tr><td>Forecast for the year</td><td class="${cls}"><b>${yen(t.forecast)}</b></td></tr>
        <tr><td>Health insurance line</td><td>${yen(s.limits.main)}</td></tr>
        <tr class="total"><td>${t.left >= 0 ? 'Room left' : 'Over by'}</td><td class="${cls}">${yen(Math.abs(t.left))}</td></tr>
        <tr><td>Resident tax line</td><td>${yen(s.limits.secondary)}</td></tr>
      </table>
      <p class="${cls}">${t.status === 'over' ? 'At this pace you will go over the health insurance line.' : t.status === 'near' ? 'Getting close to the line — slow down a little.' : 'On track to stay under the line.'}</p>
      ${t.hoursPerWeekLeft > 0 ? `<p class="muted small">To stay under it you can still work about <b>${t.hoursPerWeekLeft} h a week</b> on average for the rest of the year (on top of shifts already entered).</p>` : ''}
    </section>
    <h2>By month</h2>
    <table class="sum months">
      <tr><th>Work month</th><th>Wages</th><th>Paid</th></tr>
      ${t.months.map(m => `<tr class="${m.done ? '' : 'muted'}"><td>${monthLabel(m.month)}</td><td>${yen(m.wage)}${m.slip ? ' <span class="tag act">slip</span>' : ''}</td><td>${Number(m.payday.slice(5, 7))}/${Number(m.payday.slice(8))}</td></tr>`).join('')}
    </table>
    <p class="muted small">Forecast = earned + shifts already entered + your average month for months with nothing entered yet. Transport and meals are not income here. Check the line with Kyoto City's 国保 counter.</p>`;
}

// ---------- settings ----------
function renderSettings() {
  const s = settings(), j = s.job;
  const rates = [...j.rates].sort((a, b) => a.from.localeCompare(b.from));
  app.innerHTML = `${nav('settings')}
    <form id="sf" novalidate>
      <h2>Job</h2>
      <label for="jname">Name</label><input id="jname" name="jname" value="${esc(j.name)}">
      <div class="two">
        ${timeField('bs', 'Business hours from', j.businessStart)}
        ${timeField('be', 'to', j.businessEnd)}
      </div>
      <h2>Hourly wage</h2>
      <p class="muted small">Each rate applies from its date on. Add a new row when your wage changes — older shifts keep the old rate.</p>
      <table class="sum rates">
        <tr><th>From</th><th>営業中</th><th>仕込み</th><th>Meal</th><th></th></tr>
        ${rates.map((r, i) => `<tr><td>${esc(r.from === '2000-01-01' ? 'start' : r.from)}</td><td>${yen(r.business)}</td><td>${yen(r.prep)}</td><td>${yen(Number.isFinite(r.meal) ? r.meal : j.meal)}</td>
          <td>${rates.length > 1 ? `<button type="button" class="link danger" data-del="${i}" aria-label="Remove rate">✕</button>` : ''}</td></tr>`).join('')}
      </table>
      <div class="two three">
        <div><label for="rf">New rate from</label><input id="rf" name="rf" type="date"></div>
        <div><label for="rb">営業中 ¥/h</label><input id="rb" name="rb" type="number" inputmode="numeric" min="0"></div>
        <div><label for="rp">仕込み ¥/h</label><input id="rp" name="rp" type="number" inputmode="numeric" min="0"></div>
        <div><label for="rm">Meal ¥ (optional)</label><input id="rm" name="rm" type="number" inputmode="numeric" min="0"></div>
      </div>
      <button type="button" id="addrate" class="block">Add rate</button>
      <h2>Per shift</h2>
      <div class="two">
        <div><label for="bafter">Shift length that gets a break (min, 405 = 6 h 45 m)</label><input id="bafter" name="bafter" type="number" inputmode="numeric" value="${j.breakAfterMin}"></div>
        <div><label for="bmin">Unpaid break (min)</label><input id="bmin" name="bmin" type="number" inputmode="numeric" value="${j.breakMin}"></div>
        <div><label for="tr">Transport ¥</label><input id="tr" name="tr" type="number" inputmode="numeric" value="${j.transport}"></div>
        <div><label for="meal">Meal ¥</label><input id="meal" name="meal" type="number" inputmode="numeric" value="${j.meal}"></div>
        <div><label for="pd">Payday (next month)</label><input id="pd" name="pd" type="number" inputmode="numeric" min="1" max="28" value="${j.payday}"></div>
        <div><label for="cap">Weekly limit (h)</label><input id="cap" name="cap" type="number" inputmode="numeric" value="${s.weeklyCapHours}"></div>
      </div>
      <h2>Yearly lines (wages only)</h2>
      <div class="two">
        <div><label for="lm">Health insurance ¥</label><input id="lm" name="lm" type="number" inputmode="numeric" value="${s.limits.main}"></div>
        <div><label for="ls">Resident tax ¥</label><input id="ls" name="ls" type="number" inputmode="numeric" value="${s.limits.secondary}"></div>
      </div>
      <p id="serr" class="err" role="alert"></p>
      <button class="primary block">Save settings</button>
    </form>
    <h2>Other jobs</h2>
    <p class="muted small">Jobs paid one hourly rate (no 営業/仕込み). Pick the job when you add a work shift. Their wages count toward the weekly limit and the yearly lines.</p>
    ${s.otherJobs.length ? `<table class="sum rates">
      <tr><th>Job</th><th>¥/h</th><th>Transport</th><th>Meal</th><th></th></tr>
      ${s.otherJobs.map(o => `<tr><td>${esc(o.name)}</td><td>${yen(o.rate)}</td><td>${yen(o.transport)}</td><td>${yen(o.meal)}</td>
        <td><button type="button" class="link danger" data-deljob="${esc(o.id)}" aria-label="Remove ${esc(o.name)}">✕</button></td></tr>`).join('')}
    </table>` : ''}
    <form id="jf" novalidate>
      <label for="ojname">Name</label><input id="ojname" name="ojname" autocomplete="off" placeholder="e.g. Hotel">
      <div class="two">
        <div><label for="ojrate">Hourly wage ¥</label><input id="ojrate" name="ojrate" type="number" inputmode="numeric" min="0"></div>
        <div><label for="ojtr">Transport ¥ per shift</label><input id="ojtr" name="ojtr" type="number" inputmode="numeric" min="0" value="0"></div>
        <div><label for="ojmeal">Meal ¥ per shift</label><input id="ojmeal" name="ojmeal" type="number" inputmode="numeric" min="0" value="0"></div>
        <div><label for="ojpd">Payday (next month)</label><input id="ojpd" name="ojpd" type="number" inputmode="numeric" min="1" max="28" value="25"></div>
        <div><label for="ojbafter">Shift length that gets a break (min)</label><input id="ojbafter" name="ojbafter" type="number" inputmode="numeric" value="405"></div>
        <div><label for="ojbmin">Unpaid break (min)</label><input id="ojbmin" name="ojbmin" type="number" inputmode="numeric" value="45"></div>
      </div>
      <p id="jerr" class="err" role="alert"></p>
      <button class="block">Add job</button>
    </form>
    <h2>Events backup</h2>
    <div class="row">
      <button id="exp" class="grow">Export</button>
      <button id="imp" class="grow">Import</button>
      <input id="impFile" type="file" accept="application/json,.json" class="hidden">
    </div>`;
  const f = app.querySelector('#sf');
  wireTimeFields(app);
  const num = (name) => Number(f[name].value);
  const save = (nextJob, extra = {}) => { data.settings.set({ ...s, ...extra, job: nextJob }); toast('Saved'); };
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    redrawSettingsOnce = true;
    save({ ...j, rates: rates.filter((_, i) => i !== Number(b.dataset.del)) });
    if (data.mode === 'local') renderSettings();
  });
  app.querySelector('#addrate').onclick = () => {
    if (!DATE_RE.test(f.rf.value) || !(num('rb') > 0) || !(num('rp') > 0)) { app.querySelector('#serr').textContent = 'Fill in the date and both rates.'; return; }
    redrawSettingsOnce = true;
    save({ ...j, rates: [...rates.filter(r => r.from !== f.rf.value), { from: f.rf.value, business: num('rb'), prep: num('rp'), ...(f.rm.value !== '' && num('rm') >= 0 ? { meal: num('rm') } : {}) }] });
    if (data.mode === 'local') renderSettings();
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const vals = ['bafter', 'bmin', 'tr', 'meal', 'pd', 'cap', 'lm', 'ls'].map(num);
    const bs = parseTime(f.bs.value), be = parseTime(f.be.value);
    if (vals.some(v => !Number.isFinite(v) || v < 0) || num('pd') < 1 || num('pd') > 28 || !bs || !be || be <= bs) {
      app.querySelector('#serr').textContent = 'Check the numbers: no negatives, payday 1–28, business hours end after they start.';
      return;
    }
    save({ ...j, name: f.jname.value.trim() || 'Work', businessStart: bs, businessEnd: be,
      breakAfterMin: num('bafter'), breakMin: num('bmin'), transport: num('tr'), meal: num('meal'), payday: num('pd') },
      { weeklyCapHours: num('cap'), limits: { main: num('lm'), secondary: num('ls') } });
  };
  const jf = app.querySelector('#jf');
  const setJobs = (list) => {
    redrawSettingsOnce = true;
    data.settings.set({ ...settings(), otherJobs: list });
    if (data.mode === 'local') renderSettings();
  };
  jf.onsubmit = (e) => {
    e.preventDefault();
    const v = (n) => Number(jf[n].value);
    const nums = ['ojrate', 'ojtr', 'ojmeal', 'ojpd', 'ojbafter', 'ojbmin'].map(v);
    if (!jf.ojname.value.trim() || !(v('ojrate') > 0) || nums.some(x => !Number.isFinite(x) || x < 0) || v('ojpd') < 1 || v('ojpd') > 28) {
      app.querySelector('#jerr').textContent = 'Give it a name and an hourly wage; no negatives; payday 1–28.';
      return;
    }
    const o = { id: 'job-' + newId(), name: jf.ojname.value.trim(), rate: v('ojrate'), transport: v('ojtr'), meal: v('ojmeal'),
      payday: v('ojpd'), breakAfterMin: v('ojbafter'), breakMin: v('ojbmin') };
    setJobs([...s.otherJobs, ...cleanJobs([o])]);
    toast('Job added');
  };
  app.querySelectorAll('[data-deljob]').forEach(b => b.onclick = () => {
    const id = b.dataset.deljob, o = s.otherJobs.find(x => x.id === id);
    const n = data.events.list().filter(x => x.job === id).length;
    if (!confirm(`Remove ${o.name}?${n ? ` Its ${n} shift${n === 1 ? '' : 's'} will be paid as ${j.name} until you add the job back.` : ''}`)) return;
    setJobs(s.otherJobs.filter(x => x.id !== id));
  });
  app.querySelector('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify({ events: data.events.list(), otherJobs: settings().otherJobs, rates: settings().job.rates, slips: settings().slips }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `schedule-${todayTokyo()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const file = app.querySelector('#impFile');
  app.querySelector('#imp').onclick = () => file.click();
  file.onchange = async () => {
    try {
      const parsed = JSON.parse(await file.files[0].text());
      const list = Array.isArray(parsed) ? parsed : parsed?.events;
      if (!Array.isArray(list)) throw new Error('No events in this file.');
      const ok = list.map(cleanEvent).filter(Boolean);
      if (!ok.length) throw new Error('No valid events in this file.');
      // A file can also bring the other jobs its shifts use (same id = replaced).
      const jobs = cleanJobs(parsed?.otherJobs);
      // …and main-job wage rates (same "from" date = replaced).
      const newRates = cleanRates(parsed?.rates);
      const newSlips = cleanSlips(parsed?.slips);
      const slipNote = Object.keys(newSlips).length ? ` and ${Object.keys(newSlips).length} payslip${Object.keys(newSlips).length === 1 ? '' : 's'}` : '';
      const jobNote = jobs.length ? ` and ${jobs.length} other job${jobs.length === 1 ? '' : 's'} (${jobs.map(o => o.name).join(', ')})` : '';
      const rateNote = newRates.length ? `\n\nWage rates: ${newRates.map(r => `from ${r.from === '2000-01-01' ? 'start' : r.from} 営業 ¥${r.business} / 仕込み ¥${r.prep}${r.meal !== undefined ? ` / meal ¥${r.meal}` : ''}`).join('; ')}` : '';
      if (!confirm(`Add ${ok.length} event${ok.length === 1 ? '' : 's'}${jobNote}${slipNote}${list.length > ok.length ? ` (${list.length - ok.length} invalid skipped)` : ''}?${rateNote}`)) return;
      if (jobs.length || newRates.length || slipNote) {
        const cur = settings(), ids = new Set(jobs.map(o => o.id)), froms = new Set(newRates.map(r => r.from));
        data.settings.set({
          ...cur,
          otherJobs: [...cur.otherJobs.filter(o => !ids.has(o.id)), ...jobs],
          job: { ...cur.job, rates: [...cur.job.rates.filter(r => !froms.has(r.from)), ...newRates] },
          slips: { ...cur.slips, ...newSlips },
        });
      }
      for (const e of ok) data.events.put(e);
      toast(`Imported ${ok.length}`);
    } catch (e) { toast(e.message || 'Could not read that file'); }
    file.value = '';
  };
}

// Wage rates from an import file: valid date and two positive numbers only.
export function cleanRates(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(r => r && typeof r.from === 'string' && DATE_RE.test(r.from) && Number(r.business) > 0 && Number(r.prep) > 0)
    .map(r => ({ from: r.from, business: Number(r.business), prep: Number(r.prep), ...(Number(r.meal) >= 0 && r.meal !== undefined && r.meal !== null && r.meal !== '' ? { meal: Number(r.meal) } : {}) }));
}

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

// ---------- entry points (called by main.js) ----------
export function mountSchedule(d) {
  data = d;
  // Redraw view screens when data changes (another device, or our own save); never wipe a form being typed.
  const redraw = () => {
    if (!location.hash.startsWith('#schedule')) return;
    if (['week', 'month', 'money'].includes(screen)) routeSchedule(params);
    else if (screen === 'settings' && redrawSettingsOnce) { redrawSettingsOnce = false; renderSettings(); }
  };
  data.events.onChange(redraw);
  data.settings.onChange(redraw);
}

export function routeSchedule(parts = []) {
  params = parts;
  const [s, a, b] = parts;
  if (s === 'month') { screen = 'month'; renderMonth(a); }
  else if (s === 'new') { screen = 'form'; renderForm(null, a); }
  else if (s === 'edit') { screen = 'form'; renderForm(a, b); }
  else if (s === 'money') { screen = 'money'; renderMoney(a); }
  else if (s === 'slip') { screen = 'slip'; renderSlip(a); }
  else if (s === 'settings') { screen = 'settings'; renderSettings(); }
  else { screen = 'week'; renderWeek(s === 'week' ? a : undefined); }
}
