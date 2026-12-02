// App state: chapters of kanji (with chosen words) plus SRS state per card.
// Every function returns a new state; inputs are never mutated.
import { newCardState, review, isDue } from './srs.js';

export const STORAGE_KEY = 'kanjiReview.v1';

export const emptyState = () => ({ chapters: [], cards: {} });

const clone = (s) => JSON.parse(JSON.stringify(s));

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const strings = (a) => (Array.isArray(a) ? a.filter(x => typeof x === 'string') : []);
const num = (x, d) => (Number.isFinite(x) ? x : d);

// Rebuild state from untrusted JSON (storage or a backup file), dropping
// anything malformed. Returns null if it isn't app data at all.
function sanitizeState(s, now) {
  if (!isObj(s) || !Array.isArray(s.chapters)) return null;
  const chapters = s.chapters
    .filter(c => isObj(c) && typeof c.id === 'string' && c.id && !c.id.includes('/'))
    .map(c => ({
      id: c.id,
      name: typeof c.name === 'string' ? c.name : 'Chapter',
      createdAt: num(c.createdAt, 0),
      kanji: (Array.isArray(c.kanji) ? c.kanji : [])
        .filter(k => isObj(k) && typeof k.kanji === 'string' && k.kanji)
        .map(k => normEntry({
          kanji: k.kanji, on: strings(k.on), kun: strings(k.kun), meanings: strings(k.meanings),
          words: (Array.isArray(k.words) ? k.words : [])
            .filter(w => isObj(w) && typeof w.written === 'string' && w.written && typeof w.reading === 'string')
            .map(w => ({ written: w.written, reading: w.reading, meaning: typeof w.meaning === 'string' ? w.meaning : '' })),
        })),
    }));
  const cards = {};
  for (const [id, c] of Object.entries(isObj(s.cards) ? s.cards : {})) {
    if (isObj(c) && Number.isFinite(c.due)) cards[id] = { step: Math.max(0, num(c.step, 0)), due: c.due, misses: num(c.misses, 0) };
  }
  return syncCards({ chapters, cards }, now);
}

export function loadState(storage) {
  try {
    return sanitizeState(JSON.parse(storage.getItem(STORAGE_KEY)), Date.now()) || emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(storage, state) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const wordCardId = (chapterId, written) => `${chapterId}|${written}`;
const kanjiCardId = (chapterId, k) => `${chapterId}|kanji:${k}`;

// Every card in the deck: one per word, or one for the kanji itself if it has no words.
// A word shared by two kanji in a chapter (依頼 under 依 and 頼) is one card.
export function allItems(state) {
  const out = [], seen = new Set();
  for (const ch of state.chapters) {
    for (const k of ch.kanji) {
      if (k.words.length) {
        for (const w of k.words) {
          const cardId = wordCardId(ch.id, w.written);
          if (!seen.has(cardId)) { seen.add(cardId); out.push({ cardId, item: { chapterId: ch.id, kanji: k, word: w } }); }
        }
      } else {
        out.push({ cardId: kanjiCardId(ch.id, k.kanji), item: { chapterId: ch.id, kanji: k, word: null } });
      }
    }
  }
  return out;
}

// Create cards for new items (due now) and drop cards whose item is gone.
function syncCards(state, now) {
  const cards = {};
  for (const { cardId } of allItems(state)) cards[cardId] = state.cards[cardId] || newCardState(now);
  state.cards = cards;
  return state;
}

const normEntry = (e) => ({
  kanji: e.kanji, on: e.on || [], kun: e.kun || [], meanings: e.meanings || [], words: dedupeWords(e.words || []),
});

function dedupeWords(words) {
  const seen = new Set();
  return words.filter(w => !seen.has(w.written) && seen.add(w.written));
}

export function addChapter(state, name, entries, now) {
  const s = clone(state);
  let id = `c${now.toString(36)}`;
  for (let n = 1; s.chapters.some(c => c.id === id); n++) id = `c${now.toString(36)}_${n}`;
  s.chapters.push({ id, name, createdAt: now, kanji: [] });
  return addKanjiToChapter(s, id, entries, now);
}

export function addKanjiToChapter(state, chapterId, entries, now) {
  const s = clone(state);
  const ch = s.chapters.find(c => c.id === chapterId);
  if (!ch) return s;
  for (const e of entries) {
    if (!ch.kanji.some(k => k.kanji === e.kanji)) ch.kanji.push(normEntry(e));
  }
  return syncCards(s, now);
}

export function removeChapter(state, chapterId) {
  const s = clone(state);
  s.chapters = s.chapters.filter(c => c.id !== chapterId);
  return syncCards(s, 0);
}

function findKanji(s, chapterId, kanji) {
  return s.chapters.find(c => c.id === chapterId)?.kanji.find(k => k.kanji === kanji);
}

export function removeWord(state, chapterId, kanji, written, now = Date.now()) {
  const s = clone(state);
  const k = findKanji(s, chapterId, kanji);
  if (k) k.words = k.words.filter(w => w.written !== written);
  return syncCards(s, now);
}

export function addWord(state, chapterId, kanji, word, now) {
  const s = clone(state);
  const k = findKanji(s, chapterId, kanji);
  if (k && !k.words.some(w => w.written === word.written)) k.words.push({ ...word });
  return syncCards(s, now);
}

export function recordAnswer(state, cardId, correct, now) {
  if (!state.cards[cardId]) return state;
  const s = clone(state);
  s.cards[cardId] = review(s.cards[cardId], correct, now);
  return s;
}

export function dueCards(state, now, chapterId) {
  return allItems(state)
    .filter(({ cardId, item }) => (!chapterId || item.chapterId === chapterId)
      && isDue(state.cards[cardId] || newCardState(now), now))
    .sort((a, b) => (state.cards[a.cardId]?.due ?? now) - (state.cards[b.cardId]?.due ?? now));
}

export function exportJSON(state) {
  return JSON.stringify(state, null, 1);
}

export function importJSON(text, now = Date.now()) {
  let s = null;
  try { s = sanitizeState(JSON.parse(text), now); } catch { /* fall through */ }
  if (!s) throw new Error('This file is not a Kanji Review backup.');
  return s;
}
