// Nine to fifteen people: two tables at once and a final. Whole tournaments with a pretend clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../src/rules/room.js';
import { LIMIT } from '../../src/rules/tables.js';
import { rng } from '../../src/rules/util.js';

const setup = (n, seed = 1, cfg = {}) => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t, rnd: rng(seed) }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i }); room.ask('cards', { bots: 2, ...cfg }); for (const p of room.players) room.say(p.id, 1); room.begin(); return { c, room }; };
// People take a while to choose: `slow` seconds, more or less.
function pass(c, room, until, { ms = 400, slow = 0, skip = [], each } = {}) {
  const ready = {};
  for (let i = 0; i < 60000 && !until(); i++) {
    c.t += ms; for (const p of room.players) if (p.on) room.hear(p.id); room.tick(); each?.(); if (room.phase !== 'game') return;
    for (const p of room.players) { if (skip.includes(p.id) || !p.on) continue; const a = room.logic.bot(room.G, p.id, room.env); if (!a) { delete ready[p.id]; continue; } ready[p.id] ??= c.t + slow * 1000 * (.4 + 1.2 * room.rnd()); if (c.t >= ready[p.id]) { delete ready[p.id]; const did = room.act(p.id, room.tok, a); assert.ok(did || a.catch, JSON.stringify(a)); } if (room.phase !== 'game') return; }
  }
  assert.ok(until(), 'it never came');
}
const cardsOf = T => [T.top, ...T.gone, ...T.deck, ...T.hands.flat()].map(x => x.i), whole = T => { const l = cardsOf(T); assert.equal(l.length, 108); assert.equal(new Set(l).size, 108); };
const tabs = G => [G.t0, G.t1, G.t2].filter(T => T?.hands), ids = (G, T) => T.chairs.flatMap(i => G.seats[i].who);

