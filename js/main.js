// Entry point: sign-in gate → start screen (#hub) → tools (#jp…, #kanji…, #schedule…, #money…).
import { createData } from './data.js';
import { FIREBASE_CONFIG } from './firebase-config.js';
import { mountKanji, routeKanji } from './app.js';

const app = document.getElementById('app');
const brand = document.querySelector('.brand');
const menuBtn = document.querySelector('.menu-btn');
const data = createData(FIREBASE_CONFIG);
let user = null, kanjiMounted = false, schedule = null, moneyTool = null, jpTool = null;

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
    : tool === 'jp' ? 'Japanese' : tool === 'schedule' ? 'Schedule' : tool === 'money' ? 'Money plan' : 'My Tools';
  brand.setAttribute('href', '#hub');
  // Inside a tool, show a clear way back to the start screen.
  menuBtn.classList.toggle('hidden', !['kanji', 'jp', 'schedule', 'money'].includes(tool) || !user);
}

function signInScreen() {
  setBrand('hub');
  app.innerHTML = `
    <section class="card hero">
      <h1>My Tools</h1>
      <p class="muted">Private. Sign in with your Google account to open your kanji, schedule and money plan.</p>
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

function hub() {
  setBrand('hub');
  app.innerHTML = `
    <h1>Hi${user.name && data.mode === 'cloud' ? `, ${esc(user.name.split(' ')[0])}` : ''}</h1>
    <div class="tiles">
      <a class="tile" href="#jp"><span class="tile-icon jp">日本語</span><span>Japanese</span></a>
      <a class="tile" href="#schedule"><span class="tile-icon">📅</span><span>Schedule</span></a>
      <a class="tile" href="#money"><span class="tile-icon">💴</span><span>Money plan</span></a>
    </div>
    ${data.mode === 'cloud'
      ? `<p class="muted center">Synced to your Google account. <button id="out" class="link">Sign out</button></p>`
      : `<p class="muted center">Saved on this device only (sync not set up yet).</p>`}`;
  app.querySelector('#out')?.addEventListener('click', () => { if (confirm('Sign out on this device?')) data.signOut(); });
}

const LEGACY = { home: 'kanji', add: 'kanji/add', chapter: 'kanji/chapter', study: 'kanji/study' };

async function route() {
  if (!user) return;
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
window.addEventListener('hashchange', route);
app.innerHTML = '<p class="muted center" style="margin-top:40px">Loading…</p>';
