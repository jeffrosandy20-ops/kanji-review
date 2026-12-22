// Writes data/jp/grammar-nX.json from tools/grammar/nX.mjs (content written for this project).
// Usage: node tools/build-grammar.mjs
import { writeFileSync, existsSync } from 'node:fs';
for (const l of [5, 4, 3, 2]) {
  const src = new URL(`./grammar/n${l}.mjs`, import.meta.url);
  if (!existsSync(src)) continue;
  const { default: list } = await import(src);
  const out = list.map(g => ({ ...g, level: l }));
  writeFileSync(new URL(`../data/jp/grammar-n${l}.json`, import.meta.url), JSON.stringify(out));
  console.log(`N${l}: ${out.length} grammar points`);
}
