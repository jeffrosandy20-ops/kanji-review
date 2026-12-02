import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY, emptyState, loadState, saveState, addChapter, addKanjiToChapter, removeChapter,
  removeWord, addWord, recordAnswer, dueCards, allItems, exportJSON, importJSON,
} from '../js/store.js';

const fakeStorage = (init = {}) => {
  const data = { ...init };
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
};
const W = (written, reading, meaning = 'm') => ({ written, reading, meaning });
const yori = { kanji: '依', on: ['イ'], kun: ['よ.る'], meanings: ['reliant'], words: [W('依頼', 'いらい'), W('依存', 'いぞん')] };
const rare = { kanji: '㐂', on: ['キ'], kun: [], meanings: ['joy'], words: [] };

test('storage key matches spec', () => assert.equal(STORAGE_KEY, 'kanjiReview.v1'));

test('missing or corrupt storage gives empty state', () => {
  assert.deepEqual(loadState(fakeStorage()), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: '{not json' })), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: '{"chapters":5}' })), emptyState());
});

test('save then load round-trips', () => {
  const st = fakeStorage();
  const s = addChapter(emptyState(), 'W1D1', [yori], 1000);
  saveState(st, s);
  assert.deepEqual(loadState(st), s);
});

test('addChapter creates a card per word, and a kanji card when no words', () => {
  const s = addChapter(emptyState(), 'W1D1', [yori, rare], 1000);
  const id = s.chapters[0].id;
  assert.equal(s.chapters[0].name, 'W1D1');
  assert.deepEqual(Object.keys(s.cards).sort(), [`${id}|kanji:㐂`, `${id}|依存`, `${id}|依頼`].sort());
  assert.deepEqual(s.cards[`${id}|依頼`], { step: 0, due: 1000, misses: 0 });
});

test('addChapter does not mutate input state', () => {
  const s0 = emptyState();
  addChapter(s0, 'x', [yori], 1);
  assert.deepEqual(s0, emptyState());
});

test('two chapters added at the same ms get different ids', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  s = addChapter(s, 'b', [yori], 1);
  assert.notEqual(s.chapters[0].id, s.chapters[1].id);
  assert.equal(Object.keys(s.cards).length, 4);
});

test('addKanjiToChapter appends (retry after failed lookup) and skips duplicates', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  const id = s.chapters[0].id;
  s = addKanjiToChapter(s, id, [rare, yori], 2);
  assert.deepEqual(s.chapters[0].kanji.map(k => k.kanji), ['依', '㐂']);
  assert.ok(s.cards[`${id}|kanji:㐂`]);
});

test('removeWord drops card; last word removed turns into kanji card', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  const id = s.chapters[0].id;
  s = removeWord(s, id, '依', '依頼');
  assert.equal(s.cards[`${id}|依頼`], undefined);
  s = removeWord(s, id, '依', '依存');
  assert.deepEqual(Object.keys(s.cards), [`${id}|kanji:依`]);
});

test('addWord adds a card and replaces the kanji card', () => {
  let s = addChapter(emptyState(), 'a', [rare], 1);
  const id = s.chapters[0].id;
  s = addWord(s, id, '㐂', W('㐂び', 'よろこび'), 5);
  assert.deepEqual(Object.keys(s.cards), [`${id}|㐂び`]);
  assert.equal(s.cards[`${id}|㐂び`].due, 5);
});

test('addWord keeps progress of existing cards and ignores duplicate written form', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  const id = s.chapters[0].id;
  s = recordAnswer(s, `${id}|依頼`, true, 10);
  const before = s.cards[`${id}|依頼`];
  s = addWord(s, id, '依', W('依頼', 'いらい'), 20);
  assert.deepEqual(s.cards[`${id}|依頼`], before);
  assert.equal(s.chapters[0].kanji[0].words.length, 2);
});

test('removeChapter removes its cards', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  s = addChapter(s, 'b', [rare], 2);
  s = removeChapter(s, s.chapters[0].id);
  assert.equal(s.chapters.length, 1);
  assert.equal(Object.keys(s.cards).length, 1);
});

test('dueCards filters by due time and chapter, sorted by due', () => {
  let s = addChapter(emptyState(), 'a', [yori], 1);
  s = addChapter(s, 'b', [rare], 1);
  const [a, b] = s.chapters.map(c => c.id);
  s = recordAnswer(s, `${a}|依頼`, true, 100); // due at 100 + 10min
  const due = dueCards(s, 200);
  assert.deepEqual(due.map(d => d.cardId).sort(), [`${a}|依存`, `${b}|kanji:㐂`].sort());
  assert.deepEqual(dueCards(s, 200, b).map(d => d.cardId), [`${b}|kanji:㐂`]);
  const item = due.find(d => d.cardId === `${a}|依存`).item;
  assert.equal(item.word.written, '依存');
  assert.equal(item.kanji.kanji, '依');
  assert.equal(item.chapterId, a);
  assert.equal(dueCards(s, 200 + 10 * 60e3).length, 3);
});

test('allItems lists every card item', () => {
  const s = addChapter(emptyState(), 'a', [yori, rare], 1);
  assert.equal(allItems(s).length, 3);
});

test('export/import round-trips; bad import throws', () => {
  const s = addChapter(emptyState(), 'a', [yori], 1);
  assert.deepEqual(importJSON(exportJSON(s)), s);
  assert.throws(() => importJSON('{"hello":1}'));
  assert.throws(() => importJSON('nope'));
});

test('review fix: word shared by two kanji in a chapter is one card, listed once', () => {
  const tano = { kanji: '頼', on: ['ライ'], kun: [], meanings: ['trust'], words: [W('依頼', 'いらい'), W('信頼', 'しんらい')] };
  const s = addChapter(emptyState(), 'a', [yori, tano], 1);
  const ids = allItems(s).map(x => x.cardId);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(dueCards(s, 1).length, 3);
});

test('review fix: malformed entries in storage or backups never crash', () => {
  const bad = JSON.stringify({ chapters: [{ id: 'x', name: 'n', kanji: [{ kanji: 'a' }, null, { kanji: '依', words: [{ written: 5 }, W('依頼', 'いらい')] }] }, { id: 7 }], cards: { 'x|依頼': { due: 'soon' } } });
  const s = loadState(fakeStorage({ [STORAGE_KEY]: bad }));
  assert.doesNotThrow(() => dueCards(s, 1));
  assert.deepEqual(allItems(s).map(x => x.cardId), ['x|kanji:a', 'x|依頼']);
  assert.equal(typeof s.cards['x|依頼'].due, 'number');
  const imported = importJSON(bad);
  assert.doesNotThrow(() => dueCards(imported, 1));
});
