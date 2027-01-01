import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../load.mjs';
import { relay } from '../sim/relay.mjs';
const { Relays } = await import('../../src/net/relay.ts'), { random } = await import('../../src/net/random');
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms = 4000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('waited too long: ' + f); await wait(10); } };
const note = n => { const b = new Uint8Array(12 + n).fill(n % 251); b.set(random(12)); return b; };

test('messages of every size arrive once, whole, through two relays', async () => {
  const two = [await relay(), await relay()], urls = two.map(r => r.url), got = [], a = new Relays(urls, () => {}), b = new Relays(urls, () => {});
  b.listen('x/1', m => got.push(m)); await until(() => a.up === 2 && b.up === 2); b.listen('x/2', m => got.push(m)); await wait(60);
  const sent = [1, 100, 115, 130, 16300, 16400, 90000].map(note); sent.forEach((m, i) => a.send(i % 2 ? 'x/1' : 'x/2', m)); await until(() => got.length === sent.length); await wait(50);
  assert.equal(got.length, sent.length); sent.forEach(m => assert.ok(got.some(g => Buffer.compare(g, m) === 0)));
  b.unlisten('x/1'); await wait(40); a.send('x/1', note(5)); await wait(60); assert.equal(got.length, sent.length);
  // One relay dies: nothing is missed. It comes back by itself after everybody is cut off.
  two[0].close(); await until(() => a.up === 1 && b.up === 1); a.send('x/2', note(9)); await until(() => got.length === sent.length + 1);
  two[1].cut(); await until(() => a.up === 0); await until(() => a.up === 1 && b.up === 1); await wait(50); a.send('x/2', note(9)); await until(() => got.length === sent.length + 2);
  a.close(); b.close(); two[1].close();
});
