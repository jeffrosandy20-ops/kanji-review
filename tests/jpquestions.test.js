import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vocabQuestion, kindsFor, grammarDrill } from '../js/jp/questions.js';
import { seededRng } from '../js/quiz.js';

// Made-up pool.
const pool = [
  { id: 'w:暑い|あつい', w: '暑い', r: 'あつい', m: 'hot (weather)', level: 5 },
  { id: 'w:熱い|あつい', w: '熱い', r: 'あつい', m: 'hot (to touch)', level: 5 },
  { id: 'w:山|やま', w: '山', r: 'やま', m: 'mountain', level: 5 },
  { id: 'w:川|かわ', w: '川', r: 'かわ', m: 'river', level: 5 },
  { id: 'w:海|うみ', w: '海', r: 'うみ', m: 'sea', level: 5 },
  { id: 'w:空|そら', w: '空', r: 'そら', m: 'sky', level: 4 },
  { id: 'w:たくさん|たくさん', w: 'たくさん', r: 'たくさん', m: 'a lot', level: 5 },
  { id: 'k:日', k: '日', on: ['ニチ'], kun: ['ひ'], meanings: ['day', 'sun'], level: 5 },
  { id: 'k:月', k: '月', on: ['ゲツ'], kun: ['つき'], meanings: ['moon', 'month'], level: 5 },
  { id: 'k:火', k: '火', on: ['カ'], kun: ['ひ'], meanings: ['fire'], level: 5 },
  { id: 'k:水', k: '水', on: ['スイ'], kun: ['みず'], meanings: ['water'], level: 5 },
];

test('the answer is always one of 4 unique choices', () => {
  for (let seed = 1; seed < 30; seed++) {
    for (const item of pool) {
      for (const kind of kindsFor(item)) {
        const q = vocabQuestion(item, pool, kind, seededRng(seed));
        assert.equal(q.choices.length, 4, `${item.id} ${kind}`);
        assert.equal(new Set(q.choices).size, 4);
        assert.ok(q.choices.includes(q.answer));
      }
    }
  }
});

test('no distractor equals answer by reading or written', () => {
  const hot = pool[0];
  for (let seed = 1; seed < 50; seed++) {
    const sp = vocabQuestion(hot, pool, 'spelling', seededRng(seed));
    assert.equal(sp.prompt, 'あつい');
    assert.ok(!sp.choices.includes('熱い'), 'other あつい spelling would also be right');
    const rd = vocabQuestion(hot, pool, 'reading', seededRng(seed));
    assert.equal(rd.choices.filter(c => c === 'あつい').length, 1);
  }
  // Kanji reading: 日 (ひ) must not offer 火's ひ as a wrong option.
  for (let seed = 1; seed < 50; seed++) {
    const q = vocabQuestion(pool[7], pool, 'reading', seededRng(seed));
    const wrong = q.choices.filter(c => c !== q.answer);
    assert.ok(!wrong.some(c => ['ひ', 'にち', 'ニチ'].includes(c)), q.choices.join(','));
  }
});

test('which question kinds each item gets', () => {
  assert.deepEqual(kindsFor({ w: 'たくさん', r: 'たくさん', m: 'a lot' }), ['meaning', 'word']);
  assert.deepEqual(kindsFor({ w: '山', r: 'やま', m: 'mountain' }), ['reading', 'spelling', 'meaning', 'word']);
  assert.deepEqual(kindsFor({ k: '日', on: ['ニチ'], kun: ['ひ'], meanings: ['day'] }), ['reading', 'meaning']);
});

test('grammar drills: choice keeps answer, order/build shuffle the same pieces', () => {
  const c = grammarDrill({ type: 'choice', q: '私＿＿学生です。', choices: ['は', 'を', 'に', 'で'], answer: 0 }, seededRng(3));
  assert.equal(c.answer, 'は');
  assert.deepEqual([...c.choices].sort(), ['で', 'に', 'は', 'を'].sort());
  const o = grammarDrill({ type: 'order', before: '昨日', after: '。', pieces: ['友だちと', '映画を', '見に', '行った'], star: 2 }, seededRng(3));
  assert.deepEqual([...o.tiles].sort(), [...o.answer].sort());
  assert.deepEqual(o.answer, ['友だちと', '映画を', '見に', '行った']);
  assert.equal(o.star, 2);
  const b = grammarDrill({ type: 'build', en: 'I want to eat sushi.', pieces: ['すしを', '食べ', 'たいです'] }, seededRng(3));
  assert.deepEqual([...b.tiles].sort(), [...b.answer].sort());
  assert.equal(b.en, 'I want to eat sushi.');
});
