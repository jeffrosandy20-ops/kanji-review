// Regression tests for the final review of the Japanese area. Made-up data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildContent, itemFor, cardId } from '../js/jp/content.js';
import { vocabQuestion, grammarDrill, drillCorrect, glosses } from '../js/jp/questions.js';
import { makeSaver } from '../js/jp/saver.js';
import { emptyJp, answerNew, logTime, rebase } from '../js/jp/progress.js';
import { dailyPlan, MAX_NEW_VOCAB, MAX_NEW_GRAMMAR } from '../js/jp/plan.js';
import { seededRng } from '../js/quiz.js';

const kanji = [{ k: '山', level: 5, on: ['サン'], kun: ['やま'], meanings: ['Mountain'] }];
const words = [{ w: '山', r: 'やま', m: 'mountain', level: 5 }];
const grammar = [{ id: 'n5-wa', level: 5, pattern: 'N は', drills: [] }];

test('review ids round-trip: every card id maps to an item that records under the same id', () => {
  const c = buildContent(kanji, words, grammar);
  const readWords = [{ w: '箒', r: 'ほうき', m: 'broom', page: 3 }];
  for (const id of ['k:山', 'w:山|やま', 'g:n5-wa', 'r:箒|ほうき']) {
    const item = itemFor(c, id, readWords);
    assert.ok(item, id);
    assert.equal(cardId(item), id);
  }
});

test('glosses normalise meanings', () => {
  assert.deepEqual([...glosses('to open (a door); Open')].sort(), ['open']);
  assert.deepEqual([...glosses('doctor; physician')].sort(), ['doctor', 'physician']);
});

test('meaning/word questions never offer a second right answer (shared gloss)', () => {
  const pool = [
    { id: 'w:お金|おかね', w: 'お金', r: 'おかね', m: 'money', level: 5 },
    { id: 'w:金銭|きんせん', w: '金銭', r: 'きんせん', m: 'money; cash', level: 2 },
    { id: 'w:金曜日|きんようび', w: '金曜日', r: 'きんようび', m: 'Friday', level: 5 },
    { id: 'w:金魚|きんぎょ', w: '金魚', r: 'きんぎょ', m: 'goldfish', level: 3 },
    { id: 'w:現金|げんきん', w: '現金', r: 'げんきん', m: 'cash', level: 3 },
    { id: 'w:料金|りょうきん', w: '料金', r: 'りょうきん', m: 'fee', level: 4 },
    { id: 'w:税金|ぜいきん', w: '税金', r: 'ぜいきん', m: 'tax', level: 3 },
    { id: 'k:聞', k: '聞', level: 5, on: ['ブン'], kun: ['き.く'], meanings: ['Hear', 'Ask'] },
    { id: 'k:承', k: '承', level: 2, on: ['ショウ'], kun: [], meanings: ['Acquiesce', 'Hear'] },
    { id: 'k:山', k: '山', level: 5, on: ['サン'], kun: ['やま'], meanings: ['Mountain'] },
    { id: 'k:川', k: '川', level: 5, on: ['セン'], kun: ['かわ'], meanings: ['River'] },
    { id: 'k:田', k: '田', level: 5, on: ['デン'], kun: ['た'], meanings: ['Rice field'] },
  ];
  for (let seed = 1; seed < 40; seed++) {
    assert.ok(!vocabQuestion(pool[0], pool, 'word', seededRng(seed)).choices.includes('金銭'));
    assert.ok(!vocabQuestion(pool[1], pool, 'word', seededRng(seed)).choices.includes('お金'));
    assert.ok(!vocabQuestion(pool[1], pool, 'word', seededRng(seed)).choices.includes('現金'));
    assert.ok(!vocabQuestion(pool[0], pool, 'meaning', seededRng(seed)).choices.includes('money; cash'));
    assert.ok(!vocabQuestion(pool[7], pool, 'meaning', seededRng(seed)).choices.includes('Acquiesce; Hear'));
  }
});

