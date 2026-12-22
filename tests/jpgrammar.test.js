import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const MIN = { 5: 60, 4: 70, 3: 80, 2: 100 };
const JA = /[\u3040-\u30ff\u3400-\u9fff]/;
const files = [5, 4, 3, 2].map(l => [l, new URL(`../data/jp/grammar-n${l}.json`, import.meta.url)]);

test('grammar files exist for every level', () => {
  for (const [l, f] of files) assert.ok(existsSync(f), `grammar-n${l}.json`);
});

test('every grammar point is complete and its drills are answerable', () => {
  const ids = new Set();
  for (const [l, f] of files) {
    if (!existsSync(f)) continue;
    const list = JSON.parse(readFileSync(f, 'utf8'));
    assert.ok(list.length >= MIN[l], `N${l}: ${list.length} < ${MIN[l]}`);
    for (const g of list) {
      const at = `${g.id}`;
      assert.match(g.id, /^n[2-5]-[a-z0-9-]+$/, at);
      assert.ok(!ids.has(g.id), `duplicate ${at}`); ids.add(g.id);
      assert.equal(g.level, l, at);
      for (const k of ['pattern', 'meaning', 'form', 'explain']) assert.ok(typeof g[k] === 'string' && g[k].trim(), `${at} ${k}`);
      assert.ok(g.examples.length >= 2 && g.examples.length <= 3, `${at} examples`);
      for (const e of g.examples) { assert.match(e.ja, JA, at); assert.ok(e.en.trim(), at); }
      assert.ok(g.drills.length >= 2 && g.drills.length <= 4, `${at} drills`);
      assert.ok(g.drills.some(d => d.type !== 'choice'), `${at} needs an order/build drill`);
      for (const d of g.drills) {
        if (d.type === 'choice') {
          assert.ok(d.q.includes('＿＿'), `${at} blank`);
          assert.equal(d.choices.length, 4, at);
          assert.equal(new Set(d.choices).size, 4, `${at} unique choices`);
          assert.ok(Number.isInteger(d.answer) && d.answer >= 0 && d.answer < 4, at);
        } else {
          assert.ok(['order', 'build'].includes(d.type), at);
          assert.ok(d.pieces.length >= 3, `${at} pieces`);
          assert.equal(new Set(d.pieces).size, d.pieces.length, `${at} unique pieces`);
          for (const alt of d.alts || []) {
            assert.deepEqual([...alt].sort(), [...d.pieces].sort(), `${at} alt uses the same pieces`);
            assert.notDeepEqual(alt, d.pieces, `${at} alt differs from the answer`);
          }
          if (d.type === 'order') assert.ok(Number.isInteger(d.star) && d.star >= 0 && d.star < d.pieces.length, `${at} star`);
          else assert.ok(d.en.trim(), at);
        }
      }
      if (g.link) assert.match(g.link, /^https:\/\//, at);
    }
  }
});
