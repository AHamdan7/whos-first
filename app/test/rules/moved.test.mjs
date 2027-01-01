// The rules were split into one file per game. These prove nothing was lost, and that new games stay hidden until they're built.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { GAMES, SOON } from '../../src/rules/games.js';
import { Room } from '../../src/rules/room.js';
import { pack, unpack } from '../../src/rules/quizfile.js';
import * as v1 from '../../../lamma/js/quizfile.js';

const files = readdirSync(new URL('../../src/rules/games/', import.meta.url)).map(f => f.replace('.js', '')).sort();
test('every game file is in the list, once', () => assert.deepEqual([...Object.keys(GAMES), ...SOON].sort(), files));
test('a game that says soon can’t be started', () => {
  const room = new Room({ hostId: 'a', now: () => 0 }); room.join({ id: 'a', name: 'A' });
  for (const id of SOON) { assert.ok(!GAMES[id]); try { room.start(id, {}); } catch { /* saying no loudly is fine too */ } assert.equal(room.phase, 'lobby', id); }
});
test('quiz links open both ways between version 1 and version 2', async () => {
  const quiz = { name: 'Lina', secs: 20, t: 5, list: [{ q: 'ما عاصمة لبنان؟', o: ['بيروت', 'B', 'C', 'D'] }, { q: 'True?', k: 'tf', a: 1, note: 'because' }, { q: 'How many?', k: 'num', a: 12, x2: 1 }] };
  const now = await pack(quiz), then = await v1.pack(quiz);
  for (const s of [now, then]) { assert.match(s, /^z[\w-]+$/); assert.deepEqual(await unpack(s), await v1.unpack(s)); }
  assert.deepEqual(await unpack(then), await unpack(now));
  assert.ok(now.length <= then.length * 1.05, 'no longer than before');
});
