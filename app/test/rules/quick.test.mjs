// The quick games: Blink, Odd One Out and Who's First?.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../src/rules/room.js';
import { lookOf, THINGS } from '../../src/rules/games/blink.js';
import { PATTERNS, oddGrid } from '../../src/rules/games/odd.js';
import { rng } from '../../src/rules/util.js';
import { ALOUD } from '../../src/rules/content/aloud.js';
import { COUNT } from '../../src/rules/content/count.js';
const setup = (n, seed = 1) => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t, rnd: rng(seed) }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i, av: i + 1 }); return { c, room, go: () => { while (room.step === 'who' || room.step === 'intro') room.advance(); } }; };

test('Blink: 300 scenes are fair, and nothing is given away before it should be', () => {
  const seen = new Set();
  for (let s = 0; s < 60; s++) {
    const { room, go } = setup(2, s); room.start('blink', { rounds: 5 }); go(); room.join({ id: 'w', name: 'W', av: 40 });
    for (let n = 0; n < 5; n++) {
      const G = room.G; assert.equal(room.step, 'look'); const sc = G.scene, kinds = sc.map(x => x[0]); seen.add(G.q); assert.deepEqual(Object.keys(room.pub().g).filter(k => ['q', 'f', 'o', 'c', 'right'].includes(k)), [], 'while looking, nobody is told the question');
      assert.ok(sc.length >= 7 && sc.length <= 14 && new Set(sc.map(x => x[1])).size === sc.length && sc.every(x => x[1] >= 0 && x[1] < 15 && x[0] >= 0 && x[0] < THINGS && Math.abs(x[2]) <= 4), 'one thing in each place'); assert.ok(sc.every(x => x[3] === lookOf(x[0], G.round)), 'each thing looks the same on the shelf as it will in the question'); assert.ok(G.c >= 0 && G.c < 4 && new Set(G.o).size === 4, 'four different answers');
      const good = G.o.map(o => G.q === 'many' ? kinds.filter(k => k === G.f).length === o : G.q === 'gone' ? !kinds.includes(o) : sc.some(x => x[0] === o && x[1] % 5 && sc.some(y => y[0] === G.f && y[1] === x[1] - 1)));
      assert.deepEqual(good, [0, 1, 2, 3].map(i => i === G.c), `exactly one answer is right (${G.q})`); if (G.q === 'next') assert.equal(kinds.filter(k => k === G.f).length, 1);
      room.advance(); const g = JSON.stringify(room.pub()); assert.ok(!g.includes('"scene"') && !g.includes('"c":'), 'in the dark, no phone is sent the scene or the answer');
      const t = room.tok; assert.ok(room.act('p0', t, { c: (G.c + 1) % 4, ms: 500 })); assert.ok(room.act('p0', t, { c: G.c, ms: 900 }), 'changed in time'); assert.equal(room.act('p0', t, { c: (G.c + 2) % 4, ms: 700 }), false, 'an older choice arriving late changes nothing'); assert.deepEqual(room.G.pick.p0, { c: G.c, at: 900 }); assert.equal(room.act('w', t, { c: G.c }), false, 'watchers don’t answer');
      room.advance(); assert.deepEqual(room.pub().g.right, ['p0']); room.advance();
    }
    assert.equal(room.phase, 'board'); }
  assert.deepEqual([...seen].sort(), ['gone', 'many', 'next']);
});

test('Odd One Out: every page is the same on every phone, can be solved, and gets harder', () => {
  const where = Array(36).fill(0), LOW = { glass: 0, leaf: -90, lantern: 0 }, HIGH = { glass: 1, leaf: 90, lantern: 1 };
  for (let s = 0; s < 400; s++) for (let i = 0; i < 40; i++) {
    const a = oddGrid(s * 7321, i), p = PATTERNS[a.kind]; assert.deepEqual(a, oddGrid(s * 7321, i)); assert.ok(a.side >= 3 && a.side <= 6 && a.at >= 0 && a.at < a.side ** 2); if (i) assert.notEqual(a.kind, oddGrid(s * 7321, i - 1).kind, 'never the same pattern twice running');
    const gap = Math.abs(a.diff - a.base), apart = p.round ? Math.min(gap % p.round, p.round - gap % p.round) : gap; assert.ok(apart >= p.least * .99, `${p.id} page ${i}: only ${apart} apart`); if (!p.round) assert.ok([a.base, a.diff].every(v => v >= LOW[p.id] && v <= HIGH[p.id]), `${p.id}: ${a.base}, ${a.diff}`);
    if (a.side === 6) where[a.at]++;
  }
  const mid = where.reduce((x, y) => x + y) / 36; assert.ok(where.every(n => Math.abs(n - mid) < mid * .2), 'it isn’t in some places more than others');
});

