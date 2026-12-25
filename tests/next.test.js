// The start screen's "Next" list. Made-up data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slipDue, nextSteps, backLink } from '../js/next.js';
import { withDefaults, withMoneyDefaults } from '../js/data.js';
import { emptyJp } from '../js/jp/progress.js';

const shift = { id: 's', type: 'work', title: '', date: '2029-11-10', start: '12:00', end: '17:00' };
const study = { id: 'jp-study-mon', type: 'other', title: 'Japanese study', date: '2029-12-03', start: '09:00', end: '10:30', repeatUntil: '2030-06-30' };
const slip = { regular: 5, prep: 0, days: 1, base: 5000, extra: 0, transport: 0, meal: 0, net: 5000 };
const start = { month: '2030-01', emergency: 0, buffer: 0, nisa: 0, fun: 0 };
const all = (o = {}) => nextSteps({ today: '2029-12-28', events: [shift, study], settings: withDefaults({ slips: { '2029-11': slip } }), money: withMoneyDefaults({ start, months: { '2030-01': { confirmed: true } } }), jp: emptyJp(), ...o });
const ids = (l) => l.map(x => x.id);

test('payslip is due from payday, until it is entered', () => {
  const s = withDefaults(null);
  assert.equal(slipDue([shift], s, '2029-12-24'), null);
  assert.equal(slipDue([shift], s, '2029-12-25').month, '2029-11');
  assert.equal(slipDue([shift], s, '2030-01-10').month, '2029-11');
  assert.equal(slipDue([shift], withDefaults({ slips: { '2029-11': slip } }), '2029-12-25'), null);
  assert.equal(slipDue([], s, '2029-12-25'), null);
});

test('nothing waiting gives an empty list (Friday, all done)', () => {
  assert.deepEqual(all(), []);
});

test('each waiting thing appears with a link that does it', () => {
  assert.equal(all({ settings: withDefaults(null) })[0].href, '#schedule/slip/2029-11');
  assert.deepEqual(ids(all({ money: withMoneyDefaults({ start }) })), ['money']);
  assert.deepEqual(ids(all({ money: withMoneyDefaults(null) })), ['setup']);
  assert.deepEqual(ids(all({ events: [shift] })), ['studytime']);
});

test('money is not asked for before payday or before the plan starts', () => {
  assert.deepEqual(ids(all({ today: '2029-12-21', money: withMoneyDefaults({ start }) })), []);
  assert.deepEqual(ids(all({ money: withMoneyDefaults({ start: { ...start, month: '2030-02' } }) })), []);
});

test('study shows on Mon-Thu until the day counts, never on days off', () => {
  assert.deepEqual(ids(all({ today: '2029-12-27' })), ['study']);
  assert.deepEqual(ids(all({ today: '2029-12-27', jp: { ...emptyJp(), log: { '2029-12-27': { ms: 30 * 60e3 } } } })), []);
  assert.deepEqual(ids(all({ today: '2029-12-29' })), []);
});

test('the back button goes one step up', () => {
  assert.deepEqual(backLink(['jp']), ['#hub', 'Menu']);
  assert.deepEqual(backLink(['jp', 'grammar', 'n5-wa']), ['#jp/grammar', 'Grammar']);
  assert.deepEqual(backLink(['jp', 'study', 'vocab']), ['#jp/today', 'Today']);
  assert.deepEqual(backLink(['jp', 'reading']), ['#jp', 'Japanese']);
  assert.deepEqual(backLink(['kanji']), ['#jp/vocab', 'Kanji & Vocab']);
  assert.deepEqual(backLink(['kanji', 'chapter', 'x']), ['#kanji', 'My chapters']);
  assert.deepEqual(backLink(['schedule', 'month', '2030-01']), ['#hub', 'Menu']);
});
