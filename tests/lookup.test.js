import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseKanji, pickCommonWords, fetchKanji } from '../js/lookup.js';

const entry = (glosses, variants) => ({ meanings: [{ glosses }], variants });
const v = (written, pronounced, priorities) => ({ written, pronounced, priorities });

test('parseKanji keeps unique kanji in order, drops kana/latin/punctuation', () => {
  assert.deepEqual(parseKanji('依 頼、依abcい'), ['依', '頼']);
  assert.deepEqual(parseKanji(''), []);
  assert.deepEqual(parseKanji('㐂'), ['㐂']); // Ext-A range
});

const fixture = [
  entry(['(lawyer\'s) client'], [v('弁護依頼人', 'べんごいらいにん', [])]),
  entry(['request', 'commission', 'dispatch'], [v('依頼', 'いらい', ['ichi1', 'news1', 'nf05'])]),
  entry(['dependence', 'reliance'], [v('依存', 'いぞん', ['ichi1', 'news1'])]),
  entry(['request (dup)'], [v('依頼', 'いらい', ['spec1'])]),
  entry(['according to'], [v('に依ると', 'によると', ['spec1'])]),
  entry(['unrelated'], [v('因る', 'よる', ['ichi1'])]),
  entry(['as before'], [v('依然', 'いぜん', ['ichi1', 'news1', 'nf10'])]),
];

test('pickCommonWords filters, dedupes, sorts, formats', () => {
  const words = pickCommonWords(fixture, '依');
  assert.deepEqual(words.map(w => w.written), ['依頼', '依然', '依存', 'に依ると']);
  assert.deepEqual(words[0], { written: '依頼', reading: 'いらい', meaning: 'request; commission' });
});

test('pickCommonWords ranks top-tier tags (ichi1/news1/spec1) above many lesser tags', () => {
  const data = [
    entry(['devotion'], [v('帰依', 'きえ', ['news2', 'nf45', 'spec2', 'ichi2'])]),
    entry(['dependence'], [v('依存', 'いぞん', ['news1', 'nf06'])]),
  ];
  assert.deepEqual(pickCommonWords(data, '依').map(w => w.written), ['依存', '帰依']);
});

test('pickCommonWords caps at max and handles empty input', () => {
  assert.equal(pickCommonWords(fixture, '依', 2).length, 2);
  assert.deepEqual(pickCommonWords([], '依'), []);
  assert.deepEqual(pickCommonWords(undefined, '依'), []);
});

test('fetchKanji combines kanji and word endpoints', async () => {
  const calls = [];
  const fetchFn = async (url) => {
    calls.push(url);
    const body = url.includes('/kanji/')
      ? { kanji: '依', on_readings: ['イ'], kun_readings: ['よ.る'], meanings: ['reliant'] }
      : fixture;
    return { ok: true, json: async () => body };
  };
  const r = await fetchKanji('依', fetchFn);
  assert.deepEqual(calls, [
    'https://kanjiapi.dev/v1/kanji/%E4%BE%9D',
    'https://kanjiapi.dev/v1/words/%E4%BE%9D',
  ]);
  assert.equal(r.kanji, '依');
  assert.deepEqual(r.on, ['イ']);
  assert.deepEqual(r.kun, ['よ.る']);
  assert.deepEqual(r.meanings, ['reliant']);
  assert.equal(r.words[0].written, '依頼');
});

test('fetchKanji rejects on non-OK response', async () => {
  const fetchFn = async () => ({ ok: false, status: 404, json: async () => ({}) });
  await assert.rejects(fetchKanji('依', fetchFn));
});

test('review fix: fetchKanji times out instead of hanging', { timeout: 2000 }, async () => {
  const fetchFn = (url, opts) => new Promise((_, reject) => {
    opts?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
  });
  await assert.rejects(fetchKanji('依', fetchFn, 50));
});