test('Odd One Out: counts only go up, and a phone that comes back carries on', () => {
  const { room, go } = setup(3); room.start('odd', { rounds: 2 }); go(); room.act('p1', room.tok, { n: 6 }); room.act('p1', room.tok, { n: 4 }); assert.deepEqual(room.mine('p1'), { n: 6 }); assert.ok(!JSON.stringify(room.pub().g).includes('hits'), 'nobody sees how the others are doing'); room.advance(); room.act('p1', room.tok, { n: 7 }); room.advance(); assert.equal(room.G.pts.p1, 7); room.advance(); assert.equal(room.step, 'play'); assert.deepEqual(room.G.hits, {});
});

test('Who’s First?: whoever asks has the card, and nobody else', () => {
  const { c, room, go } = setup(4); room.start('buzz', { rounds: 4, turns: 1 }); go(); const asked = [];
  for (let n = 0; n < 4; n++) {
    const G = room.G, ask = G.ask, rest = ['p0', 'p1', 'p2', 'p3'].filter(p => p !== ask), card = room.mine(ask); asked.push(ask); assert.ok(ALOUD.includes(card.card)); for (const p of rest) assert.equal(room.mine(p), null); assert.ok(!JSON.stringify(room.pub()).includes(card.card[0][0]), 'the question isn’t sent to all');
    assert.equal(room.act(ask, room.tok, { t: c.t, e: 5 }), false, 'whoever asks can’t ring'); assert.equal(room.act(rest[0], room.tok, { other: 1 }), false); room.act(ask, room.tok, { other: 1 }); assert.notEqual(room.mine(ask).card, card.card, 'another question');
    c.t += 4000; room.act(rest[0], room.tok, { t: c.t, e: 5 }); assert.equal(room.act(ask, room.tok, { none: 1 }), false, 'not once somebody has rung'); c.t += 800; room.tick(); assert.equal(room.step, 'answer'); assert.equal(room.act(rest[1], room.tok, { right: 1 }), false); assert.equal(room.act(ask, room.tok, { again: 1 }), false, 'no tie, no second go'); room.act(ask, room.tok, { right: 1 }); assert.equal(G.won, rest[0]); room.advance();
  }
  assert.deepEqual(asked.sort(), ['p0', 'p1', 'p2', 'p3'], 'everyone asked once');
});

test('Who’s First?: a ring that was first but came late still wins, everyone wrong ends the question, and the master takes over from a phone that goes', () => {
  const { c, room, go } = setup(4); room.start('buzz', { rounds: 3 }); go(); c.t += 5000; const tok = room.tok, t = c.t; room.act('p1', tok, { t, e: 5 }); assert.ok(room.pub().g.rang); c.t += 500; assert.ok(room.act('p2', tok, { t: t - 200, e: 5 }), 'half a second late'); c.t += 300; room.tick(); assert.equal(room.pub().g.q[0].id, 'p2');
  room.act('p0', room.tok, { wrong: 1 }); assert.equal(room.pub().g.q[0].id, 'p1'); room.act('p0', room.tok, { wrong: 1 }); assert.equal(room.step, 'open', 'back to whoever is left'); assert.equal(room.act('p1', room.tok, { t: c.t, e: 5 }), false); room.act('p3', room.tok, { t: c.t, e: 5 }); c.t += 800; room.tick(); room.act('p0', room.tok, { wrong: 1 }); assert.equal(room.step, 'won'); assert.equal(room.G.won, null);
  const two = setup(4, 5); two.room.start('buzz', { rounds: 3, turns: 1 }); two.go(); while (two.room.G.ask === 'p0') { two.room.act('p0', two.room.tok, { none: 1 }); two.room.advance(); } const gone = two.room.G.ask; two.room.players.find(p => p.id === gone).on = false; two.room.tick(); assert.equal(two.room.G.ask, 'p0');
});

test('the questions to read out and the guesses about ourselves are written in both languages', () => {
  assert.equal(ALOUD.length, 120); for (const [q, a] of ALOUD) assert.ok(q.length === 2 && a.length === 2 && /[?؟]$/.test(q[0]) && /؟$/.test(q[1]) && /[؀-ۿ]/.test(q[1]) && a[0] && a[1] && q[0].length < 110, q[0]); assert.equal(new Set(ALOUD.map(x => x[0][0])).size, 120);
  assert.equal(COUNT.length, 50); assert.equal(new Set(COUNT.map(x => x[0])).size, 50);
});