test('two tables: 300 whole tournaments with 9 to 15 people', () => {
  for (let i = 0; i < 300; i++) {
    const n = 9 + i % 7, { c, room } = setup(n, i + 1, { pile: i % 2 }), G = room.G; assert.equal(G.two, 1); assert.equal(room.step, 'deal');
    assert.deepEqual([G.t0, G.t1].map(T => T.chairs.length), [Math.ceil(n / 2), Math.floor(n / 2)]); assert.equal(new Set([...ids(G, G.t0), ...ids(G, G.t1)]).size, n);
    let final = false; pass(c, room, () => room.step === 'over', { ms: 900, each: () => { if (c.t % 7 < 2) tabs(G).forEach(whole); final ||= room.step === 'final'; } }); tabs(G).forEach(whole); assert.ok(final);
    // The best two of each table met in the final, with five cards each.
    assert.equal(G.t2.chairs.length, 4); for (const T of [G.t0, G.t1]) { assert.equal(T.place.length, T.chairs.length); assert.ok(T.place.slice(0, 2).every(s => G.t2.chairs.includes(s))); assert.ok(!T.place.slice(2).some(s => G.t2.chairs.includes(s))); }
    assert.equal(G.t2.size, 5); room.advance(); assert.equal(room.phase, 'board'); const { gain, win } = room.last;
    assert.deepEqual(win, G.seats[G.t2.place[0]].who); assert.deepEqual(G.t2.place.map(s => gain[G.seats[s].who[0]]), [100, 80, 70, 60]); assert.equal(Object.keys(gain).length, n);
    for (const T of [G.t0, G.t1]) { const rest = T.place.slice(2).map(s => gain[G.seats[s].who[0]]); assert.deepEqual(rest, [50, 42, 35, 29, 24, 20].slice(0, rest.length)); }
    assert.equal(room.night[0].x, undefined, 'it counts');
  }
});
test('two tables: each person is only ever given their own hand, and sees only what a table shows', () => {
  const { c, room } = setup(13, 5), G = room.G; pass(c, room, () => room.step === 'over', { each: () => {
    const pub = room.pub().g; for (const t of pub.tabs) if (t.hands) assert.equal(t.step, 'over'); assert.ok(!/"deck"|"gone"|"had"|"hand"/.test(JSON.stringify(pub)));
    for (const p of room.players) { const m = room.mine(p.id); if (!m) continue; const T = tabs(G).filter(T => !T.done && ids(G, T).includes(p.id)).at(-1), s = T.chairs.findIndex(i => G.seats[i].who.includes(p.id)); assert.deepEqual(m.hand.map(x => x.i).sort(), T.hands[s].map(x => x.i).sort()); }
  } });
});
test('two tables: a move for a turn that has gone, or at the other table, does nothing', () => {
  const { c, room } = setup(10, 3), G = room.G; pass(c, room, () => G.t0.step === 'turn' && G.t1.step === 'turn' && G.t0.col < 4); const id = G.seats[G.t0.chairs[G.t0.turn]].who[0], other = ids(G, G.t1).find(x => x !== G.seats[G.t1.chairs[G.t1.turn]].who[0]);
  assert.equal(room.act(id, room.tok, { draw: 1 }), false, 'without saying which step'); assert.equal(room.act(id, room.tok, { draw: 1, no: G.t0.no - 1 }), false); assert.equal(room.act(other, room.tok, { draw: 1, no: G.t1.no }), false, 'not their turn'); const was = JSON.stringify(G.t1); assert.ok(room.act(id, room.tok, { draw: 1, no: G.t0.no })); assert.equal(JSON.stringify(G.t1), was, 'the other table is untouched'); assert.equal(G.in[id], 1);
});
test('two tables: paused, more time, asleep, and carried on by another phone', () => {
  const { c, room } = setup(12, 9), G = room.G; pass(c, room, () => room.step === 'tables' && G.t0.step === 'turn' && G.t1.step === 'turn'); const left = r => r.pub().g.tabs.map(t => Math.round((t.end - c.t) / 100));
  let was = left(room); room.pause(); c.t += 90000; room.tick(); room.pause(); assert.deepEqual(left(room), was, 'a pause costs nobody any time'); room.more(30000); assert.deepEqual(left(room), was.map(x => x + 300)); was = left(room); c.t += 20000; room.slept(20000); assert.deepEqual(left(room), was);
  const hands = JSON.stringify(G.t0.hands), parts = room.parts(); assert.ok(!Object.keys(parts).some(k => k === 'G.tables')); c.t += 9000; const r = Room.carry(parts, 'p4', { now: () => c.t, rnd: rng(4) }, { ms: 9000 }); assert.deepEqual(left(r), was, 'and nobody loses the time the master was gone'); assert.equal(JSON.stringify(r.G.t0.hands), hands);
  for (const p of r.players) if (p.id !== 'p0') r.hear(p.id); pass(c, r, () => r.step === 'over', { ms: 900 }); r.advance(); assert.equal(r.phase, 'board'); assert.equal(Object.keys(r.last.gain).length, 12);
  const l = setup(9, 2); pass(l.c, l.room, () => l.room.step === 'tables' && l.room.G.t1.step === 'turn'); const back = Room.load(l.room.dump(), { now: () => l.c.t, rnd: rng(1) }); pass(l.c, back, () => back.step === 'over', { ms: 900 });
});
test('two tables: when one is done the other has three more minutes', () => {
  const { c, room } = setup(10, 21), G = room.G, slow = []; pass(c, room, () => room.step === 'tables' && G.t1.step === 'turn'); slow.push(...ids(G, G.t1)); let t = 0;
  pass(c, room, () => G.t1.step === 'over', { skip: slow, each: () => { if (!t && G.t0.step === 'over') t = c.t; if (t && G.t1.step === 'turn') assert.ok(Math.abs(room.pub().g.limit - t - LIMIT) < 1000); } });
  assert.ok(c.t - t > LIMIT - 1000 && c.t - t < LIMIT + 2000, 'three minutes: ' + (c.t - t)); assert.equal(G.t1.cut, 1); assert.equal(room.pub().g.tabs[1].cut, 1); const sum = h => h.reduce((n, x) => n + (typeof x.v === 'number' ? x.v : x.c === 4 ? 50 : 20), 0), l = G.t1.hands.map(sum); assert.equal(l[G.t1.won], Math.min(...l), 'the fewest points'); pass(c, room, () => room.step === 'final');
});
test('two tables: people who come late, leave, or are all asleep', () => {
  const { c, room } = setup(9, 7), G = room.G; room.join({ id: 'a', name: 'A' }); assert.ok(room.act('a', room.tok, { join: 1 })); assert.ok(ids(G, G.t1).includes('a'), 'the smaller table, before the cards are dealt'); pass(c, room, () => G.t0.step === 'turn' && G.t1.step === 'turn'); assert.equal(room.mine('a').hand.length, G.t1.hands[G.t1.chairs.length - 1].length);
  room.join({ id: 'b', name: 'B' }); assert.equal(room.mine('b'), null, 'watches first'); assert.ok(room.pub().g.late); assert.ok(room.act('b', room.tok, { join: 1 })); assert.equal(G.t0.chairs.length + G.t1.chairs.length, 11); assert.equal(room.mine('b').hand.length, 7); tabs(G).forEach(whole);
  const gone = ids(G, G.t0)[1]; room.remove(gone); assert.equal(G.t0.chairs.length + G.t1.chairs.length, 11, 'the computer plays on for them'); pass(c, room, () => room.step === 'mid', { ms: 900 }); assert.ok(!room.pub().g.late); room.join({ id: 'd', name: 'D' }); assert.equal(room.act('d', room.tok, { join: 1 }), false); assert.ok(G.t2.chairs.every(i => G.seats[i].who.length), 'only people reach the final'); pass(c, room, () => room.step === 'over', { ms: 900 }); room.advance(); assert.ok(!room.last.gain[gone] && !room.last.gain.d && room.last.gain.a && room.last.gain.b);
  const z = setup(9, 8); pass(z.c, z.room, () => z.room.step === 'over', { ms: 900, skip: z.room.players.map(p => p.id) }); z.room.advance(); assert.equal(z.room.phase, 'board', 'nobody touches anything, and it still ends');
});
test('two tables: the master moves it on', () => {
  const { c, room } = setup(9, 11), G = room.G; assert.equal(room.step, 'deal'); room.skip(); assert.equal(room.step, 'tables'); const k = ids(G, G.t0).includes('p0') ? 't0' : 't1', o = k === 't0' ? 't1' : 't0'; assert.equal(G[k].step, 'deal'); room.skip(); assert.equal(G[k].step, 'turn'); assert.equal(G[o].step, 'deal', 'only their own table'); const was = G[k].turn; c.t += 5000; room.tick(); const left = room.pub().g.tabs.map(t => t.end - c.t); room.skip(); assert.notEqual(G[k].turn, was); room.pause(); c.t += 50000; room.skip(); assert.ok(Math.abs(room.pub().g.tabs[o === 't0' ? 0 : 1].end - c.t - left[o === 't0' ? 0 : 1]) < 100, 'the other table keeps its time');
  for (let i = 0; i < 9000 && room.phase === 'game'; i++) room.skip(); assert.equal(room.phase, 'board');
});
test('two tables: up to eight, and teams of any size, still sit at one', () => {
  for (const [n, cfg] of [[8, {}], [15, { mode: 'teams' }]]) { const { room } = setup(n, 2, cfg); assert.ok(!room.G.two); assert.ok(room.G.seats.length <= 8); }
  const ask = (n, cfg) => { const r = new Room({ hostId: 'p0' }); for (let i = 0; i < n; i++) r.join({ id: 'p' + i, name: 'P' + i }); r.ask('cards', cfg); for (let i = 0; i < n - 1; i++) r.say('p' + i, 1); return r.pub().g.note; }; assert.equal(ask(10, {}), 'two'); assert.equal(ask(9, {}), undefined); assert.equal(ask(12, { mode: 'teams' }), undefined);
});
