// Kanji input parsing and dictionary lookup (kanjiapi.dev, built on KANJIDIC/JMdict).
const API = 'https://kanjiapi.dev/v1';
const KANJI_RE = /[一-鿿㐀-䶿]/g;

export function parseKanji(text) {
  return [...new Set((text || '').match(KANJI_RE) || [])];
}

// JMdict priority tags: *1 = top tier, *2 = second tier, nfNN = frequency
// band (01 most frequent .. 48). Returns 0 for words with no tags.
function priorityScore(priorities = []) {
  let score = 0;
  for (const p of priorities) {
    const nf = /^nf(\d+)$/.exec(p);
    if (nf) score += (49 - Number(nf[1])) / 49;
    else score += p.endsWith('1') ? 2 : 0.5;
  }
  return score;
}

// A "common" word is a variant JMdict marks with any priority tag.
export function pickCommonWords(apiWords, kanji, max = 5) {
  const best = new Map(); // written -> {word, score}
  for (const entry of apiWords || []) {
    const glosses = entry.meanings?.[0]?.glosses || [];
    for (const variant of entry.variants || []) {
      const score = priorityScore(variant.priorities);
      if (!score || !variant.written?.includes(kanji)) continue;
      const prev = best.get(variant.written);
      if (prev && prev.score >= score) continue;
      best.set(variant.written, {
        score,
        word: { written: variant.written, reading: variant.pronounced, meaning: glosses.slice(0, 2).join('; ') },
      });
    }
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.word.written.length - b.word.written.length)
    .slice(0, max)
    .map(x => x.word);
}

async function getJSON(url, fetchFn, signal) {
  const res = await fetchFn(url, { signal });
  if (!res.ok) throw new Error(`Lookup failed (${res.status})`);
  return res.json();
}

// Gives up after timeoutMs so a weak phone signal ends in "failed / Retry"
// instead of "Looking up…" forever.
export async function fetchKanji(k, fetchFn = (...a) => fetch(...a), timeoutMs = 15000) {
  const enc = encodeURIComponent(k);
  const ctrl = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { ctrl.abort(); reject(new Error('Lookup timed out')); }, timeoutMs);
  });
  let info, words;
  try {
    [info, words] = await Promise.race([
      Promise.all([getJSON(`${API}/kanji/${enc}`, fetchFn, ctrl.signal), getJSON(`${API}/words/${enc}`, fetchFn, ctrl.signal)]),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
  return {
    kanji: k,
    on: info.on_readings || [],
    kun: info.kun_readings || [],
    meanings: info.meanings || [],
    words: pickCommonWords(words, k),
  };
}
