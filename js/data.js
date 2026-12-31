// One data API over two backends:
//  - cloud: Firebase (Google sign-in + Firestore, offline cache, live sync)
//  - local: this device's localStorage (used until Firebase is configured)
// API: {mode, signIn(), signOut(), onUser(cb), onError(cb), kanji, events, settings, money, jp, health}
// where kanji/settings = {get(), set(v), onChange(cb)} and events = {list(), put(ev), remove(id), onChange(cb)}.
import { loadState, saveState, emptyState, STORAGE_KEY } from './store.js';
import { chapterDocs, stateFromChapterDocs, diffDocs, mergeKanji, scheduleUploads } from './cloud.js';
import { cleanEvent } from './events.js';
import { DEFAULT_SETTINGS } from './pay.js';
import { DEFAULT_MONEY, SAVED_POTS } from './money.js';
import { cleanJp, jpDocs, jpFromDocs } from './jp/progress.js';
import { cleanHealth, healthDocs, healthFromDocs } from './health/state.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.0';

function emitter() {
  const subs = new Set();
  return { on: (cb) => { subs.add(cb); return () => subs.delete(cb); }, emit: (v) => subs.forEach(cb => cb(v)) };
}

// Settings saved by an older version may lack newer fields: fill them from defaults.
export function withDefaults(s) {
  const src = s && typeof s === 'object' ? s : {};
  const job = { ...DEFAULT_SETTINGS.job, ...(src.job || {}) };
  if (!Array.isArray(job.rates) || !job.rates.length) job.rates = DEFAULT_SETTINGS.job.rates;
  return {
    ...DEFAULT_SETTINGS, ...src, job,
    limits: { ...DEFAULT_SETTINGS.limits, ...(src.limits || {}) },
    otherJobs: cleanJobs(src.otherJobs),
    slips: cleanSlips(src.slips),
  };
}

// Payslips by work month: {'YYYY-MM': {regular, prep, days, base, extra, transport, meal, net}}.
export const SLIP_FIELDS = ['regular', 'prep', 'days', 'base', 'extra', 'transport', 'meal', 'net'];
export function cleanSlip(o) {
  if (!o || typeof o !== 'object') return null;
  const out = {};
  for (const k of SLIP_FIELDS) {
    const v = Number(o[k] ?? 0);
    if (!Number.isFinite(v) || v < 0) return null;
    out[k] = v;
  }
  if (typeof o.note === 'string' && o.note.trim()) out.note = o.note.trim().slice(0, 200);
  return out;
}
export function cleanSlips(src) {
  const out = {};
  if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
  for (const [m, o] of Object.entries(src)) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) continue;
    const c = cleanSlip(o);
    if (c) out[m] = c;
  }
  return out;
}

// Extra flat-rate jobs: keep only well-formed ones.
export function cleanJobs(list) {
  if (!Array.isArray(list)) return [];
  const n = (x, d) => (Number.isFinite(Number(x)) && Number(x) >= 0 ? Number(x) : d);
  return list.filter(o => o && typeof o.id === 'string' && /^[\w-]{1,64}$/.test(o.id) && o.id !== 'main' && Number(o.rate) > 0)
    .map(o => ({
      id: o.id, name: String(o.name || 'Other job').trim() || 'Other job', rate: Number(o.rate),
      transport: n(o.transport, 0), meal: n(o.meal, 0), breakAfterMin: n(o.breakAfterMin, 405), breakMin: n(o.breakMin, 45),
      payday: Math.min(28, Math.max(1, Math.round(n(o.payday, 25)) || 25)),
    }));
}

