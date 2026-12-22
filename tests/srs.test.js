import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEPS_MS, newCardState, review, isDue, knownCardState } from '../js/srs.js';

const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;

test('steps match spec', () => {
  assert.deepEqual(STEPS_MS, [10 * MIN, HOUR, DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 60 * DAY, 120 * DAY]);
});

test('new card is due immediately', () => {
  assert.deepEqual(newCardState(5), { step: 0, due: 5, misses: 0 });
  assert.equal(isDue(newCardState(5), 5), true);
});

test('correct answer on a new card schedules 10 minutes', () => {
  const s = review(newCardState(0), true, 0);
  assert.equal(s.due, 10 * MIN);
  assert.equal(s.step, 1);
});

test('correct at step 4 schedules 7 days', () => {
  const s = review({ step: 4, due: 0, misses: 0 }, true, 1000);
  assert.equal(s.due, 1000 + 7 * DAY);
  assert.equal(s.step, 5);
});

test('miss resets to step 0, 10 minutes, counts miss', () => {
  const s = review({ step: 4, due: 0, misses: 2 }, false, 1000);
  assert.deepEqual(s, { step: 0, due: 1000 + 10 * MIN, misses: 3 });
});

test('step caps at last interval', () => {
  const last = STEPS_MS.length - 1;
  const s = review({ step: last + 1, due: 0, misses: 0 }, true, 0);
  assert.equal(s.due, 120 * DAY);
  assert.equal(s.step, last + 1);
});

test('isDue compares due to now', () => {
  assert.equal(isDue({ step: 1, due: 100, misses: 0 }, 99), false);
  assert.equal(isDue({ step: 1, due: 100, misses: 0 }, 100), true);
});

test('a known card (check-first correct) skips ahead: next review in 7 days', () => {
  assert.deepEqual(knownCardState(1000), { step: 5, due: 1000 + 7 * DAY, misses: 0 });
});

test('correct at step 8 schedules 120 days', () => {
  const s = review({ step: 8, due: 0, misses: 0 }, true, 0);
  assert.equal(s.due, 120 * DAY);
  assert.equal(s.step, 9);
});
