import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyJp, cleanJp, answerNew, answerReview, logTime, markCleared, countNew, dueIds, readableCount, addReadWord, addSession, jpDocs, jpFromDocs } from '../js/jp/progress.js';

const MIN = 60e3, DAY = 864e5;

test('cleanJp drops malformed', () => {
  const s = cleanJp({ cards: { 'k:日': { step: 2, due: 5 }, bad: { due: 1 }, 'w:x|y': { due: 'no' } }, settings: {} });
  assert.deepEqual(Object.keys(s.cards), ['k:日']);
  assert.deepEqual(s.cards['k:日'], { step: 2, due: 5, misses: 0 });
  assert.equal(s.settings.target, '2027-07-04');
  assert.equal(s.settings.book.title, '魔女の宅急便');
});

test('cleanJp of nothing is the empty state', () => {
  assert.deepEqual(cleanJp(null), emptyJp());
  assert.deepEqual(cleanJp('junk'), emptyJp());
  assert.deepEqual(cleanJp({ log: { '2030-01-01': { ms: 'x' } }, sessions: [{}], readWords: [1] }), emptyJp());
});

test('answerNew: right skips ahead 7 days, wrong starts over', () => {
  let s = answerNew(emptyJp(), 'w:山|やま', true, 1000);
  assert.deepEqual(s.cards['w:山|やま'], { step: 5, due: 1000 + 7 * DAY, misses: 0 });
  s = answerNew(s, 'w:川|かわ', false, 1000);
  assert.deepEqual(s.cards['w:川|かわ'], { step: 0, due: 1000 + 10 * MIN, misses: 1 });
});

test('answerReview moves the card along; dueIds lists due cards', () => {
  let s = answerNew(emptyJp(), 'k:日', false, 0);
  assert.deepEqual(dueIds(s, 10 * MIN), ['k:日']);
  assert.deepEqual(dueIds(s, 0), []);
  s = answerReview(s, 'k:日', true, 10 * MIN);
  assert.equal(s.cards['k:日'].step, 1);
});

test('time and cleared are logged per day', () => {
  let s = logTime(emptyJp(), '2030-01-07', 60e3);
  s = logTime(s, '2030-01-07', 60e3);
  s = markCleared(s, '2030-01-07');
  assert.deepEqual(s.log['2030-01-07'], { ms: 120e3, cleared: true });
});

test('readable counts kanji/word/reading cards at 7+ days', () => {
  let s = answerNew(emptyJp(), 'k:日', true, 0);
  s = answerNew(s, 'w:川|かわ', false, 0);
  s = answerNew(s, 'g:n5-wa', true, 0);
  assert.equal(readableCount(s), 1);
});

test('addReadWord twice gives one word and one card', () => {
  let s = addReadWord(emptyJp(), { w: '箒', r: 'ほうき', m: 'broom', page: 12 }, 5);
  s = addReadWord(s, { w: '箒', r: 'ほうき', m: 'broom', page: 30 }, 6);
  assert.equal(s.readWords.length, 1);
  assert.deepEqual(Object.keys(s.cards), ['r:箒|ほうき']);
  assert.equal(s.cards['r:箒|ほうき'].due, 5);
});

test('addSession moves the bookmark forward, never back', () => {
  let s = addSession(emptyJp(), { date: '2030-01-07', from: 1, to: 20, min: 30 });
  s = addSession(s, { date: '2030-01-08', from: 5, to: 10, min: 10 });
  assert.equal(s.settings.book.page, 20);
  assert.equal(s.sessions.length, 2);
});

test('docs round-trip', () => {
  let s = answerNew(emptyJp(), 'k:日', true, 0);
  s = answerNew(s, 'w:山|やま', false, 0);
  s = answerNew(s, 'g:n5-wa', true, 0);
  s = addReadWord(s, { w: '箒', r: 'ほうき', m: 'broom', page: 12 }, 5);
  s = addSession(logTime(s, '2030-01-07', 5), { date: '2030-01-07', from: 1, to: 9, min: 20 });
  const docs = jpDocs(s);
  const wDocs = Array.from({ length: 16 }, (_, i) => `cards-w${i}`);
  assert.deepEqual(Object.keys(docs).sort(), ['cards-g', 'cards-k', 'cards-r', ...wDocs, 'meta'].sort());
  assert.equal(Object.values(docs).filter(d => d.cards && d.cards['w:山|やま']).length, 1);
  assert.deepEqual(jpFromDocs(docs), s);
});

test('new items introduced today are counted per kind and survive cleaning', () => {
  let s = countNew(emptyJp(), '2030-01-07', 'nv');
  s = countNew(s, '2030-01-07', 'nv');
  s = countNew(s, '2030-01-07', 'ng');
  assert.deepEqual(s.log['2030-01-07'], { nv: 2, ng: 1 });
  assert.deepEqual(cleanJp(s).log['2030-01-07'], { nv: 2, ng: 1 });
});
