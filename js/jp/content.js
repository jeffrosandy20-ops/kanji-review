// Built-in study content → lookup maps, and card id ↔ item. Pure.
export function buildContent(kanji, words, grammar) {
  const c = {
    kanji, words, grammar,
    kmap: new Map(kanji.map(k => [`k:${k.k}`, { ...k, id: `k:${k.k}` }])),
    wmap: new Map(words.map(x => [`w:${x.w}|${x.r}`, { ...x, id: `w:${x.w}|${x.r}` }])),
    gmap: new Map(grammar.map(g => [`g:${g.id}`, { ...g, gid: `g:${g.id}` }])),
    byWritten: words.reduce((m, x) => (m.has(x.w) || m.set(x.w, x), m), new Map()),
  };
  c.pool = [...c.kmap.values(), ...c.wmap.values()];
  return c;
}

export function itemFor(c, id, readWords = []) {
  if (id.startsWith('k:')) return c.kmap.get(id);
  if (id.startsWith('w:')) return c.wmap.get(id);
  if (id.startsWith('g:')) return c.gmap.get(id);
  if (id.startsWith('r:')) {
    const [w, r] = id.slice(2).split('|');
    const rw = readWords.find(x => x.w === w && x.r === r);
    return rw ? { id, w: rw.w, r: rw.r, m: rw.m || '(no meaning saved)', level: 0 } : null;
  }
  return null;
}

// The card id an item is recorded under.
export const cardId = (item) => item.gid || item.id;
