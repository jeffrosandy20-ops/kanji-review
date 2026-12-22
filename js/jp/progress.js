// Japanese study progress: card states, daily log, settings, reading log. Pure;
// every function returns a new state. Card ids: k:<kanji>, w:<written>|<reading>,
// g:<grammar id>, r:<written>|<reading> (words added while reading).
import { newCardState, review, knownCardState } from '../srs.js';

export const DEFAULT_TARGET = '2027-07-04';
const ID_RE = /^(k:\S|[wr]:[^|\s]+\|[^|\s]+|g:n[2-5]-[a-z0-9-]+)$/u;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const str = (x, d = '') => (typeof x === 'string' ? x : d);
const nat = (x, d = 0) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : d);
const clone = (s) => JSON.parse(JSON.stringify(s));

export const emptyJp = () => ({
  cards: {}, log: {},
  settings: { target: DEFAULT_TARGET, book: { title: '魔女の宅急便', page: 0, pages: 0 } },
  sessions: [], readWords: [],
});

// Rebuild from untrusted data (storage or synced docs); never throws.
export function cleanJp(raw) {
  const s = emptyJp();
  if (!isObj(raw)) return s;
  for (const [id, c] of Object.entries(isObj(raw.cards) ? raw.cards : {})) {
    if (ID_RE.test(id) && isObj(c) && Number.isFinite(c.due)) s.cards[id] = { step: nat(c.step), due: c.due, misses: nat(c.misses) };
  }
  for (const [d, v] of Object.entries(isObj(raw.log) ? raw.log : {})) {
    if (!DATE_RE.test(d) || !isObj(v)) continue;
    const day = {};
    if (Number.isFinite(v.ms) && v.ms > 0) day.ms = v.ms;
    if (v.cleared === true) day.cleared = true;
    for (const k of ['nv', 'ng']) if (Number.isInteger(v[k]) && v[k] > 0) day[k] = v[k];
    if (Object.keys(day).length) s.log[d] = day;
  }
  const st = isObj(raw.settings) ? raw.settings : {};
  if (DATE_RE.test(str(st.target))) s.settings.target = st.target;
  const b = isObj(st.book) ? st.book : {};
  s.settings.book = { title: str(b.title).trim() || s.settings.book.title, page: nat(b.page), pages: nat(b.pages) };
  s.sessions = (Array.isArray(raw.sessions) ? raw.sessions : [])
    .filter(x => isObj(x) && DATE_RE.test(str(x.date)) && Number.isFinite(x.to))
    .map(x => ({ date: x.date, from: nat(x.from), to: nat(x.to), min: nat(x.min) }));
  s.readWords = (Array.isArray(raw.readWords) ? raw.readWords : [])
    .filter(x => isObj(x) && str(x.w).trim() && str(x.r).trim())
    .map(x => ({ w: x.w.trim(), r: x.r.trim(), m: str(x.m).trim(), page: nat(x.page) }));
  return s;
}

export function answerNew(s, id, correct, now) {
  const n = clone(s);
  n.cards[id] = correct ? knownCardState(now) : review(newCardState(now), false, now);
  return n;
}

export function answerReview(s, id, correct, now) {
  if (!s.cards[id]) return answerNew(s, id, correct, now);
  const n = clone(s);
  n.cards[id] = review(n.cards[id], correct, now);
  return n;
}

export function logTime(s, date, ms) {
  const n = clone(s);
  const day = n.log[date] || {};
  n.log[date] = { ...day, ms: (day.ms || 0) + ms };
  return n;
}

export function markCleared(s, date) {
  const n = clone(s);
  n.log[date] = { ...(n.log[date] || {}), cleared: true };
  return n;
}

// Count one new item introduced today: kind 'nv' (kanji & words) or 'ng' (grammar).
export function countNew(s, date, kind) {
  const n = clone(s);
  const day = n.log[date] || {};
  n.log[date] = { ...day, [kind]: (day[kind] || 0) + 1 };
  return n;
}

export const dueIds = (s, now) => Object.entries(s.cards)
  .filter(([, c]) => c.due <= now).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);

export const readableCount = (s) => Object.entries(s.cards)
  .filter(([id, c]) => /^[kwr]:/.test(id) && c.step >= 5).length;

export const readId = (w) => `r:${w.w}|${w.r}`;

export function addReadWord(s, word, now) {
  const n = clone(s);
  const w = { w: word.w.trim(), r: word.r.trim(), m: str(word.m).trim(), page: nat(word.page) };
  if (!n.readWords.some(x => x.w === w.w && x.r === w.r)) n.readWords.push(w);
  const id = readId(w);
  if (!n.cards[id]) n.cards[id] = newCardState(now);
  return n;
}

export function removeReadWord(s, w, r) {
  const n = clone(s);
  n.readWords = n.readWords.filter(x => !(x.w === w && x.r === r));
  delete n.cards[`r:${w}|${r}`];
  return n;
}

export function addSession(s, { date, from, to, min }) {
  const n = clone(s);
  n.sessions.push({ date, from: nat(from), to: nat(to), min: nat(min) });
  n.settings.book.page = Math.max(n.settings.book.page, nat(to));
  return n;
}

// Firestore docs: kanji, grammar and reading cards one doc each; the ~5,000 word
// cards in 16 buckets so a save only rewrites a small doc. Plus a meta doc.
const W_BUCKETS = 16;
const bucket = (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h % W_BUCKETS; };
const docIdFor = (id) => (id[0] === 'w' ? `cards-w${bucket(id)}` : `cards-${id[0]}`);

export function jpDocs(s) {
  const docs = { 'cards-k': {}, 'cards-g': {}, 'cards-r': {} };
  for (let i = 0; i < W_BUCKETS; i++) docs[`cards-w${i}`] = {};
  for (const [id, c] of Object.entries(s.cards)) docs[docIdFor(id)][id] = c;
  const out = {};
  for (const [k, v] of Object.entries(docs)) out[k] = { cards: v };
  out.meta = { log: s.log, settings: s.settings, sessions: s.sessions, readWords: s.readWords };
  return out;
}

export function jpFromDocs(docs) {
  const d = isObj(docs) ? docs : {};
  const cards = {};
  for (const [k, v] of Object.entries(d)) if (k.startsWith('cards-') && isObj(v?.cards)) Object.assign(cards, v.cards);
  return cleanJp({ ...(isObj(d.meta) ? d.meta : {}), cards });
}

// Another device saved while this one had unsaved changes: start from the
// remote state and re-apply only the cards changed here. Day logs keep the
// larger values, so study time is never lost twice over.
export function rebase(remote, local, dirtyIds) {
  const cards = { ...remote.cards };
  for (const id of dirtyIds) if (local.cards[id]) cards[id] = local.cards[id];
  const log = { ...remote.log };
  for (const [d, l] of Object.entries(local.log)) {
    const r = log[d] || {};
    const day = { ms: Math.max(r.ms || 0, l.ms || 0) };
    if (r.cleared || l.cleared) day.cleared = true;
    for (const k of ['nv', 'ng']) if (r[k] || l[k]) day[k] = Math.max(r[k] || 0, l[k] || 0);
    log[d] = day;
  }
  return { ...remote, cards, log };
}