// Money plan settings + month records; fill anything missing from defaults.
export function withMoneyDefaults(m) {
  const src = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  return {
    ...DEFAULT_MONEY, ...src,
    fixedCosts: Array.isArray(src.fixedCosts) ? src.fixedCosts.filter(f => f && typeof f.name === 'string' && Number.isFinite(f.amount)) : DEFAULT_MONEY.fixedCosts,
    split: { normal: { ...DEFAULT_MONEY.split.normal, ...obj(obj(src.split).normal) }, tight: { ...DEFAULT_MONEY.split.tight, ...obj(obj(src.split).tight) } },
    caps: { ...DEFAULT_MONEY.caps, ...obj(src.caps) },
    bufferOverflow: { ...DEFAULT_MONEY.bufferOverflow, ...obj(src.bufferOverflow) },
    emergencyOverflow: { ...DEFAULT_MONEY.emergencyOverflow, ...obj(src.emergencyOverflow) },
    accounts: { ...DEFAULT_MONEY.accounts, ...obj(src.accounts) },
    banks: { ...DEFAULT_MONEY.banks, ...obj(src.banks) },
    transferInfo: { ...obj(src.transferInfo) },
    start: src.start && typeof src.start === 'object' ? src.start : null,
    months: obj(src.months),
    spends: (Array.isArray(src.spends) ? src.spends : []).filter(s => s && typeof s === 'object' && typeof s.id === 'string'
      && SAVED_POTS.includes(s.pot) && Number.isFinite(s.amount) && s.amount > 0 && Number.isFinite(s.at) && typeof s.after === 'string'),
  };
}

function readJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
}

function createLocal() {
  const ev = { user: emitter(), kanji: emitter(), events: emitter(), settings: emitter(), money: emitter(), jp: emitter(), health: emitter(), error: emitter() };
  let kanji = loadState(localStorage);
  let jp = cleanJp(readJSON('hub.jp', null));
  let health = cleanHealth(readJSON('hub.health', null));
  let events = readJSON('hub.events', []);
  if (!Array.isArray(events)) events = [];
  let settings = withDefaults(readJSON('hub.settings', null));
  let money = withMoneyDefaults(readJSON('hub.money', null));
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { ev.error.emit('Could not save on this device.'); } };
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) { kanji = loadState(localStorage); ev.kanji.emit(kanji); }
    if (e.key === 'hub.events') { events = readJSON('hub.events', []); ev.events.emit(events); }
    if (e.key === 'hub.settings') { settings = withDefaults(readJSON('hub.settings', null)); ev.settings.emit(settings); }
    if (e.key === 'hub.money') { money = withMoneyDefaults(readJSON('hub.money', null)); ev.money.emit(money); }
    if (e.key === 'hub.jp') { jp = cleanJp(readJSON('hub.jp', null)); ev.jp.emit(jp); }
    if (e.key === 'hub.health') { health = cleanHealth(readJSON('hub.health', null)); ev.health.emit(health); }
  });
  return {
    mode: 'local',
    uidNow: () => 'local',
    signIn: async () => {}, signOut: async () => {},
    onUser: (cb) => { setTimeout(() => cb({ uid: 'local', name: 'This device' })); return ev.user.on(cb); },
    onError: ev.error.on,
    kanji: {
      get: () => kanji,
      set: (s) => { kanji = s; try { saveState(localStorage, s); } catch { ev.error.emit('Could not save on this device.'); } ev.kanji.emit(kanji); },
      onChange: ev.kanji.on,
    },
    events: {
      list: () => events,
      put: (e) => { events = [...events.filter(x => x.id !== e.id), e]; save('hub.events', events); ev.events.emit(events); },
      remove: (id) => { events = events.filter(x => x.id !== id); save('hub.events', events); ev.events.emit(events); },
      onChange: ev.events.on,
    },
    settings: {
      get: () => settings,
      set: (s) => { settings = withDefaults(s); save('hub.settings', settings); ev.settings.emit(settings); },
      onChange: ev.settings.on,
    },
    money: {
      get: () => money,
      set: (m) => { money = withMoneyDefaults(m); save('hub.money', money); ev.money.emit(money); },
      onChange: ev.money.on,
    },
    jp: {
      get: () => jp,
      set: (s) => { jp = cleanJp(s); save('hub.jp', jp); ev.jp.emit(jp); },
      onChange: ev.jp.on,
    },
    health: {
      get: () => health,
      set: (h) => { health = cleanHealth(h); save('hub.health', health); ev.health.emit(health); },
      onChange: ev.health.on,
      fresh: async () => true,
    },
  };
}

