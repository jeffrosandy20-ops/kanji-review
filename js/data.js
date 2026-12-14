// One data API over two backends:
//  - cloud: Firebase (Google sign-in + Firestore, offline cache, live sync)
//  - local: this device's localStorage (used until Firebase is configured)
// API: {mode, signIn(), signOut(), onUser(cb), onError(cb), kanji, events, settings}
// where kanji/settings = {get(), set(v), onChange(cb)} and events = {list(), put(ev), remove(id), onChange(cb)}.
import { loadState, saveState, emptyState, STORAGE_KEY } from './store.js';
import { chapterDocs, stateFromChapterDocs, diffDocs, mergeKanji } from './cloud.js';
import { DEFAULT_SETTINGS } from './pay.js';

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
  };
}

function readJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
}

function createLocal() {
  const ev = { user: emitter(), kanji: emitter(), events: emitter(), settings: emitter(), error: emitter() };
  let kanji = loadState(localStorage);
  let events = readJSON('hub.events', []);
  if (!Array.isArray(events)) events = [];
  let settings = withDefaults(readJSON('hub.settings', null));
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { ev.error.emit('Could not save on this device.'); } };
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) { kanji = loadState(localStorage); ev.kanji.emit(kanji); }
    if (e.key === 'hub.events') { events = readJSON('hub.events', []); ev.events.emit(events); }
    if (e.key === 'hub.settings') { settings = withDefaults(readJSON('hub.settings', null)); ev.settings.emit(settings); }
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
  };
}

function createCloud(config) {
  const ev = { user: emitter(), kanji: emitter(), events: emitter(), settings: emitter(), error: emitter() };
  let fb = null, uid = null, unsubs = [];
  let kanji = emptyState(), kanjiDocs = {}, events = [], settings = withDefaults(null);
  let ready = { kanji: false, events: false, settings: false };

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
    authMod.getRedirectResult(auth).catch((e) => ev.error.emit(authMessage(e)));
    authMod.onAuthStateChanged(auth, (user) => {
      unsubs.forEach(u => u()); unsubs = [];
      uid = user ? user.uid : null;
      if (user) ev.user.emit({ uid: user.uid, pending: true });
      ready = { kanji: false, events: false, settings: false };
      if (!user) { ev.user.emit(null); return; }
      subscribe(user);
    });
  })().catch((e) => ev.error.emit('Could not load sign-in. Check your connection and reload. (' + (e.message || e) + ')'));

  const col = (name) => fb.collection(fb.db, 'users', uid, name);
  const fail = (e) => ev.error.emit(e?.code === 'permission-denied' ? 'not-allowed' : (e?.message || String(e)));
  const maybeReady = (user) => {
    if (ready.kanji && ready.events && ready.settings) ev.user.emit({ uid: user.uid, name: user.displayName || user.email || 'Signed in' });
  };

  function subscribe(user) {
    let merged = false;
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
          writeKanji(mergeKanji(local, kanji));
          try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
        }
      }
      ev.kanji.emit(kanji);
      if (!ready.kanji) { ready.kanji = true; maybeReady(user); }
    }, fail));
    unsubs.push(fb.onSnapshot(col('events'), (snap) => {
      events = [];
      snap.forEach(d => events.push({ ...d.data(), id: d.id }));
      ev.events.emit(events);
      if (!ready.events) { ready.events = true; maybeReady(user); }
    }, fail));
    unsubs.push(fb.onSnapshot(fb.doc(fb.db, 'users', uid, 'settings', 'main'), (snap) => {
      settings = withDefaults(snap.exists() ? snap.data() : null);
      ev.settings.emit(settings);
      if (!ready.settings) { ready.settings = true; maybeReady(user); }
    }, fail));
  }

  function writeKanji(next) {
    const nextDocs = chapterDocs(next);
    const { upserts, deletes } = diffDocs(kanjiDocs, nextDocs);
    kanji = next; kanjiDocs = nextDocs;
    const batch = fb.writeBatch(fb.db);
    for (const [id, d] of Object.entries(upserts)) batch.set(fb.doc(col('kanjiChapters'), id), d);
    for (const id of deletes) batch.delete(fb.doc(col('kanjiChapters'), id));
    batch.commit().catch(fail);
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
          await fb.signInWithRedirect(fb.auth, provider);
        } else if (e.code !== 'auth/popup-closed-by-user') {
          ev.error.emit(authMessage(e));
        }
      }
    },
    async signOut() { await load; await fb.signOut(fb.auth); },
    onUser: ev.user.on,
    onError: ev.error.on,
    kanji: { get: () => kanji, set: (s) => { writeKanji(s); ev.kanji.emit(kanji); }, onChange: ev.kanji.on },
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
  };
}

function authMessage(e) {
  if (e?.code === 'auth/unauthorized-domain') return 'This website is not yet allowed in Firebase (Authorized domains).';
  if (e?.code === 'auth/network-request-failed') return 'No connection. Try again when you are online.';
  return 'Sign-in failed: ' + (e?.code || e?.message || e);
}

export const createData = (config) => (config ? createCloud(config) : createLocal());
