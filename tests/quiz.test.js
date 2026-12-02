import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeQuestion, cleanReading, pickKind, seededRng } from '../js/quiz.js';

const W = (written, reading, meaning) => ({ written, reading, meaning });
const yori = { kanji: '依', on: ['イ', 'エ'], kun: ['よ.る'], meanings: ['reliant', 'depend on'],
  words: [W('依頼', 'いらい', 'request'), W('依存', 'いぞん', 'dependence'), W('依然', 'いぜん', 'still')] };
const tano = { kanji: '頼', on: ['ライ'], kun: ['たの.む', 'たよ.る'], meanings: ['trust'],
  words: [W('信頼', 'しんらい', 'trust'), W('頼む', 'たのむ', 'to request')] };
const rare = { kanji: '㐂', on: ['キ'], kun: [], meanings: ['joy'], words: [] };
const item = (k, w) => ({ chapterId: 'c', kanji: k, word: w });

const pool = [
  ...yori.words.map(w => item(yori, w)),
  ...tano.words.map(w => item(tano, w)),
  item(rare, null),
];

test('cleanReading strips okurigana dots and affix dashes', () => {
  assert.equal(cleanReading('よ.る'), 'よる');
  assert.equal(cleanReading('-そこ.なう'), 'そこなう');
});

test('reading question: word → reading, 4 unique choices incl. answer', () => {
  const q = makeQuestion(pool[0], pool, 'reading', seededRng(1));
  assert.equal(q.prompt, '依頼');
  assert.equal(q.answer, 'いらい');
  assert.equal(q.choices.length, 4);
  assert.equal(new Set(q.choices).size, 4);
  assert.ok(q.choices.includes('いらい'));
});

test('word question: reading → written', () => {
  const q = makeQuestion(pool[1], pool, 'word', seededRng(1));
  assert.equal(q.prompt, 'いぞん');
  assert.equal(q.answer, '依存');
  assert.ok(q.choices.includes('依存'));
  assert.equal(new Set(q.choices).size, 4);
});

test('meaning question: meaning → written', () => {
  const q = makeQuestion(pool[3], pool, 'meaning', seededRng(1));
  assert.equal(q.prompt, 'trust');
  assert.equal(q.answer, '信頼');
});

test('flip question has no choices', () => {
  const q = makeQuestion(pool[0], pool, 'flip', seededRng(1));
  assert.equal(q.prompt, '依頼');
  assert.equal(q.choices, undefined);
});

test('kanji-only card: reading question uses on/kun readings', () => {
  const q = makeQuestion(item(rare, null), pool, 'reading', seededRng(1));
  assert.equal(q.prompt, '㐂');
  assert.equal(q.answer, 'キ');
  assert.ok(q.choices.includes('キ'));
  assert.equal(new Set(q.choices).size, q.choices.length);
});

test('kanji-only card: meaning question asks for the kanji', () => {
  const q = makeQuestion(item(rare, null), pool, 'meaning', seededRng(1));
  assert.equal(q.prompt, 'joy');
  assert.equal(q.answer, '㐂');
});

test('tiny pool falls back to same-kanji readings; never duplicate options', () => {
  const tiny = [item(yori, yori.words[0])];
  const q = makeQuestion(tiny[0], tiny, 'reading', seededRng(2));
  assert.ok(q.choices.includes('いらい'));
  assert.equal(new Set(q.choices).size, q.choices.length);
  assert.ok(q.choices.length >= 2);
});

test('no possible distractors turns the question into a flip card', () => {
  const lone = { kanji: '㐂', on: ['キ'], kun: [], meanings: ['joy'], words: [] };
  const q = makeQuestion(item(lone, null), [item(lone, null)], 'reading', seededRng(1));
  assert.equal(q.kind, 'flip');
  assert.equal(q.choices, undefined);
});

test('seeded rng is deterministic', () => {
  const a = makeQuestion(pool[0], pool, 'reading', seededRng(7)).choices;
  const b = makeQuestion(pool[0], pool, 'reading', seededRng(7)).choices;
  assert.deepEqual(a, b);
});

test('pickKind: new/missed cards get recognition, later steps include flip', () => {
  const kinds = new Set();
  const rng = seededRng(3);
  for (let i = 0; i < 50; i++) kinds.add(pickKind({ step: 0, misses: 0 }, rng));
  assert.ok(!kinds.has('flip'));
  const later = new Set();
  for (let i = 0; i < 200; i++) later.add(pickKind({ step: 3, misses: 0 }, rng));
  assert.deepEqual([...later].sort(), ['flip', 'meaning', 'reading', 'word']);
});
