// Builds quiz questions from deck items: {chapterId, kanji: entry, word|null}.

export const cleanReading = (r) => r.replace(/[.\-]/g, '');

export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Cards still being learned get multiple choice; settled ones also get flip
// cards, which ask you to recall the answer without hints.
export function pickKind(cardState, rng = Math.random) {
  const kinds = cardState.step < 2 ? ['reading', 'word', 'meaning'] : ['reading', 'word', 'meaning', 'flip'];
  return kinds[Math.floor(rng() * kinds.length)];
}

const kanjiReading = (k) => k.on[0] || cleanReading(k.kun[0] || '') || '?';
const meaningText = (item) => item.word ? item.word.meaning : item.kanji.meanings.slice(0, 2).join('; ');

// Up to 3 distractors: other deck items first, then fallbacks; never the answer,
// never duplicates, never something that would also be a correct answer.
function distractors(answer, primary, fallback, rng) {
  const out = [];
  for (const c of [...shuffle(primary, rng), ...shuffle(fallback, rng)]) {
    if (out.length === 3) break;
    if (c && c !== answer && !out.includes(c)) out.push(c);
  }
  return out;
}

export function makeQuestion(item, pool, kind, rng = Math.random) {
  const { word, kanji } = item;
  const others = pool.filter(p => p !== item && !(p.word && word && p.word.written === word.written));
  let prompt, answer, primary = [], fallback = [];

  if (word) {
    const sameKanjiWords = kanji.words.filter(w => w.written !== word.written);
    const otherWords = others.filter(p => p.word).map(p => p.word);
    if (kind === 'reading') {
      prompt = word.written; answer = word.reading;
      primary = otherWords.map(w => w.reading);
      fallback = [...sameKanjiWords.map(w => w.reading), ...kanji.on, ...kanji.kun.map(cleanReading)];
    } else if (kind === 'word' || kind === 'meaning') {
      prompt = kind === 'word' ? word.reading : word.meaning; answer = word.written;
      const ok = (w) => kind === 'word' ? w.reading !== word.reading : w.meaning !== word.meaning;
      primary = otherWords.filter(ok).map(w => w.written);
      fallback = sameKanjiWords.filter(ok).map(w => w.written);
    } else {
      prompt = word.written; answer = word.reading;
    }
  } else {
    const otherKanji = [...new Map(others.map(p => [p.kanji.kanji, p.kanji])).values()]
      .filter(k => k.kanji !== kanji.kanji);
    if (kind === 'reading') {
      prompt = kanji.kanji; answer = kanjiReading(kanji);
      const mine = new Set([...kanji.on, ...kanji.kun.map(cleanReading)]);
      primary = otherKanji.map(kanjiReading).filter(r => !mine.has(r));
    } else if (kind === 'word' || kind === 'meaning') {
      prompt = kind === 'word' ? [...kanji.on, ...kanji.kun.map(cleanReading)].join('・') : meaningText(item);
      answer = kanji.kanji;
      primary = otherKanji.map(k => k.kanji);
    } else {
      prompt = kanji.kanji; answer = kanjiReading(kanji);
    }
  }

  if (kind !== 'flip') {
    const d = distractors(answer, primary, fallback, rng);
    if (d.length) return { kind, prompt, answer, choices: shuffle([answer, ...d], rng), item };
  }
  // Flip card: front shows the word/kanji, back shows reading and meaning.
  const front = word ? word.written : kanji.kanji;
  return { kind: 'flip', prompt: front, answer: word ? word.reading : kanjiReading(kanji), item };
}
