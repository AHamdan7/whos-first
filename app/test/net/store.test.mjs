// The browser's storage, full.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const had = new Map(); let full = false;
globalThis.localStorage = { getItem: k => had.get(k) ?? null, setItem: (k, v) => { if (full) throw new Error('QuotaExceededError'); had.set(k, v); }, removeItem: k => had.delete(k), key: i => [...had.keys()][i] ?? null, get length() { return had.size; } };
const { store } = await import('../../src/net/store.web.ts');
test('with no room left, the newest is still what this page reads', () => {
  store.set('host', { n: 1 }); full = true; store.set('host', { n: 2 }); assert.deepEqual(store.get('host'), { n: 2 }); assert.equal(store.safe('host'), false); assert.equal(had.get('gn2-host'), '{"n":1}', 'the older copy is better than none, once the page closes');
  full = false; store.set('host', { n: 3 }); assert.deepEqual(store.get('host'), { n: 3 }); assert.equal(had.get('gn2-host'), '{"n":3}'); assert.equal(store.safe('host'), true); store.set('host', null); assert.equal(store.get('host'), null);
});
