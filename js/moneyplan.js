// Money plan tool UI. Screens:
//  #money[/<YYYY-MM>]   plan for a month (default: next month from the 15th)
//  #money/setup         starting balances      #money/settings   split, caps, fixed costs…
import { monthName } from './next.js';
import { POTS, SAVED_POTS, moveSteps, payHow, fixBalances, activeSpends, addSpend, moneyNow, floorK, planChain, planMonthFor, workMonthFor, prevMonth } from './money.js';
import { expandEvents, shiftsFrom } from './events.js';
import { monthSummary, addDays } from './pay.js';
import { todayTokyo } from './schedule.js';

const app = document.getElementById('app');
let data = null, screen = null, params = [];
let rate = null; // {jpyPerIdr, date} or null when unavailable

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = (n) => (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US');
// Whole thousands read like the user's sheet ("52k"); anything else in full yen.
const k = (n) => (n === 0 ? '0' : n % 1000 === 0 ? `${n < 0 ? '−' : ''}${Math.abs(n) / 1000}k` : yen(n));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (m) => `${MON[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
const nextMonth = (m) => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`; };
const MONTH_RE = /^\d{4}-\d{2}$/;
const POT_LABEL = { food: 'Food & daily life', fun: 'Fun', emergency: 'Emergency fund', nisa: 'Investing (NISA)', buffer: 'Buffer' };
const num = (v) => { const n = Number(String(v ?? '').replace(/[,\s¥]/g, '')); return v !== '' && v != null && Number.isFinite(n) ? n : NaN; };

const money = () => data.money.get();
const save = (m) => data.money.set(m);

// ---------- exchange rate (free, no key); cached for the day ----------
async function loadRate() {
  try {
    const c = JSON.parse(localStorage.getItem('hub.rate') || 'null');
    if (c && c.date === todayTokyo() && c.jpyPerIdr > 0) { rate = c; return; }
    if (c && c.jpyPerIdr > 0) rate = c; // yesterday's is better than nothing while we fetch
  } catch { /* ignore */ }
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/IDR');
    const j = await r.json();
    const jpy = j?.rates?.JPY;
    if (j?.result === 'success' && jpy > 0) {
      rate = { jpyPerIdr: jpy, date: todayTokyo() };
      try { localStorage.setItem('hub.rate', JSON.stringify(rate)); } catch { /* ignore */ }
    }
  } catch { /* offline: keep cached or null */ }
  if (screen === 'plan') renderPlan(params[0]);
}

// Work pay paid on the 25th before each plan month = take-home of the work month two months earlier.
function estimates(from, until) {
  const out = {};
  const s = data.settings.get();
  const firstWork = workMonthFor(from);
  const lastWork = workMonthFor(until);
  const shifts = shiftsFrom(expandEvents(data.events.list(), `${firstWork}-01`, addDays(`${nextMonth(lastWork)}-01`, -1)));
  const allowance = rate ? money().allowanceIdr * rate.jpyPerIdr : null;
  for (let m = from; m <= until; m = nextMonth(m)) {
    const slip = s.slips?.[workMonthFor(m)];
    out[m] = { pay: slip ? slip.net + monthSummary(shifts.filter(x => x.job), s, workMonthFor(m)).net : monthSummary(shifts, s, workMonthFor(m)).net, allowance, paySlip: !!slip };
  }
  return out;
}

function nav(active, month) {
  const tab = (key, href, label) => `<a class="tab ${active === key ? 'on' : ''}" href="${href}">${label}</a>`;
  return `<nav class="tabs tabs2">${tab('plan', `#money/${month || ''}`, 'Plan')}${tab('settings', '#money/settings', 'Settings')}</nav>`;
}

// Inputs keep their focus when the screen redraws after a save.
function keepFocus(fn) {
  const id = document.activeElement?.id;
  fn();
  if (id) { const el = document.getElementById(id); if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch { /* number inputs */ } } }
}

// ---------- what you have now + "I used money" ----------
const USE_LABEL = { ...POT_LABEL, fun: 'Fun savings', nisa: 'NISA' };
const estUntil = (m) => estimates(money().start.month, m);
let form = null; // {pot, amount, note, error} while the "I used money" form is open

