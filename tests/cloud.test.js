import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapterDocs, stateFromChapterDocs, diffDocs, mergeKanji } from '../js/cloud.js';
import { addChapter, emptyState, recordAnswer } from '../js/store.js';

const W = (written, reading) => ({ written, reading, meaning: 'm' });
const yori = { kanji: '依', on: ['イ'], kun: [], meanings: ['rely'], words: [W('依頼', 'いらい'), W('依存', 'いぞん')] };
const son = { kanji: '損', on: ['ソン'], kun: [], meanings: ['loss'], words: [W('損失', 'そんしつ')] };

const two = () => addChapter(addChapter(emptyState(), 'A', [yori], 1000), 'B', [son], 2000);

test('state → docs → state round trip; cards split per chapter', () => {
  const s = two();
  const docs = chapterDocs(s);
  const [a, b] = s.chapters.map(c => c.id);
  assert.deepEqual(Object.keys(docs[a].cards).sort(), [`${a}|依存`, `${a}|依頼`]);
  assert.deepEqual(Object.keys(docs[b].cards), [`${b}|損失`]);
  assert.equal(docs[a].name, 'A');
  assert.deepEqual(stateFromChapterDocs(docs), s);
});

test('stateFromChapterDocs orders chapters by createdAt and survives junk', () => {
  const s = two();
  const docs = chapterDocs(s);
  const reversed = Object.fromEntries(Object.entries(docs).reverse());
  assert.deepEqual(stateFromChapterDocs(reversed).chapters.map(c => c.name), ['A', 'B']);
  assert.doesNotThrow(() => stateFromChapterDocs({ x: { kanji: 'nope' }, y: null }));
});

test('diffDocs reports only changed and deleted chapters', () => {
  const s = two();
  const [a, b] = s.chapters.map(c => c.id);
  const before = chapterDocs(s);
  const after = chapterDocs(recordAnswer(s, `${a}|依頼`, true, 5000));
  delete after[b];
  const d = diffDocs(before, after);
  assert.deepEqual(Object.keys(d.upserts), [a]);
  assert.deepEqual(d.deletes, [b]);
  assert.deepEqual(diffDocs(before, before), { upserts: {}, deletes: [] });
});

test('mergeKanji unions chapters, kanji and words; keeps the further-along card', () => {
  const cloud = addChapter(emptyState(), 'A', [yori], 1000);
  const id = cloud.chapters[0].id;
  let local = JSON.parse(JSON.stringify(cloud));
  local.chapters[0].kanji.push({ ...son, words: [W('損失', 'そんしつ')] });
  local.chapters[0].kanji[0].words.push(W('依然', 'いぜん'));
  local.cards[`${id}|依頼`] = { step: 3, due: 10, misses: 0 };
  const cloud2 = { ...cloud, cards: { ...cloud.cards, [`${id}|依存`]: { step: 2, due: 50, misses: 1 } } };
  local.cards[`${id}|依存`] = { step: 2, due: 40, misses: 0 };
  local = addChapter(local, 'Phone only', [son], 3000);
  const m = mergeKanji(local, cloud2);
  assert.equal(m.chapters.length, 2);
  assert.deepEqual(m.chapters[0].kanji.map(k => k.kanji), ['依', '損']);
  assert.deepEqual(m.chapters[0].kanji[0].words.map(w => w.written), ['依頼', '依存', '依然']);
  assert.equal(m.cards[`${id}|依頼`].step, 3);
  assert.equal(m.cards[`${id}|依存`].due, 50); // tie on step → later due
  assert.ok(m.cards[`${id}|依然`]);
});

test('mergeKanji with empty local is the cloud state', () => {
  const cloud = two();
  assert.deepEqual(mergeKanji(emptyState(), cloud), cloud);
});

import { withDefaults } from '../js/data.js';
import { DEFAULT_SETTINGS } from '../js/pay.js';

test('withDefaults fills missing settings and keeps saved ones', () => {
  assert.deepEqual(withDefaults(null), DEFAULT_SETTINGS);
  const s = withDefaults({ job: { transport: 500, rates: [] }, limits: { main: 1170000 } });
  assert.equal(s.job.transport, 500);
  assert.equal(s.job.meal, 300);
  assert.deepEqual(s.job.rates, DEFAULT_SETTINGS.job.rates);
  assert.deepEqual(s.limits, { main: 1170000, secondary: 1100000 });
  assert.equal(s.weeklyCapHours, 28);
});

import { scheduleUploads } from '../js/cloud.js';

test('review fix: schedule data made before sign-in is uploaded, never overwriting the account', () => {
  const local = [{ id: 'a', type: 'other', title: 'A', date: '2026-12-14', start: '10:00', end: '11:00' },
    { id: 'b', type: 'other', title: 'B', date: '2026-12-14', start: '10:00', end: '11:00' }, { id: 'bad' }];
  const cloud = [{ id: 'b', type: 'other', title: 'B (cloud)', date: '2026-12-14', start: '10:00', end: '11:00' }];
  const r = scheduleUploads(local, cloud, { job: { transport: 500 } }, false);
  assert.deepEqual(r.events.map(e => e.id), ['a']);
  assert.deepEqual(r.settings, { job: { transport: 500 } });
  assert.equal(scheduleUploads(local, cloud, { job: {} }, true).settings, null);
  assert.deepEqual(scheduleUploads([], [], null, false), { events: [], settings: null });
});

test('diffDocs ignores key order (Firestore returns map keys sorted)', () => {
  const prev = { b: { cards: { 'w:山|やま': { due: 5, misses: 0, step: 2 } } } };
  const next = { b: { cards: { 'w:山|やま': { step: 2, due: 5, misses: 0 } } } };
  assert.deepEqual(diffDocs(prev, next), { upserts: {}, deletes: [] });
});
