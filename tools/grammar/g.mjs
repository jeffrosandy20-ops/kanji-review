// Tiny authoring helpers for grammar points (see build-grammar.mjs).
// G(id, pattern, meaning, form, explain, examples, drills)
//   examples: [[ja, en], ...]
//   C(q, 'right|wrong|wrong|wrong')        fill the blank ＿＿ (first choice is the answer)
//   O(before, after, 'p1|p2|p3|p4', star, ...alts)  put pieces in order; star = index of the ★ piece
//   B(en, 'p1|p2|p3', ...alts)                       build the sentence for the English situation
//   alts: other natural orders that are also right, e.g. 'p2|p1|p3'
export const G = (id, pattern, meaning, form, explain, examples, drills) =>
  ({ id, pattern, meaning, form, explain, examples: examples.map(([ja, en]) => ({ ja, en })), drills });
export const C = (q, choices) => ({ type: 'choice', q, choices: choices.split('|'), answer: 0 });
const withAlts = (d, alts) => (alts.length ? { ...d, alts: alts.map(a => a.split('|')) } : d);
export const O = (before, after, pieces, star, ...alts) => withAlts({ type: 'order', before, after, pieces: pieces.split('|'), star }, alts);
export const B = (en, pieces, ...alts) => withAlts({ type: 'build', en, pieces: pieces.split('|') }, alts);
