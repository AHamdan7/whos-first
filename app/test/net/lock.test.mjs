import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../load.mjs';
const L = await import('../../src/net/lock.ts'), B = await import('../../src/net/bytes.ts'), { readInvite } = await import('../../src/net/invite.ts');
const same = (a, b) => assert.equal(Buffer.compare(Buffer.from(a), Buffer.from(b)), 0);

test('bytes turn into letters and back, the way everyone else does it', () => {
  for (let n = 0; n < 70; n++) { const b = L.seal(new Uint8Array(32), new Uint8Array(n)).slice(0, n + 5); assert.equal(B.to64(b), Buffer.from(b).toString('base64')); assert.equal(B.toWeb(b), Buffer.from(b).toString('base64url')); same(B.from64(B.to64(b)), b); same(B.from64(B.toWeb(b)), b); assert.equal(B.hex(b), Buffer.from(b).toString('hex')); }
  assert.equal(B.from64('a b'), null); assert.equal(B.text(B.utf8('ليالي 🌙')), 'ليالي 🌙');
});
test('what’s locked opens only with the same key, whole', () => {
  const a = L.roomOf(L.newKey()), b = L.roomOf(L.newKey()), box = L.sealJson(a.key, { name: 'سلمى' });
  assert.deepEqual(L.openJson(a.key, box), { name: 'سلمى' }); assert.equal(L.openJson(b.key, box), null);
  box[20] ^= 1; assert.equal(L.openJson(a.key, box), null); assert.equal(L.openJson(a.key, new Uint8Array(5)), null);
  assert.notEqual(a.base, b.base); assert.ok(!Buffer.from(L.sealJson(a.key, { name: 'Karim' })).includes('Karim'));
  assert.notDeepEqual(L.sealJson(a.key, 1), L.sealJson(a.key, 1));
});
test('the same invite always leads to the same room', () => { const k = L.newKey(); assert.equal(readInvite(`#123456.${k}`).key, k); assert.equal(L.roomOf(k).base, L.roomOf(k).base); same(L.roomOf(k).key, L.roomOf(k).key); });
test('only the one who knocked can open the answer', () => {
  const key = L.newKey(), a = L.knocker(), b = L.knocker(), said = L.answer(L.knockOf(L.knock(a.pub)), key);
  assert.equal(L.readAnswer(a.own, a.pub, said), key); assert.equal(L.readAnswer(b.own, b.pub, said), null); assert.equal(L.readAnswer(b.own, a.pub, said), null);
  assert.equal(L.answer(new Uint8Array(32), key), null, 'a made-up key that would give everything away is refused');
  assert.ok(!B.hex(said).includes(B.hex(B.from64(key)))); assert.notEqual(L.doorOf('123456'), L.doorOf('123457')); assert.ok(!L.doorOf('123456').includes('123456'));
});