function createCloud(config) {
  const ev = { user: emitter(), kanji: emitter(), events: emitter(), settings: emitter(), money: emitter(), jp: emitter(), health: emitter(), error: emitter() };
  let jp = cleanJp(null), jpDocsNow = {};
  let health = cleanHealth(null);
  let fb = null, uid = null, unsubs = [];
  let kanji = emptyState(), kanjiDocs = {}, events = [], settings = withDefaults(null), money = withMoneyDefaults(null);
  let ready = { kanji: false, events: false, settings: false, money: false, jp: false, health: false };

  const load = (async () => {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`),
    ]);
    const app = appMod.initializeApp(config);
    const auth = authMod.getAuth(app);
    const db = fsMod.initializeFirestore(app, {
      localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentMultipleTabManager() }),
    });
    fb = { auth, db, ...authMod, ...fsMod };
    const redirecting = sessionStorage.getItem('hub.redirect');
    sessionStorage.removeItem('hub.redirect');
    authMod.getRedirectResult(auth).then((r) => {
      if (redirecting && !r && !auth.currentUser) {
        ev.error.emit('Sign-in did not finish. Open the site in Safari or Chrome itself (not from a Home Screen icon) and try again.');
      }
    }).catch((e) => ev.error.emit(authMessage(e)));
    authMod.onAuthStateChanged(auth, (user) => {
      unsubs.forEach(u => u()); unsubs = [];
      uid = user ? user.uid : null;
      if (user) ev.user.emit({ uid: user.uid, pending: true });
      ready = { kanji: false, events: false, settings: false, money: false, jp: false, health: false };
      if (!user) { ev.user.emit(null); return; }
      subscribe(user);
    });
  })().catch((e) => ev.error.emit('Could not load sign-in. Check your connection and reload. (' + (e.message || e) + ')'));

  const col = (name) => fb.collection(fb.db, 'users', uid, name);
  const allReady = () => ready.kanji && ready.events && ready.settings && ready.money && ready.jp && ready.health;
  const fail = (e) => ev.error.emit(e?.code === 'permission-denied' ? 'not-allowed'
    : !allReady() ? 'load-failed' : (e?.message || String(e)));
  const maybeReady = (user) => {
    if (allReady()) ev.user.emit({ uid: user.uid, name: user.displayName || user.email || 'Signed in' });
  };

  function subscribe(user) {
    let merged = false, migrated = false;
    const server = { events: false, settings: false, hasSettings: false };
    // First sign-in on this device: move schedule data saved here before sync existed.
    const migrateSchedule = () => {
      if (migrated || !server.events || !server.settings) return;
      migrated = true;
      const up = scheduleUploads(readJSON('hub.events', []), events, readJSON('hub.settings', null), server.hasSettings);
      if (!up.events.length && !up.settings) { localStorage.removeItem('hub.events'); localStorage.removeItem('hub.settings'); return; }
      const batch = fb.writeBatch(fb.db);
      for (const e of up.events) { const { id, ...rest } = e; batch.set(fb.doc(col('events'), id), rest); }
      if (up.settings) batch.set(fb.doc(fb.db, 'users', uid, 'settings', 'main'), JSON.parse(JSON.stringify(withDefaults(up.settings))));
      batch.commit().then(() => { localStorage.removeItem('hub.events'); localStorage.removeItem('hub.settings'); }).catch(fail);
    };
    unsubs.push(fb.onSnapshot(col('kanjiChapters'), (snap) => {
      const docs = {};
      snap.forEach(d => { docs[d.id] = d.data(); });
      kanjiDocs = docs;
      kanji = stateFromChapterDocs(docs);
      // First sign-in on this device: fold in what it had saved locally, then forget the local copy.
      if (!merged && !snap.metadata.fromCache) {
        merged = true;
        const local = loadState(localStorage);
        if (local.chapters.length) {
          writeKanji(mergeKanji(local, kanji))
            .then(() => { try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } })
            .catch(fail);
        }
      }
      ev.kanji.emit(kanji);
      if (!ready.kanji) { ready.kanji = true; maybeReady(user); }
    }, fail));
    unsubs.push(fb.onSnapshot(col('events'), (snap) => {
      events = [];
      snap.forEach(d => { const e = cleanEvent({ ...d.data(), id: d.id }); if (e) events.push(e); });
      if (!snap.metadata.fromCache) { server.events = true; migrateSchedule(); }
      ev.events.emit(events);
      if (!ready.events) { ready.events = true; maybeReady(user); }
    }, fail));
    unsubs.push(fb.onSnapshot(fb.doc(fb.db, 'users', uid, 'settings', 'main'), (snap) => {
      settings = withDefaults(snap.exists() ? snap.data() : null);
      if (!snap.metadata.fromCache) { server.settings = true; server.hasSettings = snap.exists(); migrateSchedule(); }
      ev.settings.emit(settings);
      if (!ready.settings) { ready.settings = true; maybeReady(user); }
    }, fail));
    let moneyMigrated = false;
    unsubs.push(fb.onSnapshot(fb.doc(fb.db, 'users', uid, 'money', 'main'), (snap) => {
      money = withMoneyDefaults(snap.exists() ? snap.data() : null);
      // Money plan used on this device before sign-in: upload it if the account has none.
      if (!moneyMigrated && !snap.metadata.fromCache) {
        moneyMigrated = true;
        const local = readJSON('hub.money', null);
        if (local && !snap.exists()) {
          fb.setDoc(snap.ref, JSON.parse(JSON.stringify(withMoneyDefaults(local))))
            .then(() => localStorage.removeItem('hub.money')).catch(fail);
        } else if (local) localStorage.removeItem('hub.money');
      }
      ev.money.emit(money);
      if (!ready.money) { ready.money = true; maybeReady(user); }
    }, fail));
    let jpMigrated = false;
    unsubs.push(fb.onSnapshot(col('jp'), (snap) => {
      const docs = {};
      snap.forEach(d => { docs[d.id] = d.data(); });
      jpDocsNow = docs;
      jp = jpFromDocs(docs);
      // Japanese progress saved on this device before sign-in: upload it if the account has none.
      if (!jpMigrated && !snap.metadata.fromCache) {
        jpMigrated = true;
        const local = readJSON('hub.jp', null);
        if (local && snap.empty) writeJp(cleanJp(local)).then(() => localStorage.removeItem('hub.jp')).catch(fail);
        else if (local) localStorage.removeItem('hub.jp');
      }
      ev.jp.emit(jp);
      if (!ready.jp) { ready.jp = true; maybeReady(user); }
    }, fail));
    let healthMigrated = false;
    unsubs.push(fb.onSnapshot(col('health'), (snap) => {
      const docs = {};
      snap.forEach(d => { docs[d.id] = d.data(); });
      health = healthFromDocs(docs);
      if (!healthMigrated && !snap.metadata.fromCache) {
        healthMigrated = true;
        const local = readJSON('hub.health', null);
        if (local && snap.empty) writeHealth(cleanHealth(local)).then(() => localStorage.removeItem('hub.health')).catch(fail);
        else if (local) localStorage.removeItem('hub.health');
      }
      ev.health.emit(health);
      if (!ready.health) { ready.health = true; maybeReady(user); }
    }, fail));
  }

  // Only the days that changed are written, so two devices don't overwrite each other.
  function writeHealth(next) {
    const nextDocs = healthDocs(next);
    const { upserts, deletes } = diffDocs(healthDocs(health), nextDocs);
    health = next;
    const batch = fb.writeBatch(fb.db);
    for (const [id, d] of Object.entries(upserts)) batch.set(fb.doc(col('health'), id), JSON.parse(JSON.stringify(d)));
    for (const id of deletes) batch.delete(fb.doc(col('health'), id));
    return batch.commit();
  }

  function writeJp(next) {
    const nextDocs = jpDocs(next);
    const { upserts } = diffDocs(jpDocsNow, nextDocs);
    jp = next; jpDocsNow = nextDocs;
    const batch = fb.writeBatch(fb.db);
    for (const [id, d] of Object.entries(upserts)) batch.set(fb.doc(col('jp'), id), JSON.parse(JSON.stringify(d)));
    return batch.commit();
  }

  function writeKanji(next) {
    const nextDocs = chapterDocs(next);
    const { upserts, deletes } = diffDocs(kanjiDocs, nextDocs);
    kanji = next; kanjiDocs = nextDocs;
    const batch = fb.writeBatch(fb.db);
    for (const [id, d] of Object.entries(upserts)) batch.set(fb.doc(col('kanjiChapters'), id), d);
    for (const id of deletes) batch.delete(fb.doc(col('kanjiChapters'), id));
    return batch.commit();
  }

  return {
    mode: 'cloud',
    uidNow: () => uid,
    async signIn() {
      await load;
      const provider = new fb.GoogleAuthProvider();
      try {
        await fb.signInWithPopup(fb.auth, provider);
      } catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) {
          sessionStorage.setItem('hub.redirect', '1');
          await fb.signInWithRedirect(fb.auth, provider);
        } else if (e.code !== 'auth/popup-closed-by-user') {
          ev.error.emit(authMessage(e));
        }
      }
    },
    async signOut() { await load; await fb.signOut(fb.auth); },
    onUser: ev.user.on,
    onError: ev.error.on,
    kanji: { get: () => kanji, set: (s) => { writeKanji(s).catch(fail); ev.kanji.emit(kanji); }, onChange: ev.kanji.on },
    events: {
      list: () => events,
      put: (e) => { const { id, ...rest } = e; fb.setDoc(fb.doc(col('events'), id), JSON.parse(JSON.stringify(rest))).catch(fail); },
      remove: (id) => { fb.deleteDoc(fb.doc(col('events'), id)).catch(fail); },
      onChange: ev.events.on,
    },
    settings: {
      get: () => settings,
      set: (s) => { fb.setDoc(fb.doc(fb.db, 'users', uid, 'settings', 'main'), JSON.parse(JSON.stringify(withDefaults(s)))).catch(fail); },
      onChange: ev.settings.on,
    },
    money: {
      get: () => money,
      set: (m) => { fb.setDoc(fb.doc(fb.db, 'users', uid, 'money', 'main'), JSON.parse(JSON.stringify(withMoneyDefaults(m)))).catch(fail); },
      onChange: ev.money.on,
    },
    jp: { get: () => jp, set: (s) => { writeJp(cleanJp(s)).catch(fail); ev.jp.emit(jp); }, onChange: ev.jp.on },
    health: { get: () => health, set: (h) => { writeHealth(cleanHealth(h)).catch(fail); ev.health.emit(health); }, onChange: ev.health.on,
      // True once health, events and settings are the server's newest; false when offline.
      fresh: async () => {
        try {
          await Promise.all([fb.getDocsFromServer(col('health')), fb.getDocsFromServer(col('events')), fb.getDocFromServer(fb.doc(fb.db, 'users', uid, 'settings', 'main'))]);
          await new Promise(r => setTimeout(r, 300)); // let the listeners above take in what arrived
          return true;
        } catch { return false; }
      } },
  };
}

function authMessage(e) {
  if (e?.code === 'auth/unauthorized-domain') return 'This website is not yet allowed in Firebase (Authorized domains).';
  if (e?.code === 'auth/network-request-failed') return 'No connection. Try again when you are online.';
  return 'Sign-in failed: ' + (e?.code || e?.message || e);
}

export const createData = (config) => (config ? createCloud(config) : createLocal());
