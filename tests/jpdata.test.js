import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (f) => JSON.parse(readFileSync(new URL(`../data/jp/${f}`, import.meta.url), 'utf8'));

test('kanji list has the JLPT counts per level', () => {
  const kanji = load('kanji.json');
  const count = (l) => kanji.filter(k => k.level === l).length;
  assert.deepEqual([count(5), count(4), count(3), count(2)], [79, 166, 367, 367]);
  for (const k of kanji) assert.ok(k.on.length + k.kun.length > 0, k.k);
  assert.deepEqual([...new Set(kanji.map(k => k.level))], [5, 4, 3, 2]); // study order N5→N2
});

test('word lists are clean kana readings, no duplicates, no repeats across levels', () => {
  const seen = new Set();
  for (const l of [5, 4, 3, 2]) {
    const words = load(`words-n${l}.json`);
    assert.ok(words.length > 600, `n${l} ${words.length}`);
    const mine = new Set();
    for (const x of words) {
      assert.equal(x.level, l);
      assert.ok(x.w && x.r && x.m, JSON.stringify(x));
      assert.doesNotMatch(x.w + x.r, /[〜～(（]/, JSON.stringify(x));
      assert.match(x.r, /^[\u3040-\u30ffー・\s]+$/, JSON.stringify(x));
      const key = `${x.w}|${x.r}`;
      assert.ok(!mine.has(key), `dup ${key}`);
      assert.ok(!seen.has(key), `repeat ${key}`);
      mine.add(key);
    }
    mine.forEach(k => seen.add(k));
  }
});
