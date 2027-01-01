import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readInvite } from '../../src/net/invite.ts';

const key = 'Ab_-9'.repeat(8) + 'xyz', link = `https://ahamdan7.github.io/whos-first/play/#482915.${key}`;
test('finds an invite in a link, or in a whole message', () => {
  for (const s of [link, `#482915.${key}`, `Come and play! ${link}\nSee you there`, `${link}?x=1`]) assert.deepEqual(readInvite(s), { code: '482915', key });
});
test('nothing else counts', () => {
  for (const s of ['', '482915', '#482915', `#48291.${key}`, `#482915.${key.slice(1)}`, `#482915.${key}a`, '#quiz-zAbc']) assert.equal(readInvite(s), null, s);
});
