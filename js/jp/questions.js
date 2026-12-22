// Test-style questions for built-in kanji/words and grammar drills. Pure.
// Word item: {id, w, r, m, level}. Kanji item: {id, k, on[], kun[], meanings[], level}.
const KANJI_RE = /[\u3400-\u9fff々]/;

export const toHira = (s) => String(s).replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const cleanKun = (r) => r.replace(/[.\-^!]/g, '');
const kanjiReadings = (it) => [...(it.on || []), ...(it.kun || []).map(cleanKun)].map(toHira);
export const kanjiReading = (it) => toHira(it.on?.[0] || cleanKun(it.kun?.[0] || '')) || '?';
export const meaningOf = (it) => (it.k ? (it.meanings || []).slice(0, 2).join('; ') : it.m);
export const writtenOf = (it) => it.k || it.w;

// A meaning as a set of plain glosses: "to open (a door); Open" → {open}.
export function glosses(m) {
  return new Set(String(m || '').toLowerCase().replace(/\([^)]*\)|\[[^\]]*\]/g, '').split(/[;,/]/)
    .map(g => g.trim().replace(/^(to|a|an|the) /, '').trim()).filter(Boolean));
}
const overlaps = (a, b) => { for (const g of a) if (b.has(g)) return true; return false; };
const glossOf = (it) => glosses(it.k ? (it.meanings || []).join('; ') : it.m);

export function kindsFor(item) {
  if (item.k) return ['reading', 'meaning'];
  return KANJI_RE.test(item.w) ? ['reading', 'spelling', 'meaning', 'word'] : ['meaning', 'word'];
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Similar candidates first (shares a character, then same length, then same level).
function ranked(item, cands, rng) {
  const text = writtenOf(item), chars = new Set(text);
  const score = (c) => {
    const t = writtenOf(c);
    return ([...t].some(x => chars.has(x) && KANJI_RE.test(x)) ? 4 : 0)
      + (t.length === text.length ? 2 : 0) + (c.level === item.level ? 1 : 0) + rng();
  };
  return cands.map(c => [score(c), c]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

function pick(answer, values, n = 3) {
  const out = [];
  for (const v of values) {
    if (out.length === n) break;
    if (v && v !== answer && !out.includes(v)) out.push(v);
  }
  return out;
}

export function vocabQuestion(item, pool, kind, rng = Math.random) {
  const isK = !!item.k;
  const same = pool.filter(p => p.id !== item.id && !!p.k === isK && writtenOf(p) !== writtenOf(item));
  const mine = glossOf(item);
  const otherMeaning = (p) => !overlaps(glossOf(p), mine); // never a second right answer
  let prompt, answer, values;
  if (kind === 'reading') {
    prompt = writtenOf(item);
    if (isK) {
      answer = kanjiReading(item);
      const mine = new Set(kanjiReadings(item));
      values = ranked(item, same, rng).map(kanjiReading).filter(r => !mine.has(r));
    } else {
      answer = item.r;
      values = ranked(item, same, rng).map(p => p.r).filter(r => r !== item.r);
    }
  } else if (kind === 'spelling') {
    prompt = item.r; answer = item.w;
    values = ranked(item, same.filter(p => p.r !== item.r && KANJI_RE.test(p.w)), rng).map(p => p.w);
  } else if (kind === 'meaning') {
    prompt = writtenOf(item); answer = meaningOf(item);
    values = shuffle(same.filter(otherMeaning), rng).map(meaningOf).filter(m => m !== answer);
  } else { // 'word': meaning → written
    prompt = item.m; answer = item.w;
    values = ranked(item, same.filter(p => otherMeaning(p) && p.r !== item.r), rng).map(p => p.w);
  }
  const d = pick(answer, values);
  return { kind, prompt, answer, choices: shuffle([answer, ...d], rng), item };
}

// Grammar drill as stored → ready to show. Answers are values, not indexes.
export function grammarDrill(drill, rng = Math.random) {
  if (drill.type === 'choice') {
    return { type: 'choice', prompt: drill.q, answer: drill.choices[drill.answer], choices: shuffle(drill.choices, rng) };
  }
  let tiles = shuffle(drill.pieces, rng);
  for (let i = 0; i < 5 && tiles.join('') === drill.pieces.join(''); i++) tiles = shuffle(drill.pieces, rng);
  if (drill.type === 'order') {
    return { type: 'order', before: drill.before || '', after: drill.after || '', tiles, answer: [...drill.pieces], alts: drill.alts || [], star: drill.star };
  }
  return { type: 'build', en: drill.en, tiles, answer: [...drill.pieces], alts: drill.alts || [] };
}

// Order/build: the main order or any listed natural alternative is right.
export const drillCorrect = (d, got) => [d.answer, ...(d.alts || [])].some(a => a.join('\u0000') === got.join('\u0000'));
