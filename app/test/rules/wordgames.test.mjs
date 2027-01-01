// Letter Rush and Secret Words: what this version added to their rules, and that the screens' own lists match the content.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Room } from '../../src/rules/room.js';
import { BOT_WORDS, CATS, LETTERS, USUAL } from '../../src/rules/content/letters.js';
import { BOT_CLUES, WORDS } from '../../src/rules/content/words.js';
import { fits, norm } from '../../src/rules/util.js';
import { box, BOXES, en, ar, USUAL as MINE } from '../../src/games/letters/words.ts';

const setup = n => { const c = { t: 1e6 }; let x = 7; const room = new Room({ hostId: 'p0', now: () => c.t, rnd: () => (x = x * 48271 % 2147483647) / 2147483647 }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i }); return { c, room }; };
const write = (room, all) => { while (room.step !== 'write') room.advance(); for (const [id, d] of Object.entries(all)) room.act(id, room.tok, { d }); while (room.step !== 'check') room.advance(); };
test('the boxes on the screen are the boxes in the rules', () => {
  assert.deepEqual([...BOXES].sort(), Object.keys(CATS).sort()); assert.deepEqual(MINE, USUAL); for (const k of BOXES) assert.ok(en[box(k)] && ar[box(k)], k);
  const { room } = setup(3); room.start('letters', {}); assert.deepEqual(room.G.cats, USUAL); room.finishGame(); room.start('letters', { cats: ['sport', 'job', 'animal'] }); assert.deepEqual(room.G.cats, ['animal', 'job', 'sport']);
});
test('pretend players know words for the letters they get, and the words really fit', () => {
  for (const [l, all] of Object.entries(BOT_WORDS)) { const L = LETTERS.both.find(x => x.en === l); assert.ok(L, l); for (const k of BOXES) { assert.ok(all[k]?.length >= 2, `${l} ${k}`); for (const w of all[k]) assert.ok(fits(w, L), `${w} for ${l}`); } }
  const { room } = setup(3); room.test = true; for (let i = 0; i < 6; i++) { room.start('letters', {}); while (room.step !== 'spin') room.advance(); assert.ok(BOT_WORDS[room.G.L.en]); room.finishGame(); }
});
test('doubting a word is about the word, whoever wrote it', () => {
  const { room } = setup(6); room.start('letters', { rounds: 1, only: ['B'] }); write(room, { p0: { name: 'Basma' }, p1: { name: 'basma ' }, p2: { name: 'Ben' } }); const t = room.tok, p = () => Object.fromEntries(room.pub().g.rows.map(r => [r.id, r.p]));
  assert.equal(room.pub().g.need, 2); assert.deepEqual(p(), { p0: 5, p1: 5, p2: 10 }); assert.equal(room.act('p0', t, { doubt: 'p1' }), false, 'nobody doubts what they wrote themselves'); room.act('p3', t, { doubt: 'p0', on: 1 }); room.act('p3', t, { doubt: 'p1', on: 1 }); assert.deepEqual(p(), { p0: 5, p1: 5, p2: 10 }, 'one person, however often, is one');
  room.act('p4', t, { doubt: 'p1', on: 1 }); assert.deepEqual(p(), { p0: 0, p1: 0, p2: 10 }); room.act('p4', t, { doubt: 'p0', on: 0 }); room.act('p4', t, { doubt: 'p0', on: 0 }); assert.deepEqual(p(), { p0: 5, p1: 5, p2: 10 }); assert.deepEqual(room.pub().g.rows.find(r => r.id === 'p1').d, ['p3']);
  assert.ok(room.act('p0', t, { fix: 'p0', p: 5 }), 'somebody else wrote it too'); room.act('p0', t, { fix: 'p0', p: null }); room.act('p0', t, { fix: 'p1', p: 0 }); assert.deepEqual(p(), { p0: 0, p1: 0, p2: 10 }); assert.equal(room.pub().g.rows.filter(r => r.fx).length, 2); assert.ok(!room.act('p1', t, { fix: 'p1', p: 10 }), 'only the host settles it'); room.act('p0', t, { fix: 'p0', p: null }); assert.deepEqual(p(), { p0: 5, p1: 5, p2: 10 });
});
test('the host can strike their own word, never save it; and with two people one doubt is enough', () => {
  const { room } = setup(2); room.start('letters', { rounds: 1, only: ['B'] }); write(room, { p0: { name: 'Bzzz' }, p1: { name: 'Ben' } }); const t = room.tok, p = () => Object.fromEntries(room.pub().g.rows.map(r => [r.id, r.p]));
  assert.equal(room.pub().g.need, 1); assert.equal(room.act('p0', t, { fix: 'p0', p: 10 }), false); assert.ok(room.act('p0', t, { fix: 'p0', p: 0 })); assert.equal(p().p0, 0); room.act('p0', t, { fix: 'p0', p: null }); assert.equal(p().p0, 10); room.act('p1', t, { doubt: 'p0', on: 1 }); assert.equal(p().p0, 0); assert.equal(p().p1, 10);
});
test('there are plenty of words, and every one fits a small card', () => {
  assert.ok(WORDS.length >= 300, String(WORDS.length)); for (const i of [0, 1]) assert.equal(new Set(WORDS.map(w => norm(w[i]))).size, WORDS.length); const long = WORDS.flat().filter(w => w.split(' ').some(x => [...x].length > 9) || [...w].length > 12); assert.deepEqual(long, []);
  assert.deepEqual(BOT_CLUES.filter(c => WORDS.some(w => w.some(x => norm(x) === norm(c)))), []);
});
test('as many sides as were asked for, if there are two people for each', () => {
  for (const [n, sides, want] of [[8, 0, 2], [13, 0, 3], [8, 4, 4], [7, 4, 3], [5, 3, 2], [15, 4, 4]]) { const { room } = setup(n); room.start('words', { sides }); assert.equal(room.G.seats.length, want, `${n} people, ${sides}`); while (room.step !== 'clue') room.advance(); assert.equal(room.G.grid.length, { 2: 20, 3: 24, 4: 28 }[want]); for (const id of room.G.seats.flatMap(s => s.who)) assert.equal(!!room.mine(id)?.key, room.G.seats.some(s => s.giver === id)); assert.ok(!('key' in room.pub().g)); }
});
