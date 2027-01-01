// Sketch and Guess, Blind Draw and Baby Photo: what version 2 added to their rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../src/rules/room.js';
import { linesOf, STEAL } from '../../src/rules/games/sketch.js';
import { WORDS } from '../../src/rules/content/words.js';
import { DRAW } from '../../src/rules/content/draw.js';
import { EASY, HARD, levelOf } from '../../src/rules/content/levels.js';
import { SKETCHES } from '../../src/rules/content/sketches.js';
import { seatOf } from '../../src/rules/seats.js';
import { rng } from '../../src/rules/util.js';

const setup = (n, more = {}) => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t, rnd: rng(7) }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); Object.assign(room, more); return { c, room }; };
const at = (room, step) => { for (let i = 0; i < 9 && room.step !== step; i++) room.advance(); assert.equal(room.step, step); }, others = (room, id) => room.players.map(p => p.id).filter(p => p !== id);
const draw = (room, l = 0) => { at(room, 'choose'); assert.ok(room.act(room.G.art, room.tok, { w: l })); return WORDS[room.G.w][0]; };

test('the three words are one easy, one medium and one hard, and the harder ones are worth more to everyone', () => {
  const { room } = setup(4); room.start('sketch', { rounds: 15 });
  for (let k = 0; k < 9; k++) {
    at(room, 'choose'); assert.deepEqual(room.G.opts.map(i => levelOf(WORDS[i][0])), [0, 1, 2]); const l = k % 3, w = draw(room, l), G = room.G, [a, b] = others(room, G.art);
    assert.equal(room.pub().g.lv, l); room.act(a, room.tok, { g: w }); room.act(b, room.tok, { g: w }); at(room, 'reveal'); assert.deepEqual(G.plus, { [a]: 10 + l, [b]: 8 + l, [G.art]: 8 + l }); room.advance();
  }
});
test('every level names real words, each once, and every sketch is one the rules let through', () => {
  const all = new Set(WORDS.map(w => w[0])); for (const w of [...EASY, ...HARD, ...Object.keys(SKETCHES)]) assert.ok(all.has(w), w); assert.equal(new Set([...EASY, ...HARD]).size, EASY.length + HARD.length);
  for (const [w, lines] of Object.entries(SKETCHES)) { assert.equal(levelOf(w), 0, w); for (const l of lines) { assert.equal(l.length % 2, 0, w); assert.ok(l.length < 164 && l.slice(2).every(v => Number.isInteger(v) && v >= 0 && v <= 500), w); } }
});
test('undo takes back a line, or brings back what was cleared', () => {
  const a = ['l', 0, 1, 1, 1, 1, 2, 2], b = ['l', 1, 2, 1, 3, 3, 4, 4], c = ['l', 2, 3, 1, 5, 5, 6, 6], n = ops => linesOf(ops).map(l => l.n);
  assert.deepEqual(n([a, b, ['u']]), [0]); assert.deepEqual(n([a, b, ['c']]), []); assert.deepEqual(n([a, b, ['c'], ['u']]), [0, 1]); assert.deepEqual(n([a, b, ['c'], c, ['u'], ['u']]), [0, 1]); assert.deepEqual(n([a, ['c'], ['c'], b]), [1]); assert.deepEqual(n([['u'], a, null, b]), [0, 1]);
});
test('in teams the artist’s side goes first, and the others can steal at the end', () => {
  const { c, room } = setup(6); room.start('sketch', { mode: 'teams', rounds: 2, secs: 80 }); const w = draw(room, 2), G = room.G, m = seatOf(G.seats, G.art), foe = G.seats[1 - m].who[0];
  assert.equal(room.act(foe, room.tok, { g: w }), false); assert.equal(room.pub().g.open, false); c.t += 80000 - STEAL + 50; for (const p of room.players) room.hear(p.id); room.tick(); assert.equal(room.pub().g.open, true);
  assert.ok(room.act(foe, room.tok, { g: w })); at(room, 'reveal'); for (const p of G.seats[1 - m].who) assert.equal(G.plus[p], 8); for (const p of G.seats[m].who) assert.equal(G.plus[p], undefined);
});
test('an artist with nobody else on their side leaves it open to all', () => {
  const { room } = setup(6); room.start('sketch', { mode: 'teams', rounds: 2 }); at(room, 'choose'); assert.equal(room.G.open, false); const side = room.G.seats[0].who.includes('p0') ? room.G.seats[1] : room.G.seats[0], [stays, ...gone] = side.who;
  gone.forEach(id => room.away(id)); for (let i = 0; i < 20 && !(room.step === 'choose' && room.G.art === stays); i++) room.go('choose'); assert.equal(room.G.art, stays); assert.equal(room.G.open, true);
});
test('out loud: nobody types, and the artist says who got it', () => {
  const { room } = setup(4); room.start('sketch', { mode: 'loud', rounds: 2 }); const w = draw(room, 1), G = room.G, [a, b] = others(room, G.art);
  assert.equal(room.act(a, room.tok, { g: w }), false); assert.equal(room.act(a, room.tok, { said: b }), false); assert.equal(room.act(G.art, room.tok, { said: G.art }), false); assert.equal(room.act(G.art, room.tok, { said: 'nobody' }), false);
  assert.ok(room.act(G.art, room.tok, { said: b })); assert.equal(room.act(G.art, room.tok, { said: a }), false, 'only one'); at(room, 'reveal'); assert.deepEqual(G.plus, { [b]: 11, [G.art]: 7 });
});
test('the word reaches nobody but the artist before the end', () => {
  const { room } = setup(5); for (const mode of ['solo', 'teams', 'loud']) { room.start('sketch', { mode, rounds: 2 }); const w = draw(room, 1), ar = WORDS[room.G.w][1], all = JSON.stringify([room.pub(), ...others(room, room.G.art).map(p => room.mine(p))]); assert.ok(!all.includes(`"${w}"`) && !all.includes(`"${ar}"`), mode); room.lobby(); }
});
test('whoever has the word sees it whole, with their side, and nobody else does', () => {
  const { room } = setup(6); for (const mode of ['solo', 'teams']) {
    room.start('sketch', { mode, rounds: 2 }); const w = draw(room, 1), G = room.G, side = id => G.seats ? seatOf(G.seats, id) : id, who = others(room, G.art), a = who.find(p => !G.seats || side(p) === side(G.art)); assert.ok(room.act(a, room.tok, { g: w })); assert.ok(G.right.includes(a));
    for (const p of who) assert.equal(room.mine(p)?.w?.[0], side(p) === side(a) ? w : undefined, mode); room.lobby();
  }
});
test('a pretend player waits for something to go by before guessing', () => {
  const { room } = setup(4, { test: true }); room.start('sketch', { rounds: 15 }); draw(room, 1); const G = room.G, p = others(room, G.art)[0], tries = () => Array.from({ length: 40 }, (_, i) => room.logic.bot(G, p, room.env, i)).filter(Boolean).length;
  assert.equal(tries(), 0); for (let i = 0; i < 3; i++) room.act(G.art, room.tok, { op: ['l', i, 0, 1, 50 + i * 60, 50, 90 + i * 60, 90], i }); assert.equal(G.ops.length, 3); assert.equal(tries(), 40);
});
test('alone, a pretend player draws something that can be recognised', () => {
  const { room } = setup(4, { test: true }); room.start('sketch', { rounds: 15 });
  for (let k = 0; k < 12 && room.phase === 'game'; k++) { at(room, 'choose'); const G = room.G, a = G.art; room.act(a, room.tok, room.logic.bot(G, a, room.env, 1)); const word = WORDS[G.w][0]; assert.ok(SKETCHES[word], word); for (let i = 0; i < 40; i++) { const m = room.logic.bot(G, a, room.env, i); if (m) assert.ok(room.act(a, room.tok, m)); } assert.equal(linesOf(G.ops).length, SKETCHES[word].length); at(room, 'reveal'); room.advance(); }
});
test('a blind line keeps its colour, and there are fifty things to draw', () => {
  assert.equal(DRAW.length, 50); assert.equal(new Set(DRAW.map(d => d[1])).size, 50); const { room } = setup(3); room.start('draw'); at(room, 'draw'); room.act('p1', room.tok, { s: [[4, 1, 2, 3, 4], [5, 6, 7, 8], [77, 1, 1]], fin: 1 }); assert.deepEqual(room.G.art.p1, [[4, 1, 2, 3, 4], [5, 6, 7, 8], [9, 1, 1]]);
});
test('trying the baby photos alone needs only one', () => {
  const pk = 'A'.repeat(22) + '==', { room } = setup(4, { test: true }); assert.equal(room.has('baby'), false); room.setBaby('p0', { p: '0'.repeat(16), pk }); assert.ok(room.has('baby')); room.start('baby'); at(room, 'ask'); assert.equal(room.G.of, 1);
  const b = setup(4).room; b.setBaby('p0', { p: '0'.repeat(16), pk }); assert.equal(b.has('baby'), false);
});
