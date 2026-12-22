// Mapping between the kanji state (store.js) and one cloud document per chapter,
// plus the merge used the first time a device signs in. Pure functions.
import { importJSON } from './store.js';
import { cleanEvent } from './events.js';

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

export function chapterDocs(state) {
  const docs = {};
  for (const ch of state.chapters) {
    const prefix = `${ch.id}|`;
    const cards = {};
    for (const [id, c] of Object.entries(state.cards)) if (id.startsWith(prefix)) cards[id] = c;
    docs[ch.id] = { name: ch.name, createdAt: ch.createdAt, kanji: ch.kanji, cards };
  }
  return docs;
}

export function stateFromChapterDocs(docs, now = Date.now()) {
  const chapters = [], cards = {};
  for (const [id, d] of Object.entries(docs || {})) {
    if (!isObj(d)) continue;
    chapters.push({ id, name: d.name, createdAt: d.createdAt, kanji: d.kanji });
    if (isObj(d.cards)) for (const [cid, c] of Object.entries(d.cards)) if (cid.startsWith(`${id}|`)) cards[cid] = c;
  }
  chapters.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0) || a.id.localeCompare(b.id));
  return importJSON(JSON.stringify({ chapters, cards }), now);
}

// Same content in a different key order is not a change.
const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x));

export function diffDocs(prev, next) {
  const upserts = {}, deletes = [];
  for (const [id, d] of Object.entries(next)) if (stable(prev[id]) !== stable(d)) upserts[id] = d;
  for (const id of Object.keys(prev)) if (!(id in next)) deletes.push(id);
  return { upserts, deletes };
}

const further = (a, b) => a.step > b.step || (a.step === b.step && a.due > b.due);

// Combine what this device had saved with what is already in the account.
export function mergeKanji(local, cloud, now = Date.now()) {
  const merged = JSON.parse(JSON.stringify(cloud));
  for (const lch of local.chapters) {
    const ch = merged.chapters.find(c => c.id === lch.id);
    if (!ch) { merged.chapters.push(JSON.parse(JSON.stringify(lch))); continue; }
    for (const lk of lch.kanji) {
      const k = ch.kanji.find(x => x.kanji === lk.kanji);
      if (!k) { ch.kanji.push(JSON.parse(JSON.stringify(lk))); continue; }
      for (const w of lk.words) if (!k.words.some(x => x.written === w.written)) k.words.push({ ...w });
    }
  }
  for (const [id, c] of Object.entries(local.cards)) {
    if (!merged.cards[id] || further(c, merged.cards[id])) merged.cards[id] = { ...c };
  }
  merged.chapters.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0) || a.id.localeCompare(b.id));
  return importJSON(JSON.stringify(merged), now);
}

// Schedule data saved on this device before signing in: upload events the
// account doesn't have yet, and settings only if the account has none.
export function scheduleUploads(localEvents, cloudEvents, localSettings, cloudHasSettings) {
  const have = new Set((cloudEvents || []).map(e => e.id));
  const events = (Array.isArray(localEvents) ? localEvents : [])
    .map(cleanEvent).filter(e => e && !have.has(e.id));
  const settings = !cloudHasSettings && localSettings && typeof localSettings === 'object' ? localSettings : null;
  return { events, settings };
}
