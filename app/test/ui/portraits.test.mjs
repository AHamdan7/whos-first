// The forty pictures: all there, small, each with its two names, and never the same one twice in a room.
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { Room } from '../../src/rules/room.js';
import { list } from '../../tools/portraits/list.mjs';
test('forty, in five sets of eight, under 600 KB', () => {
  assert.deepEqual(list.map(x => x.n), Array.from({ length: 40 }, (_, i) => 200 + i)); assert.equal(new Set(list.map(x => x.key)).size, 40); assert.equal(new Set(list.map(x => x.ar)).size, 40); for (const s of ['people', 'animals', 'home', 'sky', 'play']) assert.equal(list.filter(x => x.set === s).length, 8);
  const files = readdirSync('assets/portraits'); assert.deepEqual(files.sort(), list.map(x => x.n + '.webp')); const size = files.map(f => statSync('assets/portraits/' + f).size); assert.ok(Math.max(...size) <= 15000); assert.ok(size.reduce((a, b) => a + b) < 600e3);
});
test('a taken picture becomes the nearest one in its set', () => { const r = new Room({ hostId: 'a', now: () => 0 }); for (const id of ['a', 'b', 'c', 'd']) r.join({ id, name: id.toUpperCase(), av: 210 }); const av = r.players.map(p => p.av); assert.equal(av[0], 210); assert.equal(new Set(av).size, 4); assert.ok(av.every(n => n >= 208 && n < 216), String(av)); r.join({ id: 'z', name: 'Z', av: 3 }); assert.ok(r.players.at(-1).av >= 200); });