function nowCard() {
  const m = money(), now = moneyNow(m, estUntil);
  const uses = activeSpends(m).sort((a, b) => b.at - a.at);
  const row = (s) => `<div class="row use"><span class="grow">${esc(USE_LABEL[s.pot])}${s.note ? ` · ${esc(s.note)}` : ''}<br><span class="muted small">${esc(s.date)}</span></span><b>−${yen(s.amount)}</b>
    <button type="button" class="link" data-undo="${esc(s.id)}" aria-label="Undo ${yen(s.amount)} from ${esc(USE_LABEL[s.pot])}">Undo</button></div>`;
  return `<section class="card">
    <h2>What you have now</h2>
    ${SAVED_POTS.map(p => `<div class="row" style="margin:6px 0"><span class="grow">${USE_LABEL[p]}</span><b id="now-${p}">${yen(now.balances[p])}</b></div>`).join('')}
    <p class="muted small">${now.lastConfirmed ? `${monthName(now.lastConfirmed)}'s money is included. ` : ''}Not what you really have? <a href="#money/setup">Fix the numbers</a></p>
    ${form ? `<form id="usef" class="form">
      <label for="usepot">Which money did you use?</label>
      <select id="usepot">${SAVED_POTS.map(p => `<option value="${p}" ${form.pot === p ? 'selected' : ''}>${USE_LABEL[p]} (${yen(now.balances[p])})</option>`).join('')}</select>
      <label for="useamt">How much? (¥)</label>
      <input id="useamt" class="amt" inputmode="numeric" autocomplete="off" placeholder="15000" value="${esc(form.amount)}">
      <label for="usenote">What for? (optional)</label>
      <input id="usenote" autocomplete="off" maxlength="60" value="${esc(form.note)}">
      <p class="bad small" role="alert">${esc(form.error)}</p>
      <button class="primary block">Save</button>
      <button type="button" id="usecancel" class="block" style="margin-top:8px">Cancel</button>
    </form>` : '<button type="button" id="useopen" class="primary block">I used money</button>'}
    ${uses.length ? `<details id="uselist"><summary>Money you used (${uses.length})</summary>${uses.map(row).join('')}</details>` : ''}
  </section>`;
}

function wireNowCard(redraw) {
  const $ = (s) => app.querySelector(s);
  $('#useopen')?.addEventListener('click', () => { form = { pot: 'buffer', amount: '', note: '', error: '' }; redraw(); $('#useamt').focus(); });
  $('#usecancel')?.addEventListener('click', () => { form = null; redraw(); });
  for (const [id, key] of [['usepot', 'pot'], ['useamt', 'amount'], ['usenote', 'note']]) {
    $('#' + id)?.addEventListener('input', (e) => { form[key] = e.target.value; });
  }
  $('#usef')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const at = Date.now(), { pot, note } = form, amount = num(form.amount.trim());
    const r = addSpend(money(), { pot, amount, note }, estUntil, { id: `u${at.toString(36)}${Math.random().toString(36).slice(2, 6)}`, at, date: todayTokyo() });
    if (r.error) {
      form.error = r.error === 'short' ? `You only have ${yen(moneyNow(money(), estUntil).balances[pot])} there. Pick another one or check the amount.` : 'Type a whole number like 15000.';
      redraw();
      return;
    }
    form = null;
    save(r.money);
    redraw();
    toast(`${yen(amount)} taken from ${USE_LABEL[pot]}`);
  });
  app.querySelectorAll('[data-undo]').forEach(b => b.addEventListener('click', () => {
    const m = money(), s = m.spends.find(x => x.id === b.dataset.undo);
    if (!s || !confirm(`Put ${yen(s.amount)} back into ${USE_LABEL[s.pot]}?`)) return;
    save({ ...m, spends: m.spends.filter(x => x.id !== s.id) });
    redraw();
  }));
}

// ---------- what to pull and transfer ----------
let infoForm = null; // {key, text} while transfer details are being typed
let bankForm = null; // {pay, allowance} while the bank names are being typed

function moveCard(p, rec, m0, allowanceMissing) {
  const title = '<h2>What to pull and transfer</h2>';
  if (allowanceMissing) return `<section class="card">${title}<p class="muted">Type your allowance in yen above to see this.</p></section>`;
  const s = moveSteps(p, m0.fixedCosts), done = rec.moved || {};
  const set = m0.banks.pay && m0.banks.allowance;
  const pay = esc(m0.banks.pay || 'your work pay bank'), alw = esc(m0.banks.allowance || 'your allowance bank');
  let n = 0;
  const notes = (a) => [[Math.floor(a / 10000), '¥10,000'], [a % 10000 / 1000, '¥1,000']].filter(x => x[0]).map(([c, v]) => `${c} × ${v}`).join(' + ') + ' notes';
  const step = (id, amount, text, sub = '') => {
    const key = `${id}@${amount}`; // a changed amount needs a new tick
    return `<label class="check buy ${done[key] ? 'gotit' : ''}"><input type="checkbox" data-move="${esc(key)}" ${done[key] ? 'checked' : ''}><span class="grow">${++n}. ${text}${sub ? `<br><span class="muted small">${sub}</span>` : ''}</span><b>${k(amount)}</b></label>`;
  };
  const info = (t) => {
    if (infoForm?.key === t.key) return `<form class="form" data-infoform><label for="infotext">Where to transfer ${esc(t.name)}</label>
      <textarea id="infotext" class="plain" maxlength="500" placeholder="Bank, branch, account number, name">${esc(infoForm.text)}</textarea>
      <p class="muted small">Only you can see this. Don't type a PIN or password.</p>
      <button class="primary block">Save</button><button type="button" data-infocancel class="block" style="margin-top:8px">Cancel</button></form>`;
    const text = m0.transferInfo[t.key];
    return text
      ? `<details data-info="${esc(t.key)}"><summary>${esc(t.name)} transfer details</summary><p style="white-space:pre-wrap;user-select:text">${esc(text)}</p><button type="button" class="link" data-infoedit="${esc(t.key)}">Change</button></details>`
      : `<button type="button" class="link" data-infoedit="${esc(t.key)}">+ Add ${esc(t.name)} transfer details</button>`;
  };
  const stays = [...s.auto.map(f => `${esc(f.name)} ${k(floorK(f.amount))} (taken automatically)`), ...(p.final.buffer ? [`buffer ${k(p.final.buffer)}`] : []), ...(p.final.emergency ? [`emergency fund ${k(p.final.emergency)}`] : [])];
  const names = bankForm || !set ? `<form id="bankf" class="form">
      <label for="bankpay">Which bank does your work pay go to?</label><input id="bankpay" autocomplete="off" maxlength="30" value="${esc((bankForm || m0.banks).pay)}">
      <label for="bankalw">Which bank does your allowance go to?</label><input id="bankalw" autocomplete="off" maxlength="30" value="${esc((bankForm || m0.banks).allowance)}">
      <button class="block">Save bank names</button></form>` : '';
  return `<section class="card" id="movecard">${title}
    ${names}
    ${p.warning ? `<p class="bad small">${esc(p.warning)} Add it to ${pay} from your savings first.</p>` : ''}
    ${s.pullAllowance ? step('pullA', s.pullAllowance, `Pull from <b>${alw}</b>`, "All in one go, so you only pay one fee. Leave any emergency money there.") : ''}
    ${s.deposit ? step('put', s.deposit, `Put cash into <b>${pay}</b>`, [s.deposit <= s.pullAllowance ? notes(s.deposit) : '', p.leftovers ? `Includes ${k(p.leftovers)} left from last month` : ''].filter(Boolean).join('<br>')) : ''}
    ${s.pullPay ? step('pullP', s.pullPay, `Pull from <b>${pay}</b>`, s.extra ? `Includes ${k(s.extra)} back from the cash you put in, as smaller notes` : '') : ''}
    ${s.transfers.map(t => step(`tr-${t.key}`, t.amount, `Transfer <b>${esc(t.name)}</b> from ${pay}`) + info(t)).join('')}
    ${s.keep.length ? `<h3>Cash you keep: ${k(s.keep.reduce((t, x) => t + x.amount, 0))}</h3><p>${s.keep.map(x => `${esc(x.name)} ${k(x.amount)}`).join(' · ')}</p>` : ''}
    ${stays.length ? `<h3>Leave in ${pay}</h3><p>${stays.join(' · ')}</p>` : ''}
    ${set && !bankForm ? '<button type="button" class="link" id="bankedit">Change bank names</button>' : ''}
  </section>`;
}

function wireMoveCard(redraw, setRec, rec) {
  const $ = (s) => app.querySelector(s);
  app.querySelectorAll('[data-move]').forEach(el => el.addEventListener('change', () => {
    const moved = { ...(rec.moved || {}) };
    if (el.checked) moved[el.dataset.move] = true; else delete moved[el.dataset.move];
    setRec({ moved });
    redraw();
  }));
  app.querySelectorAll('[data-infoedit]').forEach(el => el.addEventListener('click', () => {
    infoForm = { key: el.dataset.infoedit, text: money().transferInfo[el.dataset.infoedit] || '' };
    redraw(); $('#infotext').focus();
  }));
  $('#infotext')?.addEventListener('input', (e) => { infoForm.text = e.target.value; });
  $('[data-infocancel]')?.addEventListener('click', () => { infoForm = null; redraw(); });
  $('[data-infoform]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const transferInfo = { ...money().transferInfo }, text = infoForm.text.trim();
    if (text) transferInfo[infoForm.key] = text; else delete transferInfo[infoForm.key];
    infoForm = null;
    save({ ...money(), transferInfo });
    redraw(); toast('Saved');
  });
  $('#bankedit')?.addEventListener('click', () => { bankForm = { ...money().banks }; redraw(); $('#bankpay').focus(); });
  for (const [id, key] of [['bankpay', 'pay'], ['bankalw', 'allowance']]) {
    $('#' + id)?.addEventListener('input', (e) => { bankForm = { ...(bankForm || money().banks), [key]: e.target.value }; });
  }
  $('#bankf')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const b = { pay: $('#bankpay').value.trim(), allowance: $('#bankalw').value.trim() };
    if (!b.pay || !b.allowance) { toast('Type both bank names'); return; }
    bankForm = null;
    save({ ...money(), banks: b });
    redraw(); toast('Saved');
  });
}

// ---------- plan screen ----------
function renderPlan(monthParam) {
  const m0 = money();
  if (!m0.start) { renderSetup(); return; }
  const month = MONTH_RE.test(monthParam || '') ? monthParam : planMonthFor(todayTokyo());
  const infoOpen = [...app.querySelectorAll('[data-info][open]')].map(d => d.dataset.info);
  const listOpen = !!app.querySelector('#uselist')?.open;
  const redraw = () => renderPlan(monthParam);
  const head = `${nav('plan', month)}
    ${nowCard()}
    <div class="row navrow">
      <a class="btn" href="#money/${prevMonth(month)}" aria-label="Previous month">‹</a>
      <div class="grow center"><b>${monthLabel(month)} plan</b></div>
      <a class="btn" href="#money/${nextMonth(month)}" aria-label="Next month">›</a>
    </div>`;
  if (month < m0.start.month) {
    app.innerHTML = `${head}<p class="muted center">${monthLabel(month)} is already in "What you have now". The next plan is ${monthLabel(m0.start.month)}.</p>
      <a class="btn block" href="#money/${m0.start.month}">Go to ${monthLabel(m0.start.month)}</a>`;
    wireNowCard(redraw);
    return;
  }
  const chain = planChain(m0, m0.months, estimates(m0.start.month, month), month);
  const p = chain[month];
  const rec = m0.months[month] || {};
  const payday = `25 ${MON[Number(prevMonth(month).slice(5)) - 1]}`;
  const workM = monthLabel(workMonthFor(month)).split(' ')[0];
  const tag = (isEst) => (isEst ? '<span class="tag est">estimate</span>' : '<span class="tag act">actual</span>');
  const field = (id, value, ph) => `<input id="${id}" class="amt" type="text" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${Number.isFinite(value) ? value : ''}" ${p.confirmed ? 'disabled' : ''}>`;
  const allowanceMissing = !Number.isFinite(rec.allowanceActual) && !p.confirmed && !rate;
  const b = p.balancesBefore, a = p.after, caps = m0.caps;
  const yearEnd = ['11', '12'].includes(month.slice(5)) && a.fun > 0;
  const o = p.overflow;

  keepFocus(() => {
    app.innerHTML = `${head}
    ${p.confirmed ? '<p class="center"><span class="tag act">✓ Done</span></p>' : ''}
    <section class="card">
      <h2>Income</h2>
      <div class="inc">
        <div><b>Work pay</b> ${p.payFromSlip ? '<span class="tag act">from payslip</span>' : tag(p.payIsEstimate)}<div class="muted small">Paid ${payday} for ${workM} work · counts ${k(floorK(p.payYen))}</div></div>
        <div class="right">${yen(p.payYen)}</div>
      </div>
      ${p.confirmed ? '' : `<label class="small muted" for="payActual">Actual work pay (from your bank / payslip)</label>${field('payActual', rec.payActual, p.payFromSlip ? 'leave empty to use the payslip' : 'leave empty to use the estimate')}`}
      <div class="inc">
        <div><b>Allowance</b> ${tag(p.allowanceIsEstimate)}<div class="muted small">Rp ${m0.allowanceIdr.toLocaleString('en-US')}${rate && p.allowanceIsEstimate ? ` · ¥1 = Rp ${(1 / rate.jpyPerIdr).toFixed(1)}` : ''} · counts ${k(floorK(p.allowanceYen))}</div></div>
        <div class="right">${allowanceMissing ? '—' : yen(p.allowanceYen)}</div>
      </div>
      ${allowanceMissing ? '<p class="warn small">Exchange rate not available offline. Type the yen you got.</p>' : ''}
      ${p.confirmed ? '' : `<label class="small muted" for="allowanceActual">Actual yen after converting</label>${field('allowanceActual', rec.allowanceActual, 'leave empty to use the estimate')}`}
      <table class="sum">
        <tr><td>Income</td><td><b>${k(p.incomeK)}</b></td></tr>
        ${m0.fixedCosts.map(f => `<tr><td class="muted">− ${esc(f.name)}</td><td class="muted">${k(floorK(f.amount))}</td></tr>`).join('')}
        <tr class="total"><td>Remaining</td><td>${k(p.remaining)}</td></tr>
      </table>
      <p class="small ${p.tight ? 'warn' : 'muted'}">${p.tight ? `Tight month: income under ${k(m0.tightBelow)}, using the tight split.` : `Normal month (income ${k(m0.tightBelow)} or more).`}</p>
      ${p.warning ? `<p class="bad small">${esc(p.warning)}</p>` : ''}
    </section>

    <section class="card">
      <h2>What's left from ${monthName(prevMonth(month))}?</h2>
      <p class="muted small">Type what you still have. Leave a box empty if nothing is left.</p>
      <div class="grid2">
        <div><label for="foodLeft">Food money</label>${field('foodLeft', rec.foodLeft, '0')}</div>
        <div><label for="utilLeft">Utilities money</label>${field('utilLeft', rec.utilLeft, '0')}</div>
        <div><label for="funLeft">Fun money</label>${field('funLeft', rec.funLeft, '0')}</div>
        ${rec.funUsed ? `<div><label for="funUsed">Spent from fun savings</label>${field('funUsed', rec.funUsed, '0')}</div>` : ''}
      </div>
      <p class="muted small">Food and utilities go to the buffer${p.leftovers ? ` (+${k(p.leftovers)})` : ''}. Fun goes to fun savings.</p>
    </section>

    <section class="card">
      <h2>Put this much in each place ${p.tight ? '<span class="tag est">tight</span>' : ''}</h2>
      <table class="sum pots">
        ${POTS.map(key => `<tr><td>${POT_LABEL[key]}<div class="muted small">${esc(m0.accounts[key])}</div></td><td><b>${k(p.final[key])}</b>${p.final[key] !== p.alloc[key] ? `<div class="muted small">${k(p.alloc[key])}${key === 'buffer' && p.leftovers ? ` + ${k(p.leftovers)} leftovers` : ''}</div>` : ''}</td></tr>`).join('')}
      </table>
      ${o.bufferToEmergency + o.bufferToNisa ? `<p class="small muted">Buffer full (${k(caps.buffer)}): ${k(o.bufferToEmergency + o.bufferToNisa)} moved → ${k(o.bufferToEmergency)} emergency, ${k(o.bufferToNisa)} NISA.</p>` : ''}
      ${o.emergencyToNisa + o.emergencyToFun ? `<p class="small muted">Emergency fund full (${k(caps.emergency)}): ${k(o.emergencyToNisa + o.emergencyToFun)} moved → ${k(o.emergencyToNisa)} NISA, ${k(o.emergencyToFun)} fun.</p>` : ''}
    </section>

    ${moveCard(p, rec, m0, allowanceMissing)}

    <section class="card">
      <h2>What you'll have after that</h2>
      ${balRow('Emergency fund', b.emergency, a.emergency, caps.emergency, p.used.emergency)}
      ${balRow('Buffer', b.buffer, a.buffer, caps.buffer, p.used.buffer)}
      ${balRow('NISA', b.nisa, a.nisa, 0, p.used.nisa)}
      ${balRow('Fun savings', b.fun, a.fun, 0, p.used.fun)}
      ${yearEnd ? `<p class="warn small">Fun savings ${k(a.fun)} — spend it before the year ends.</p>` : ''}
    </section>

    ${p.confirmed
      ? `<button id="unconfirm" class="block">Change ${monthName(month)}</button>`
      : `<button id="confirm" class="primary block" ${allowanceMissing ? 'disabled' : ''}>Done, I moved ${monthName(month)}'s money</button>
         <p class="muted small center">Tap this after you've put the money in each place. It's then added to "What you have now". You can change it later.</p>`}`;
  });

  wireNowCard(redraw);
  if (listOpen && app.querySelector('#uselist')) app.querySelector('#uselist').open = true;

  const setRec = (patch) => {
    const cur = money();
    const r = { ...(cur.months[month] || {}), ...patch };
    for (const key of Object.keys(r)) if (r[key] === undefined) delete r[key];
    save({ ...cur, months: { ...cur.months, [month]: r } });
  };
  wireMoveCard(redraw, setRec, rec);
  app.querySelectorAll('[data-info]').forEach(d => { d.open = infoOpen.includes(d.dataset.info); });
  for (const id of ['payActual', 'allowanceActual', 'foodLeft', 'utilLeft', 'funLeft', 'funUsed']) {
    const el = app.querySelector('#' + id);
    if (!el) continue;
    el.addEventListener('change', () => {
      const v = num(el.value);
      if (el.value.trim() !== '' && (!Number.isFinite(v) || v < 0)) { toast('Type a number like 52340'); el.value = ''; return; }
      setRec({ [id]: el.value.trim() === '' ? undefined : v });
    });
  }
  app.querySelector('#confirm')?.addEventListener('click', () => {
    setRec({ confirmed: true, payUsed: p.payYen, allowanceUsed: p.allowanceYen });
    toast(`${monthName(month)} added to what you have`);
  });
  app.querySelector('#unconfirm')?.addEventListener('click', () => setRec({ confirmed: undefined, payUsed: undefined, allowanceUsed: undefined }));
}

