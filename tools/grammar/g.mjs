// Tiny authoring helpers for grammar points (see build-grammar.mjs).
// G(id, pattern, meaning, form, explain, examples, drills)
//   examples: [[ja, en], ...]
//   C(q, 'right|wrong|wrong|wrong')        fill the blank ＿＿ (first choice is the answer)
//   O(before, after, 'p1|p2|p3|p4', star)  put pieces in order; star = index of the ★ piece
//   B(en, 'p1|p2|p3')                       build the sentence for the English situation
export const G = (id, pattern, meaning, form, explain, examples, drills) =>
  ({ id, pattern, meaning, form, explain, examples: examples.map(([ja, en]) => ({ ja, en })), drills });
export const C = (q, choices) => ({ type: 'choice', q, choices: choices.split('|'), answer: 0 });
export const O = (before, after, pieces, star) => ({ type: 'order', before, after, pieces: pieces.split('|'), star });
export const B = (en, pieces) => ({ type: 'build', en, pieces: pieces.split('|') });
