import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { findPrivate } from '../../tools/private.mjs';
import { FIREBASE } from '../../src/rules/cloud-config.js';

// Made up here, and put together in pieces so this file itself is clean.
const key = 'deadbeef'.repeat(3) + '0badcafe', o = { fingerprint: createHash('sha256').update(key).digest('hex') };
const what = (s, opt = o) => findPrivate(s, opt).map(x => x.what);

test('finds the family key, wherever it hides', () => {
  for (const s of [key, `#family-${key}`, `"${key}"`, 'ab12' + key + 'ff', key.toUpperCase(), `x=${key}&y`]) assert.deepEqual([...new Set(what(s))], ['the family key'], s.replace(key, '…'));
  assert.deepEqual(what(key.replace('0', '1')), []);
  assert.ok(!JSON.stringify(findPrivate(key, o)).includes(key), 'the report never repeats the key');
});
test('finds keys and tokens of every known kind', () => {
  const r = (n, c = 'aB3') => c.repeat(n).slice(0, n);
  for (const s of ['-----BEGIN ' + 'PRIVATE KEY-----\nMIIE', '-----BEGIN RSA ' + 'PRIVATE KEY-----\\nMIIE', 'ghp_' + r(36), 'github_pat_' + r(60), 'AIza' + r(35), 'GOCSPX-' + r(28), 'EXPO_TOKEN=' + r(40), `EXPO_TOKEN: "${r(40)}"`, 'npm_' + r(36), 'AKIA' + r(16, 'AB3'), 'xoxb-' + r(30), 'sk-ant-' + r(40), `"private_key_id": "${r(40, 'ab3')}"`])
    assert.equal(what(s).length, 1, s.slice(0, 14));
});
test('lets through the two codes that are public on purpose, and ordinary text', () => {
  assert.deepEqual(what(`apiKey: '${FIREBASE.apiKey}', family: '${FIREBASE.family}'`, {}), []);
  assert.deepEqual(what('index-4148bbe000cc34e1759d22857ff07864.js EXPO_TOKEN=anything'), []);
});