function balRow(label, before, after, cap, used = 0) {
  const pct = cap ? Math.min(100, Math.round((after / cap) * 100)) : 0;
  return `<div class="bal">
    <div class="row"><span class="grow">${label}</span><span class="muted small">${k(before)} →</span>&nbsp;<b>${k(after)}</b>${cap ? `<span class="muted small">&nbsp;/ ${k(cap)}</span>` : ''}</div>
    ${used ? `<div class="muted small">You used ${yen(used)} from it</div>` : ''}
    ${cap ? `<div class="meter"><div class="${after >= cap ? 'good' : 'warn'}" style="width:${pct}%"></div></div>` : ''}
  </div>`;
}

// ---------- settings file (import once from the private file; export = backup) ----------
const fileBox = () => `<section class="card">
    <h2>Settings file</h2>
    <p class="muted small">Import your money settings file, or export everything as a backup.</p>
    <div class="row"><button type="button" id="mimport" class="grow">Import file</button><button type="button" id="mexport" class="grow">Export</button></div>
    <input id="mfile" type="file" accept="application/json,.json" hidden>
  </section>`;

function wireFileBox(after) {
  app.querySelector('#mexport').onclick = () => {
    const blob = new Blob([JSON.stringify(money(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `money-plan-${todayTokyo()}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const file = app.querySelector('#mfile');
  app.querySelector('#mimport').onclick = () => file.click();
  file.onchange = async () => {
    try {
      const raw = JSON.parse(await file.files[0].text());
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('That is not a money settings file.');
      const cur = money();
      // Keep this account's history unless the file carries its own.
      save({ ...cur, ...raw, start: raw.start ?? cur.start, months: raw.months ?? cur.months });
      toast('Settings imported');
      after();
    } catch (e) { toast(e.message?.startsWith('That') ? e.message : 'Could not read that file'); }
    file.value = '';
  };
}

// ---------- starting balances ----------
function renderSetup() {
  screen = 'setup';
  const m0 = money();
  const month = planMonthFor(todayTokyo());
  const st = m0.start ? moneyNow(m0, estUntil).balances : { emergency: '', buffer: '', nisa: '', fun: '' };
  const movedNow = !!m0.start && (m0.start.month > month || !!m0.months[month]?.confirmed);
  app.innerHTML = `${nav('settings')}
    <h1>How much do you have now?</h1>
    ${money().fixedCosts.length ? '' : `<p class="warn small">No fixed costs set yet: import your settings file below, or set them in Settings.</p>`}
    <p class="muted">Look at your accounts and type the real amounts. An empty box means ¥0.</p>
    <form id="stf" class="card form">
      <div class="grid2">
        <div><label for="semergency">Emergency fund</label><input id="semergency" class="amt" inputmode="numeric" value="${esc(st.emergency)}" placeholder="0"></div>
        <div><label for="sbuffer">Buffer</label><input id="sbuffer" class="amt" inputmode="numeric" value="${esc(st.buffer)}" placeholder="0"></div>
        <div><label for="snisa">NISA</label><input id="snisa" class="amt" inputmode="numeric" value="${esc(st.nisa)}" placeholder="0"></div>
        <div><label for="sfun">Fun savings</label><input id="sfun" class="amt" inputmode="numeric" value="${esc(st.fun)}" placeholder="0"></div>
      </div>
      <label for="smoved">Is ${monthName(month)}'s money already in these amounts?</label>
      <select id="smoved"><option value="no">No, I haven't divided it yet</option><option value="yes" ${movedNow ? 'selected' : ''}>Yes, I already put it in</option></select>
      <p id="serr" class="bad small" role="alert"></p>
      <button class="primary block">Save</button>
    </form>
    ${fileBox()}`;
  wireFileBox(() => renderSetup());
  app.querySelector('#stf').onsubmit = (e) => {
    e.preventDefault();
    const vals = {};
    for (const key of ['emergency', 'buffer', 'nisa', 'fun']) {
      const raw = app.querySelector('#s' + key).value.trim();
      const v = raw === '' ? 0 : num(raw);
      if (!Number.isFinite(v) || v < 0) { app.querySelector('#serr').textContent = 'Type numbers like 140000.'; return; }
      vals[key] = v;
    }
    const next = fixBalances(money(), vals, { today: todayTokyo(), moved: app.querySelector('#smoved').value === 'yes', at: Date.now() });
    save(next);
    toast('Saved');
    location.hash = `#money/${next.start.month}`;
  };
}

// ---------- settings ----------
function renderSettings() {
  const m0 = money();
  const splitRow = (which) => POTS.map(key => `<td><input class="pct" id="${which}-${key}" inputmode="numeric" value="${m0.split[which][key]}"></td>`).join('');
  app.innerHTML = `${nav('settings')}
    <h1>Money settings</h1>
    <p class="muted small">Only needed when something changes, like your rent or allowance.</p>
    <form id="mf" class="form">
      <section class="card">
        <h2>Fixed costs</h2>
        <div id="fixed">${m0.fixedCosts.map((f, i) => fixedRow(f, i)).join('')}</div>
        <button type="button" id="addfixed" class="block">+ Add a cost</button>
        <p class="muted small">Each is rounded down to ¥1,000 in the plan.</p>
      </section>
      <section class="card">
        <h2>Income</h2>
        <label for="idr">Monthly allowance (Rp)</label><input id="idr" class="amt" inputmode="numeric" value="${m0.allowanceIdr}">
        <label for="tight">Tight month when income is under (¥)</label><input id="tight" class="amt" inputmode="numeric" value="${m0.tightBelow}">
      </section>
      <section class="card">
        <h2>How to divide the money (%)</h2>
        <div class="scroll-x"><table class="sum split">
          <tr><th></th>${POTS.map(key => `<th>${{ food: 'Food', fun: 'Fun', emergency: 'Emerg.', nisa: 'NISA', buffer: 'Buffer' }[key]}</th>`).join('')}</tr>
          <tr><td>Normal</td>${splitRow('normal')}</tr>
          <tr><td>Tight</td>${splitRow('tight')}</tr>
        </table></div>
      </section>
      <section class="card">
        <h2>When a pot is full</h2>
        <div class="grid2">
          <div><label for="capE">Emergency fund is full at ¥</label><input id="capE" class="amt" inputmode="numeric" value="${m0.caps.emergency}"></div>
          <div><label for="capB">Buffer is full at ¥</label><input id="capB" class="amt" inputmode="numeric" value="${m0.caps.buffer}"></div>
          <div><label for="bofE">Extra buffer money to emergency %</label><input id="bofE" class="amt" inputmode="numeric" value="${m0.bufferOverflow.emergency}"></div>
          <div><label for="eofN">Extra emergency money to NISA %</label><input id="eofN" class="amt" inputmode="numeric" value="${m0.emergencyOverflow.nisa}"></div>
        </div>
        <p class="muted small">The rest of the extra buffer money goes to NISA. The rest of the extra emergency money goes to fun.</p>
      </section>
      <section class="card">
        <h2>Where each pot goes</h2>
        ${POTS.map(key => `<label for="acc-${key}">${POT_LABEL[key]}</label><input id="acc-${key}" value="${esc(m0.accounts[key])}">`).join('')}
      </section>
      <p id="merr" class="bad small"></p>
      <button class="primary block">Save settings</button>
    </form>
    <a class="btn block" href="#money/setup" style="margin:10px 0">Fix how much I have now</a>
    ${fileBox()}`;
  wireFileBox(() => renderSettings());

  const fixed = app.querySelector('#fixed');
  app.querySelector('#addfixed').onclick = () => {
    fixed.insertAdjacentHTML('beforeend', fixedRow({ name: '', amount: '' }, fixed.children.length));
  };
  fixed.addEventListener('click', (e) => { if (e.target.matches('.rmfixed')) e.target.closest('.fixedrow').remove(); });

  app.querySelector('#mf').onsubmit = (e) => {
    e.preventDefault();
    const err = (msg) => { app.querySelector('#merr').textContent = msg; };
    const val = (id) => num(app.querySelector('#' + id).value);
    const fixedCosts = [];
    for (const row of fixed.querySelectorAll('.fixedrow')) {
      const name = row.querySelector('.fname').value.trim();
      const amount = num(row.querySelector('.famt').value);
      if (!name && row.querySelector('.famt').value.trim() === '') continue;
      if (!name || !Number.isFinite(amount) || amount < 0) return err('Each fixed cost needs a name and an amount.');
      fixedCosts.push({ name, amount, how: row.querySelector('.fhow').value });
    }
    const split = {};
    for (const which of ['normal', 'tight']) {
      split[which] = {};
      for (const key of POTS) {
        const v = val(`${which}-${key}`);
        if (!Number.isFinite(v) || v < 0) return err('Split percentages must be numbers.');
        split[which][key] = v;
      }
      const total = Object.values(split[which]).reduce((x, y) => x + y, 0);
      if (total !== 100) return err(`The ${which} split adds up to ${total}%, it must be 100%.`);
    }
    const nums = { idr: val('idr'), tight: val('tight'), capE: val('capE'), capB: val('capB'), bofE: val('bofE'), eofN: val('eofN') };
    if (Object.values(nums).some(v => !Number.isFinite(v) || v < 0)) return err('Check the numbers: they must be 0 or more.');
    if (nums.bofE > 100 || nums.eofN > 100) return err('Overflow percentages must be 100 or less.');
    const accounts = Object.fromEntries(POTS.map(key => [key, app.querySelector('#acc-' + key).value.trim()]));
    save({
      ...money(), fixedCosts, split, accounts,
      allowanceIdr: nums.idr, tightBelow: nums.tight,
      caps: { emergency: nums.capE, buffer: nums.capB },
      bufferOverflow: { emergency: nums.bofE, nisa: 100 - nums.bofE },
      emergencyOverflow: { nisa: nums.eofN, fun: 100 - nums.eofN },
    });
    err('');
    toast('Saved');
  };
}

const HOW_LABEL = { transfer: 'I transfer it from the bank', auto: 'The bank takes it automatically', cash: 'I pay it in cash' };
const fixedRow = (f, i) => `<div class="row fixedrow" style="flex-wrap:wrap;margin-bottom:14px">
  <input class="fname grow" aria-label="Cost name" placeholder="Name" value="${esc(f.name)}">
  <input class="famt amt" aria-label="Amount" inputmode="numeric" placeholder="¥" value="${esc(f.amount)}" style="max-width:110px">
  <button type="button" class="rmfixed link" aria-label="Remove cost ${i + 1}">✕</button>
  <select class="fhow" aria-label="How you pay it" style="flex:1 0 100%">${Object.entries(HOW_LABEL).map(([v, t]) => `<option value="${v}" ${payHow(f) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;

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
export function mountMoney(d) {
  data = d;
  const redraw = () => { if (location.hash.startsWith('#money') && screen === 'plan') renderPlan(params[0]); };
  data.money.onChange(redraw);
  data.events.onChange(redraw);
  data.settings.onChange(redraw);
  loadRate();
}

export function routeMoney(parts = []) {
  params = parts;
  const [s] = parts;
  if (s === 'setup') { screen = 'setup'; renderSetup(); }
  else if (s === 'settings') { screen = 'settings'; renderSettings(); }
  else { screen = 'plan'; renderPlan(s); }
}
