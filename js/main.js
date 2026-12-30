// Entry point: sign-in gate → start screen (#hub) → tools (#jp…, #kanji…, #schedule…, #money…, #health…).
import { followShifts } from './health/follow.js';
import { createData } from './data.js';
import { FIREBASE_CONFIG } from './firebase-config.js';
import { mountKanji, routeKanji } from './app.js';
import { nextSteps, backLink } from './next.js';

const app = document.getElementById('app');
const brand = document.querySelector('.brand');
const menuBtn = document.querySelector('.menu-btn');
const data = createData(FIREBASE_CONFIG);
let user = null, kanjiMounted = false, schedule = null, moneyTool = null, jpTool = null, healthTool = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 4000);
}

function setBrand(tool) {
  brand.innerHTML = tool === 'kanji' ? '<span class="jp">漢字</span> Review'
    : tool === 'jp' ? 'Japanese' : tool === 'schedule' ? 'Schedule' : tool === 'money' ? 'Money plan' : tool === 'health' ? 'Health' : 'My Tools';
  brand.setAttribute('href', '#hub');
  // Inside a tool, show a clear way back to the start screen.
  const [href, label] = backLink(location.hash.slice(1).split('/'));
  if (label !== 'Menu') brand.textContent = ''; // the back button and the page title already say where you are
  menuBtn.setAttribute('href', href);
  menuBtn.setAttribute('aria-label', `Back to ${label}`);
  menuBtn.textContent = `‹ ${label}`;
  menuBtn.classList.toggle('hidden', !['kanji', 'jp', 'schedule', 'money', 'health'].includes(tool) || !user);
}

function signInScreen() {
  setBrand('hub');
  app.innerHTML = `
    <section class="card hero">
      <h1>My Tools</h1>
      <p class="muted">Private. Sign in with your Google account to open your Japanese, schedule, money plan and health tools.</p>
      <button id="signin" class="primary block">Sign in with Google</button>
    </section>`;
  app.querySelector('#signin').onclick = async (e) => {
    e.target.disabled = true; e.target.textContent = 'Opening Google…';
    await data.signIn();
    e.target.disabled = false; e.target.textContent = 'Sign in with Google';
  };
}

function notAllowed() {
  setBrand('hub');
  app.innerHTML = `
    <section class="card hero">
      <h1>Not allowed</h1>
      <p class="muted">This Google account can't open this site.</p>
      <p class="muted">Account ID: <code>${esc(data.uidNow() || '')}</code></p>
      <button id="out" class="block">Use another account</button>
    </section>`;
  app.querySelector('#out').onclick = () => data.signOut();
}

const todayTokyo = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());

const nowTokyo = () => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':'); return h * 60 + Number(m); };

function hub() {
  setBrand('hub');
  const steps = nextSteps({ today: todayTokyo(), events: data.events.list(), settings: data.settings.get(), money: data.money.get(), jp: data.jp.get(), health: data.health.get(), now: nowTokyo() });
  app.innerHTML = `
    <h1>Hi${user.name && data.mode === 'cloud' ? `, ${esc(user.name.split(' ')[0])}` : ''}</h1>
    <h2>Next</h2>
    ${steps.map(s => `<a class="card chapter next" href="${esc(s.href)}"><span class="next-icon">${s.icon}</span><div class="grow"><div class="name">${esc(s.title)}</div><div class="muted">${esc(s.text)}</div></div><span class="muted">›</span></a>`).join('')
      || '<p class="card">✓ Nothing is waiting here. You can rest.</p>'}
    <h2>My tools</h2>
    <div class="tiles">
      <a class="tile" href="#jp"><span class="tile-icon jp">日本語</span><span>Japanese</span><span class="muted small">Study for N2</span></a>
      <a class="tile" href="#schedule"><span class="tile-icon">📅</span><span>Schedule</span><span class="muted small">Classes, shifts, pay</span></a>
      <a class="tile" href="#money"><span class="tile-icon">💴</span><span>Money plan</span><span class="muted small">Savings and budget</span></a>
      <a class="tile" href="#health"><span class="tile-icon">🌱</span><span>Health</span><span class="muted small">Sleep, food, cooking</span></a>
    </div>
    ${data.mode === 'cloud'
      ? `<p class="muted center">Synced to your Google account. <button id="out" class="link">Sign out</button></p>`
      : `<p class="muted center">Saved on this device only (sync not set up yet).</p>`}`;
  app.querySelector('#out')?.addEventListener('click', () => { if (confirm('Sign out on this device?')) data.signOut(); });
}

const LEGACY = { home: 'kanji', add: 'kanji/add', chapter: 'kanji/chapter', study: 'kanji/study' };

let follow = null;
async function route() {
  if (!user) return;
  (follow ??= followShifts(data, todayTokyo))();
  const parts = location.hash.slice(1).split('/');
  if (LEGACY[parts[0]]) { location.replace('#' + [LEGACY[parts[0]], ...parts.slice(1)].join('/')); return; }
  window.scrollTo(0, 0);
  const tool = parts[0];
  setBrand(tool);
  if (tool !== 'jp') jpTool?.leaveJp();
  if (tool === 'jp') {
    if (!jpTool) { jpTool = await import('./jp/ui.js'); jpTool.mountJp(data); }
    jpTool.routeJp(parts.slice(1));
  } else if (tool === 'kanji') {
    if (!kanjiMounted) { mountKanji(data); kanjiMounted = true; }
    routeKanji(parts.slice(1));
  } else if (tool === 'schedule') {
    if (!schedule) { schedule = await import('./schedule.js'); schedule.mountSchedule(data); }
    schedule.routeSchedule(parts.slice(1));
  } else if (tool === 'money') {
    if (!moneyTool) { moneyTool = await import('./moneyplan.js'); moneyTool.mountMoney(data); }
    moneyTool.routeMoney(parts.slice(1));
  } else if (tool === 'health') {
    if (!healthTool) { healthTool = await import('./health/ui.js'); healthTool.mountHealth(data); }
    healthTool.routeHealth(parts.slice(1));
  } else {
    hub();
  }
}

data.onUser((u) => {
  const wasSignedIn = !!user;
  user = u;
  if (!u) { signInScreen(); return; }
  if (u.pending) { user = null; app.innerHTML = '<p class="muted center" style="margin-top:40px">Loading your data…</p>'; return; }
  if (!wasSignedIn) route();
});
function loadFailed() {
  setBrand('hub');
  app.innerHTML = `
    <section class="card hero">
      <h1>Couldn't load your data</h1>
      <p class="muted">Check your connection, then reload.</p>
      <button id="reload" class="primary block">Reload</button>
    </section>`;
  app.querySelector('#reload').onclick = () => location.reload();
}

data.onError((msg) => (msg === 'not-allowed' ? notAllowed() : msg === 'load-failed' ? loadFailed() : toast(msg)));
const onHub = () => { if (user && ['', '#hub'].includes(location.hash)) hub(); };
for (const store of [data.events, data.settings, data.money, data.jp, data.health]) store.onChange(onHub);
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (user && !document.hidden) follow?.(); });
app.innerHTML = '<p class="muted center" style="margin-top:40px">Loading…</p>';