test('real data: sampled meaning/word questions have no distractor sharing a gloss', () => {
  const k = JSON.parse(readFileSync('data/jp/kanji.json', 'utf8'));
  const w = [5, 4, 3, 2].flatMap(l => JSON.parse(readFileSync(`data/jp/words-n${l}.json`, 'utf8')));
  const c = buildContent(k, w, []);
  const items = c.pool.filter((_, i) => i % 25 === 0);
  const meaningOfOpt = new Map(c.pool.map(p => [p.k ? p.meanings.slice(0, 2).join('; ') : p.m, p]));
  let bad = [];
  for (const [i, it] of items.entries()) {
    for (const kind of it.k ? ['meaning'] : ['meaning', 'word']) {
      const q = vocabQuestion(it, c.pool, kind, seededRng(i + 1));
      const mine = glosses(it.k ? it.meanings.slice(0, 2).join('; ') : it.m);
      for (const ch of q.choices) {
        if (ch === q.answer) continue;
        const other = kind === 'meaning' ? ch : (c.pool.find(p => !p.k && p.w === ch)?.m || '');
        if ([...glosses(other)].some(g => mine.has(g))) bad.push(`${it.w || it.k} ${kind}: ${ch}`);
      }
    }
  }
  assert.deepEqual(bad, []);
  assert.ok(meaningOfOpt.size > 0);
});

test('order/build drills accept listed alternative orders', () => {
  const d = grammarDrill({ type: 'build', en: 'x', pieces: ['八時に', 'バスで', '行きます'], alts: [['バスで', '八時に', '行きます']] }, seededRng(2));
  assert.ok(drillCorrect(d, ['八時に', 'バスで', '行きます']));
  assert.ok(drillCorrect(d, ['バスで', '八時に', '行きます']));
  assert.ok(!drillCorrect(d, ['行きます', '八時に', 'バスで']));
});

test('saver: one change writes after the debounce', () => {
  let t = 0; const timers = []; const writes = [];
  const s = makeSaver(() => writes.push(t), { debounce: 8000, maxWait: 30000, now: () => t,
    setTimeout: (f, ms) => (timers.push({ f, at: t + ms, on: true }), timers.length - 1), clearTimeout: (i) => { if (timers[i]) timers[i].on = false; } });
  const run = (to) => { while (true) { const n = timers.filter(x => x.on && x.at <= to).sort((a, b) => a.at - b.at)[0]; if (!n) break; t = n.at; n.on = false; n.f(); } t = to; };
  s.touch(); run(7000); assert.deepEqual(writes, []); run(8000); assert.deepEqual(writes, [8000]);
  // steady changes every 2 s still write within maxWait
  for (let i = 0; i < 30; i++) { s.touch(); run(t + 2000); }
  assert.ok(writes.length >= 2 && writes[1] <= 8000 + 30000 + 1, JSON.stringify(writes));
  s.touch(); assert.equal(s.pending(), true);
  s.flush(); assert.equal(s.pending(), false); const n = writes.length; s.flush(); assert.equal(writes.length, n);
});

test('rebase keeps the other device\'s progress and re-applies only local changes', () => {
  const T = Date.UTC(2030, 0, 7);
  let base = answerNew(emptyJp(), 'w:山|やま', true, T);
  base = answerNew(base, 'w:川|かわ', true, T);
  // other device answered 川 wrong and logged 20 minutes
  let remote = answerNew(base, 'w:川|かわ', false, T + 1000);
  remote = logTime(remote, '2030-01-07', 20 * 60e3);
  // this device answered 田 and logged 5 minutes, unsaved
  let local = answerNew(base, 'w:田|た', true, T + 2000);
  local = logTime(local, '2030-01-07', 5 * 60e3);
  const m = rebase(remote, local, new Set(['w:田|た']));
  assert.deepEqual(m.cards['w:川|かわ'], remote.cards['w:川|かわ']);
  assert.deepEqual(m.cards['w:田|た'], local.cards['w:田|た']);
  assert.equal(m.log['2030-01-07'].ms, 20 * 60e3);
});

test('daily new amounts are capped, and nothing new once the test date has passed', () => {
  const near = dailyPlan({ remainingVocab: 6000, remainingGrammar: 300, dueNow: 0, today: '2030-06-01', target: '2030-07-07' });
  assert.equal(near.vocabNew, MAX_NEW_VOCAB);
  assert.equal(near.grammarNew, MAX_NEW_GRAMMAR);
  const past = dailyPlan({ remainingVocab: 6000, remainingGrammar: 300, dueNow: 0, today: '2030-08-01', target: '2030-07-07' });
  assert.equal(past.vocabNew, 0);
  assert.equal(past.grammarNew, 0);
  assert.equal(past.passed, true);
});
