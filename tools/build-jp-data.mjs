// Builds data/jp/kanji.json and data/jp/words-n{5,4,3,2}.json from open data.
// Usage: node tools/build-jp-data.mjs <kanji-jouyou.json> <dir with n5.csv … n2.csv>
//   kanji-jouyou.json: https://github.com/davidluzgouveia/kanji-data (MIT; KANJIDIC, EDRDG CC BY-SA 4.0)
//   nX.csv: https://github.com/jamsinclair/open-anki-jlpt-decks/tree/main/src (MIT; based on tanos.co.uk)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [kanjiFile, csvDir] = process.argv.slice(2);
if (!kanjiFile || !csvDir) { console.error('usage: node tools/build-jp-data.mjs <kanji-jouyou.json> <csvDir>'); process.exit(1); }
const out = new URL('../data/jp/', import.meta.url);
mkdirSync(out, { recursive: true });
const LEVELS = [5, 4, 3, 2];

// --- kanji ---
const src = JSON.parse(readFileSync(kanjiFile, 'utf8'));
const kanji = Object.entries(src)
  .filter(([, v]) => LEVELS.includes(v.jlpt_new))
  .map(([k, v]) => ({
    k, level: v.jlpt_new, freq: v.freq ?? Infinity,
    on: v.readings_on || [], kun: v.readings_kun || [],
    meanings: (v.meanings || []).filter(m => !/radical/i.test(m)).slice(0, 4),
  }))
  .sort((a, b) => b.level - a.level || a.freq - b.freq || a.k.localeCompare(b.k))
  .map(({ freq, ...rest }) => rest);
writeFileSync(new URL('kanji.json', out), JSON.stringify(kanji));

// --- words ---
function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const clean = (s) => s.split(/[;；]/)[0].replace(/[(（][^)）]*[)）]/g, '').replace(/[〜～]/g, '').replace(/\s+/g, '').trim();
const KANA = /^[\u3040-\u30ffー・]+$/;

const seen = new Set();
for (const l of LEVELS) {
  const rows = parseCSV(readFileSync(join(csvDir, `n${l}.csv`), 'utf8')).slice(1);
  const words = [];
  for (const [expression, reading, meaning] of rows) {
    if (!expression || /[〜～]/.test(expression)) continue; // affixes like 〜式 make poor cards
    const w = clean(expression), r = clean(reading || expression), m = (meaning || '').trim();
    if (!w || !r || !m || !KANA.test(r)) continue;
    const key = `${w}|${r}`;
    if (seen.has(key)) continue;
    seen.add(key);
    words.push({ w, r, m, level: l });
  }
  writeFileSync(new URL(`words-n${l}.json`, out), JSON.stringify(words));
  console.log(`n${l}: ${words.length} words`);
}
console.log(`kanji: ${kanji.length}`);
