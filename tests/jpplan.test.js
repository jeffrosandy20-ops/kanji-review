import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyDaysBetween, dailyPlan, clash, freeGaps, studied, streak, weekView, studyEvents } from '../js/jp/plan.js';
import { validateEvent } from '../js/events.js';

// Made-up dates. 2030-01-07 is a Monday.
const shift = (date, start, end, id = 'x' + date + start) => ({ id, type: 'work', title: '', date, start, end });

test('study days: Mon–Thu count 1, Sat/Sun 0.5, Fri 0', () => {
  assert.equal(studyDaysBetween('2030-01-07', '2030-01-14'), 5);
  assert.equal(studyDaysBetween('2030-01-11', '2030-01-12'), 0); // Friday
});

test('dailyPlan with no cards', () => {
  const p = dailyPlan({ remainingVocab: 500, remainingGrammar: 50, dueNow: 0, today: '2030-01-07', target: '2030-07-07' });
  const days = studyDaysBetween('2030-01-07', '2030-05-26');
  assert.equal(p.endNew, '2030-05-26');
  assert.equal(p.vocabNew, Math.ceil(500 / days));
  assert.equal(p.grammarNew, Math.ceil(50 / days));
  assert.ok(Number.isInteger(p.vocabNew) && p.vocabNew > 0);
});

test('dailyPlan past target introduces nothing new', () => {
  const p = dailyPlan({ remainingVocab: 40, remainingGrammar: 4, dueNow: 0, today: '2030-08-01', target: '2030-07-07' });
  assert.equal(p.vocabNew, 0);
  assert.equal(p.grammarNew, 0);
});

test('dailyPlan within 42 days spreads over the days left to the test', () => {
  const p = dailyPlan({ remainingVocab: 100, remainingGrammar: 0, dueNow: 0, today: '2030-06-24', target: '2030-07-08' });
  assert.equal(p.vocabNew, Math.ceil(100 / studyDaysBetween('2030-06-24', '2030-07-08')));
});

test('dailyPlan slows new items when reviews pile up', () => {
  const base = dailyPlan({ remainingVocab: 1000, remainingGrammar: 100, dueNow: 0, today: '2030-01-07', target: '2030-07-07' });
  const half = dailyPlan({ remainingVocab: 1000, remainingGrammar: 100, dueNow: 375, today: '2030-01-07', target: '2030-07-07' });
  const none = dailyPlan({ remainingVocab: 1000, remainingGrammar: 100, dueNow: 500, today: '2030-01-07', target: '2030-07-07' });
  assert.equal(half.vocabNew, Math.floor(base.vocabNew / 2));
  assert.equal(none.vocabNew, 0);
  assert.equal(none.grammarNew, 0);
});

test('freeGaps excludes events', () => {
  const occ = [shift('2030-01-12', '11:30', '20:30'), shift('2030-01-13', '09:00', '22:00')];
  assert.deepEqual(freeGaps(occ, '2030-01-12'), [{ start: '08:00', end: '11:30' }, { start: '20:30', end: '22:00' }]);
  assert.deepEqual(freeGaps(occ, '2030-01-13'), []);
  assert.deepEqual(freeGaps([], '2030-01-12'), [{ start: '08:00', end: '22:00' }]);
});

test('clash finds overlap with 9:00–10:30 and ignores study blocks', () => {
  assert.ok(clash([shift('2030-01-07', '10:00', '12:00')], '2030-01-07'));
  assert.equal(clash([shift('2030-01-07', '10:30', '12:00')], '2030-01-07'), null);
  const study = { id: 'jp-study-mon', type: 'other', title: 'Japanese study', date: '2030-01-07', start: '09:00', end: '10:30', occurrenceOf: 'jp-study-mon' };
  assert.equal(clash([study], '2030-01-07'), null);
  assert.deepEqual(freeGaps([study], '2030-01-07'), [{ start: '08:00', end: '22:00' }]);
});

test('a day counts as studied after 30 min or clearing reviews', () => {
  assert.equal(studied(undefined), false);
  assert.equal(studied({ ms: 29 * 60e3 }), false);
  assert.equal(studied({ ms: 30 * 60e3 }), true);
  assert.equal(studied({ ms: 0, cleared: true }), true);
});

const done = { ms: 90 * 60e3 };
test('streak skips blocked weekday', () => {
  const log = { '2030-01-07': done, '2030-01-09': done };
  assert.equal(streak(log, '2030-01-09', new Set(['2030-01-08'])), 2);
  assert.equal(streak(log, '2030-01-09', new Set()), 1);
});

test('weekend and Friday never break the streak; today counts only once studied', () => {
  const log = { '2030-01-10': done, '2030-01-12': done, '2030-01-14': done }; // Thu, Sat, Mon
  assert.equal(streak(log, '2030-01-14', new Set()), 3);
  assert.equal(streak(log, '2030-01-15', new Set()), 3); // Tue not studied yet: still 3
  assert.equal(streak({}, '2030-01-15', new Set()), 0);
});

test('weekView: Mon–Thu dots and weekend stars', () => {
  const log = { '2030-01-07': done, '2030-01-09': done, '2030-01-12': done, '2030-01-13': done };
  assert.deepEqual(weekView(log, '2030-01-13'), { dots: [true, false, true, false], stars: 2 });
});

test('studyEvents: four weekly blocks that pass event validation', () => {
  const evs = studyEvents('2030-01-08', '2030-06-30');
  assert.deepEqual(evs.map(e => [e.id, e.date]), [
    ['jp-study-mon', '2030-01-14'], ['jp-study-tue', '2030-01-08'], ['jp-study-wed', '2030-01-09'], ['jp-study-thu', '2030-01-10']]);
  for (const e of evs) {
    assert.equal(validateEvent(e), null);
    assert.deepEqual([e.type, e.title, e.start, e.end, e.repeatUntil], ['other', 'Japanese study', '09:00', '10:30', '2030-06-30']);
  }
});

import { newQueue } from '../js/jp/plan.js';
test('new items: each kanji, then its words, then the rest of the level, then the next level', () => {
  const kanji = [{ k: '日', level: 5 }, { k: '山', level: 5 }, { k: '資', level: 4 }];
  const words = [
    { w: 'ねこ', r: 'ねこ', level: 5 }, { w: '山', r: 'やま', level: 5 }, { w: '日本', r: 'にほん', level: 5 },
    { w: '毎日', r: 'まいにち', level: 5 }, { w: '資料', r: 'しりょう', level: 4 },
  ];
  assert.deepEqual(newQueue(kanji, words, {}).map(x => x.id),
    ['k:日', 'w:日本|にほん', 'w:毎日|まいにち', 'k:山', 'w:山|やま', 'w:ねこ|ねこ', 'k:資', 'w:資料|しりょう']);
  assert.deepEqual(newQueue(kanji, words, { 'k:日': {}, 'w:山|やま': {} }).map(x => x.id),
    ['w:日本|にほん', 'w:毎日|まいにち', 'k:山', 'w:ねこ|ねこ', 'k:資', 'w:資料|しりょう']);
});
