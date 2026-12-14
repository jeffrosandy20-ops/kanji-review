import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PERIODS, validateEvent, expandEvents, shiftsFrom, newId } from '../js/events.js';

test('periods match the timetable', () => {
  assert.deepEqual(PERIODS, [
    { n: 1, start: '09:00', end: '10:30' }, { n: 2, start: '10:40', end: '12:10' },
    { n: 3, start: '13:00', end: '14:30' }, { n: 4, start: '14:40', end: '16:10' },
    { n: 5, start: '16:20', end: '17:50' },
  ]);
});

const cls = { id: 'c1', type: 'class', title: 'Control', date: '2026-12-07', start: '10:40', end: '12:10', repeatUntil: '2027-01-18', skipDates: ['2026-12-28'] };

test('weekly repeat until date, skipping dates', () => {
  const occ = expandEvents([cls], '2026-12-01', '2027-01-31');
  assert.deepEqual(occ.map(o => o.date), ['2026-12-07', '2026-12-14', '2026-12-21', '2027-01-04', '2027-01-11', '2027-01-18']);
  assert.equal(occ[1].occurrenceOf, 'c1');
  assert.equal(occ[1].id, 'c1');
});

test('range clipping and sorting by date then start', () => {
  const work = { id: 'w1', type: 'work', title: '', date: '2026-12-14', start: '09:00', end: '12:00' };
  const occ = expandEvents([cls, work], '2026-12-14', '2026-12-20');
  assert.deepEqual(occ.map(o => o.id), ['w1', 'c1']);
  assert.deepEqual(expandEvents([cls], '2027-02-01', '2027-02-28'), []);
});

test('validation messages', () => {
  assert.equal(validateEvent(cls), null);
  assert.equal(validateEvent({ ...cls, title: ' ' }), 'Add a title.');
  assert.equal(validateEvent({ type: 'work', title: '', date: '2026-12-14', start: '17:00', end: '22:00' }), null);
  assert.equal(validateEvent({ ...cls, end: '10:40' }), 'End time must be after the start time.');
  assert.equal(validateEvent({ ...cls, date: '2026-13-01' }), 'Pick a valid date.');
  assert.equal(validateEvent({ ...cls, start: '25:00' }), 'Enter times like 17:00.');
  assert.equal(validateEvent({ ...cls, repeatUntil: '2026-12-01' }), 'Repeat end must be on or after the first date.');
  assert.equal(validateEvent({ ...cls, type: 'party' }), 'Pick a type.');
});

test('shiftsFrom keeps work only, meal default on', () => {
  const occ = [
    { type: 'work', date: '2026-12-14', start: '17:00', end: '22:00' },
    { type: 'work', date: '2026-12-15', start: '17:00', end: '22:00', ate: false },
    { type: 'class', date: '2026-12-15', start: '09:00', end: '10:30' },
  ];
  assert.deepEqual(shiftsFrom(occ), [
    { date: '2026-12-14', start: '17:00', end: '22:00', ate: true },
    { date: '2026-12-15', start: '17:00', end: '22:00', ate: false },
  ]);
});

test('newId is unique-ish', () => {
  assert.notEqual(newId(), newId());
});

import { cleanEvent } from '../js/events.js';

test('review fix: cleanEvent whitelists fields and rejects bad skipDates/ids', () => {
  const ok = cleanEvent({ id: 'fall26-mce', type: 'class', title: 'X', date: '2026-12-14', start: '10:40', end: '12:10', repeatUntil: '2027-01-20', skipDates: ['2026-12-28', 'bad', 5], note: 'S303A', evil: '<script>' });
  assert.deepEqual(ok, { id: 'fall26-mce', type: 'class', title: 'X', date: '2026-12-14', start: '10:40', end: '12:10', repeatUntil: '2027-01-20', skipDates: ['2026-12-28'], note: 'S303A' });
  const w = cleanEvent({ id: 'a/b', type: 'work', date: '2026-12-14', start: '17:00', end: '22:00', skipDates: 5, ate: 'no' });
  assert.match(w.id, /^[\w-]{1,64}$/);
  assert.notEqual(w.id, 'a/b');
  assert.equal(w.skipDates, undefined);
  assert.equal(w.ate, true);
  assert.equal(w.title, '');
  assert.notEqual(cleanEvent({ id: '__x__', type: 'work', date: '2026-12-14', start: '17:00', end: '22:00' }).id, '__x__');
  assert.equal(cleanEvent({ type: 'class', title: '', date: '2026-12-14', start: '10:40', end: '12:10' }), null);
  assert.equal(cleanEvent(null), null);
  assert.equal(cleanEvent('x'), null);
});

test('review fix: expandEvents survives a malformed skipDates', () => {
  const ev = { id: 'z', type: 'class', title: 'X', date: '2026-12-14', start: '10:40', end: '12:10', repeatUntil: '2026-12-28', skipDates: 5 };
  assert.equal(expandEvents([ev], '2026-12-01', '2026-12-31').length, 3);
});

import { parseTime } from '../js/events.js';

test('parseTime accepts typed times in many forms', () => {
  const cases = {
    '17:00': '17:00', '9:05': '09:05', '1700': '17:00', '930': '09:30', '17': '17:00', '7': '07:00',
    '17.30': '17:30', '17 30': '17:30', '17h30': '17:30', ' 17:00 ': '17:00',
    '5pm': '17:00', '5:30 PM': '17:30', '12pm': '12:00', '12am': '00:00', '11:15am': '11:15',
    '１７：００': '17:00', '１７００': '17:00', '17：30': '17:30',
  };
  for (const [input, want] of Object.entries(cases)) assert.equal(parseTime(input), want, input);
});

test('parseTime rejects nonsense', () => {
  for (const bad of ['', '24:00', '17:60', '25', 'abc', '13pm', '1:2', '12345', null, undefined]) assert.equal(parseTime(bad), null, String(bad));
});
