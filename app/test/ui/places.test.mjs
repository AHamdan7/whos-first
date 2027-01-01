import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grouped, places } from '../../src/ui/places.ts';

const go = (pts, me) => { const r = places(pts.map((p, i) => ({ id: 'abcdefgh'[i], pts: p })), me); return [r.top.map(x => x.id + (x.place ?? '-')).join(' '), r.me?.id ?? '']; };
test('scores show the top three, then you, and never who came last', () => {
  assert.deepEqual(go([10, 30, 20, 5, 1], 'd'), ['b1 c2 a3', 'd']);
  assert.deepEqual(go([10, 30, 20, 5, 1], 'c'), ['b1 c2 a3', '']);
  assert.deepEqual(go([30, 20, 20, 10], 'd'), ['a1 b2 c2', 'd']);          // level: they share it
  assert.deepEqual(go([30, 20, 10], 'a'), ['a1 b2 c-', '']);               // three people: nobody is told they're third of three
  assert.deepEqual(go([30, 20], 'b'), ['a1 b-', '']);
  assert.deepEqual(go([0, 0, 0, 0], 'd'), ['d1 a1 b1 c1', '']);            // all level: everyone is first, and you can see yourself
  assert.deepEqual(go([50, 10, 10, 10], 'c'), ['a1', 'c']);                // the rest share last, so no numbers
  assert.deepEqual(go([20, 20, 20, 20, 20, 5], 'f'), ['a1 b1 c1 d1 e1', 'f']);   // five won: all five are there
  assert.deepEqual(go([7], 'a'), ['a1', '']); assert.deepEqual(go([], 'a'), ['', '']);
});
test('big numbers have a comma', () => assert.deepEqual([0, 999, 1240, 1234567].map(grouped), ['0', '999', '1,240', '1,234,567']));
