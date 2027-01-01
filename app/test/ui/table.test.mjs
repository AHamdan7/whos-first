// Where things go at the card table: on every size of phone, with every number of people, nothing overlaps or falls off.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { corners, hits, person, place, rest } from '../../src/ui/table/place.ts';
const PHONES = [[320, 436], [360, 606], [390, 710], [430, 800], [390, 640], [480, 700], [320, 370, 1], [390, 640, 1]];       // the scene: under the line that says what to do. 1: someone watching, with a line at the bottom as well
for (const [w, h, watch] of PHONES) for (let n = 2; n <= 8; n++) test(`${w} by ${h}${watch ? ', watching' : ''}, ${n} at the table`, () => {
  const p = place(w, h, n, !!watch), faces = p.seats.slice(1).map(s => person(s, p.face)), mid = [corners(p.deck, 2), corners(rest(p, 11), 2)];
  for (const [i, f] of faces.entries()) { assert.ok(f[0][0] >= 2 && f[2][0] <= w - 2 && f[0][1] >= 0, `seat ${i + 1} is on the screen`); assert.ok(f[2][1] <= p.rowY + 2, `seat ${i + 1} is above the buttons: ${f[2][1]} ${p.rowY}`); for (const g of faces.slice(i + 1)) assert.ok(!hits(f, g), 'two people overlap'); for (const c of mid) assert.ok(!hits(f, c), 'someone is over the middle'); }
  for (let i = 1; i < n; i++) for (const c of p.fan(i, 9)) { for (const m of mid) assert.ok(!hits(corners(c, 2), m), `the cards of seat ${i} are over the middle`); for (let j = 1; j < n; j++) if (i !== j) assert.ok(!hits(corners(c, 3), faces[j - 1]), `the cards of ${i} are over ${j}`); }
  for (const m of [1, 2, 7, 12, 20]) { const { spots, step, over, cw } = p.cards(m), last = p.cards(m, 1e9).spots; assert.ok(watch || m < 2 || step >= 30); assert.ok(spots[0].x - cw / 2 >= 4); assert.ok(last.at(-1).x + cw / 2 <= w - 4, 'the last card can be reached'); assert.equal(over > 0, step * (m - 1) + cw > w - 20 + .01); }
});
test('six is a hexagon, four a cross, two face to face', () => {
  const at = n => { const p = place(390, 710, n); return p.seats.map(s => [Math.round((s.x - p.cx) / p.A * 100) / 100, Math.round((s.y - p.cy) / p.B * 100) / 100]); };
  assert.deepEqual(at(2).map(x => x[1]), [1, -1]); assert.deepEqual(at(4).map(x => x.map(y => y + 0)), [[0, 1], [-1, 0], [0, -1], [1, 0]]); assert.deepEqual(at(6).map(x => x[1]), [1, .5, -.5, -1, -.5, .5]);
});
