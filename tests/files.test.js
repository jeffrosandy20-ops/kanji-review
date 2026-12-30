// Every file of the site is refreshed when it opens, so old and new parts never mix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FILES } from '../js/files.js';

test('the list of files to refresh is complete', () => {
  const js = fs.readdirSync(new URL('../js/', import.meta.url), { recursive: true }).map(f => `js/${String(f).replaceAll('\\', '/')}`).filter(f => f.endsWith('.js'));
  assert.deepEqual([...FILES].sort(), [...js, 'css/style.css'].sort());
});
