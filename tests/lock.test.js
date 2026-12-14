import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, checkPassword, isUnlocked, rememberUnlock } from '../js/lock.js';

const memStorage = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('hashPassword is SHA-256 hex', async () => {
  assert.equal(await hashPassword('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('checkPassword accepts the password, ignoring case and spaces around it', async () => {
  assert.equal(await checkPassword('helpme'), true);
  assert.equal(await checkPassword('  Helpme '), true);
});

test('checkPassword rejects wrong or empty passwords', async () => {
  assert.equal(await checkPassword('help me'), false);
  assert.equal(await checkPassword(''), false);
});

test('unlock is remembered in storage', () => {
  const s = memStorage();
  assert.equal(isUnlocked(s), false);
  rememberUnlock(s);
  assert.equal(isUnlocked(s), true);
});

test('isUnlocked treats blocked storage as locked', () => {
  const broken = { getItem() { throw new Error('blocked'); } };
  assert.equal(isUnlocked(broken), false);
});
