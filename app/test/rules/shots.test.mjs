// The rules every sport shares, tried on whichever sports can be played.
import '../load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../src/rules/room.js';
import { sport, MOST } from '../../src/rules/shots.js';
import { GAMES } from '../../src/rules/games.js';
import { course as archery } from '../../src/rules/courses/archery.js';
import { rng } from '../../src/rules/util.js';
const { Recorder, Reel, isPath, DT } = await import('../../src/stage/path.ts');
const setup = (n, id = 'archery', cfg = {}, seed = 1) => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t, rnd: rng(seed) }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i, av: i + 1 }); room.start(id, cfg); while (['who', 'intro'].includes(room.step)) room.advance(); const beat = () => room.on.forEach(i => room.seen[i] = c.t);
  return { c, room, pass(ms) { for (const end = c.t + ms; c.t < end;) { c.t = Math.min(end, c.t + 250); beat(); room.tick(); } } }; };
const path = { dt: 66, p: { ball: { f: 0, v: [0, 0, 0, 1, 1, 1] } } };

test('totals only go up; a lost message mends itself; a late one changes nothing', () => {
  const { room } = setup(3), t = room.tok; assert.ok(room.act('p1', t, { sc: 90, n: 1 })); assert.ok(room.act('p1', t, { sc: 270, n: 3 }), 'two lost on the way'); assert.ok(!room.act('p1', t, { sc: 180, n: 2 })); assert.deepEqual([room.G.p.p1.sc, room.G.p.p1.n], [270, 3]);
  for (const bad of [{ sc: -1, n: 9 }, { sc: 607, n: 9 }, { sc: 1.5, n: 9 }, { sc: 'x', n: 9 }, { sc: 300 }, { sc: 300, n: 'x' }, { end: 9999, n: 9 }, {}]) assert.ok(!room.act('p1', t, bad), JSON.stringify(bad)); assert.equal(room.G.p.p1.sc, 270);
  assert.ok(room.act('p1', t, { end: 400, n: 6, best: 100 })); assert.ok(!room.act('p1', t, { sc: 500, n: 7 }), 'nothing after the end');
});
test('scores go out once a second at most, whoever sends what', () => {
  const { room, pass } = setup(15), t = room.tok; let n = 0; const touch = room.touch.bind(room); room.touch = () => { n++; touch(); }; pass(3500); n = 0;
  for (let s = 1; s <= 10; s++) for (let k = 0; k < 4; k++) { for (let i = 1; i < 15; i++) room.act('p' + i, t, { sc: s * 10 + k, n: s * 4 + k }); pass(250); } assert.ok(n >= 9 && n <= 11, n + ' times in ten seconds'); assert.equal(Object.values(room.pub().g.p).filter(p => p.n === 43).length, 14);
});
test('the best shot: the first of equals, its way only from whoever made it, and never too long', () => {
  const { room } = setup(4), t = room.tok; room.act('p1', t, { end: 300, n: 6, best: 90 }); assert.ok(!room.act('p2', t, { path }), 'not theirs'); room.act('p2', t, { end: 500, n: 6, best: 90 }); assert.equal(room.G.best.id, 'p1', 'the earlier one'); assert.ok(room.act('p1', t, { path })); assert.ok(!room.pub().g.path, 'kept back until it’s shown');
  room.act('p3', t, { end: 200, n: 6, best: 101 }); assert.equal(room.G.best.id, 'p3'); assert.equal(room.G.path, null); room.act('p3', t, { path: { dt: 66, p: { b: { f: 0, v: Array(MOST).fill(1) } } } }); assert.equal(room.G.path, null, 'too long'); assert.equal(room.pub().g.best.got, -1);
  room.act('p0', t, { end: 0, n: 6, best: 0 }); room.advance(); assert.equal(room.step, 'best'); room.advance(); assert.equal(room.phase, 'board'); assert.ok(room.players.find(p => p.id === 'p2').pts === 50, 'the highest score gets the most');
});
test('its way may arrive after the step has changed, and is still shown', () => { const { room, c } = setup(2); room.act('p1', room.tok, { end: 300, n: 6, best: 90 }); room.act('p0', room.tok, { end: 100, n: 6, best: 20 }); room.advance(); assert.equal(room.step, 'best'); const left = room.endAt - c.t; assert.ok(left < 3000); room.act('p1', room.tok, { path }); assert.deepEqual(room.pub().g.path, path); assert.ok(room.endAt - c.t > 5000, 'and there’s time to watch it'); });
test('nobody hit anything: no best shot, straight to the results', () => { const { room } = setup(2); for (const p of ['p0', 'p1']) room.act(p, room.tok, { end: 0, n: 6, best: 0 }); room.advance(); assert.equal(room.phase, 'board'); });
test('a score counts without a best shot to show, and when the master ends it early', () => {
  const a = setup(3); a.room.act('p1', a.room.tok, { end: 300, n: 6, best: 0 }); a.room.act('p2', a.room.tok, { sc: 150, n: 3 }); a.room.advance(); assert.equal(a.room.phase, 'board'); assert.deepEqual(a.room.players.map(p => p.pts), [0, 50, 25]); assert.equal(a.room.night.length, 1);
  const b = setup(2); b.room.act('p1', b.room.tok, { sc: 90, n: 1 }); b.room.finishGame(); assert.deepEqual(b.room.players.map(p => p.pts), [0, 50]); const c = setup(2); c.room.finishGame(); assert.equal(c.room.night.length, 0, 'begun by mistake: nothing to count');
});
test('everyone done: it moves on by itself, and out of time does too', () => { const a = setup(2); a.pass(4000); for (const p of ['p0', 'p1']) a.room.act(p, a.room.tok, { end: 50, n: 6, best: 50 }); a.pass(1800); assert.equal(a.room.step, 'best'); const b = setup(2); b.room.act('p1', b.room.tok, { sc: 60, n: 2 }); b.pass((archery.secs + 6) * 1000); assert.notEqual(b.room.step, 'play'); });
test('a pause moves the start on, so what moves by itself is where it was; more time doesn’t', () => {
  const { room, pass, c } = setup(2); pass(10000); const s = room.G.start, gone = c.t - s; room.pause(); c.t += 30000; room.pause(); pass(500); assert.ok(Math.abs(c.t - room.G.start - gone - 500) < 300, 'the same moment as before'); const s2 = room.G.start; room.more?.(30000); pass(1000); assert.ok(Math.abs(room.G.start - s2) < 300);
});
test('joining late: with a minute left you’re in, later you watch', () => { const a = setup(2); a.room.join({ id: 'l', name: 'L', av: 9 }); assert.ok(a.room.enter('l')); a.room.act('l', a.room.tok, { sc: 50, n: 1 }); assert.equal(a.room.G.p.l.sc, 50); const b = setup(2); b.pass((archery.secs - 40) * 1000); b.room.join({ id: 'l', name: 'L', av: 9 }); assert.ok(!b.room.enter('l')); });
test('fewest wins: points from how far off the best, and stopping early never helps', () => {
  const golf = sport({ id: 'x', secs: 60, max: 72, lower: true, seed: () => 1, add: l => l.reduce((a, b) => a + b, 0), unfinished: (sc, n) => sc + (9 - n) * 8 }), G = Object.assign(golf.init({}, { rnd: Math.random }), { sit: [], step: 'play', pts: {} }), env = { now: 0, on: ['a', 'b', 'c', 'd'], added: 0, left: 1, stat() {} }; golf.enter(G, 'play', env);
  golf.act(G, 'a', { end: 20, n: 9, best: 8 }, env); golf.act(G, 'b', { end: 30, n: 9, best: 5 }, env); golf.act(G, 'c', { sc: 2, n: 1 }, env); golf.act(G, 'd', { end: 2, n: 1, best: 8, cut: 1 }, env); golf.enter(G, 'best', env); assert.deepEqual(G.sum, { a: 20, b: 30, c: 66, d: 66 }); assert.ok(G.pts.a === 100 && G.pts.b < 100 && G.pts.b > 70 && (G.pts.c ?? 0) < 20 && G.pts.c === G.pts.d);
});
test('pretend players play every sport to the end, and never have the best shot', () => {
  for (const id in GAMES) if (GAMES[id].quiet && id !== 'odd') for (let s = 1; s < 6; s++) { const { room, pass } = setup(4, id, {}, s), bots = ['p1', 'p2', 'p3']; for (let n = 0; n < 1600 && room.step === 'play'; n++) { pass(250); for (const b of bots) { if (room.step !== 'play') break; const a = room.logic.bot(room.G, b, room.env); if (a) assert.ok(room.act(b, room.tok, a), id + JSON.stringify(a)); } } assert.ok(bots.every(b => room.G?.p?.[b]?.n > 3 || room.phase === 'board'), id); assert.ok(!room.G?.best, id); }
});

test('a recorded shot comes back as it was, and ten tumbling pins fit', () => {
  const r = new Recorder(), rnd = rng(3), pins = Array.from({ length: 10 }, (_, i) => ({ x: i * 30, y: 0, z: 1800 + i * 20, a: 0, vx: (rnd() - .5) * 60, vz: rnd() * 90, va: (rnd() - .5) * 300, from: 60 + rnd() * 30 })), real = []; const at = t => Object.fromEntries([['ball', [Math.sin(t) * 30, 11, t * 700]], ...pins.map((p, i) => { const s = Math.min(1.8, Math.max(0, t - p.from / 30)); return ['p' + i, [p.x + p.vx * s * (2 - s / 2), 0, p.z + p.vz * s * (2 - s / 2), p.va * s, Math.min(900, s * 900)]]; })]);
  for (let i = 0; i < 6 * 120; i++) { const t = i / 120; r.tick(1 / 120, () => { real.push(at(t)); return at(t); }); } const p = r.end(), size = JSON.stringify(p).length; assert.ok(p && size < 24000, `${size} letters`); assert.ok(isPath(JSON.parse(JSON.stringify(p))));
  const reel = new Reel(p); assert.ok(reel.ms > 4000); real.forEach((q, i) => { for (const k in q) { const g = reel.at(k, i * DT); q[k].forEach((v, j) => assert.ok(Math.abs(g[j] - v) <= 1, `${k} at ${i}: ${g[j]} and ${v}`)); } });
});
test('a race of Bounce in a room: the quickest wins with fifty points, whoever didn’t get there has some, and pretend players race too', () => {
  const race = { mode: 'race', race: 8 }, { room } = setup(4, 'bounce', race), t = room.tok; for (const [p, a] of [['p0', { end: 100000 - 700, n: 12, best: 900000 - 700 }], ['p1', { end: 100000 - 702, n: 9, best: 900000 - 702 }], ['p2', { end: 5, n: 20, best: 5000, cut: 1 }]]) assert.ok(room.act(p, t, a), p); assert.ok(!room.act('p3', t, { sc: 100001, n: 3 })); room.act('p3', t, { end: 0, n: 3, best: 0 }); assert.equal(room.G.best.id, 'p0'); room.advance(); room.finishGame(); const g = room.night.at(-1); assert.deepEqual(g.win, ['p0']); assert.equal(g.gain.p0, 50); assert.ok(g.gain.p1 >= 49 && g.gain.p2 > 10 && g.gain.p2 < g.gain.p1); assert.ok(!g.gain.p3);
  for (let s = 1; s < 5; s++) { const { room, pass } = setup(4, 'bounce', race, s); let top = false; for (let n = 0; n < 900 && room.step === 'play'; n++) { pass(250); for (const b of ['p1', 'p2', 'p3']) { const a = room.step === 'play' && room.logic.bot(room.G, b, room.env); if (a) { assert.ok(room.act(b, room.tok, a), JSON.stringify(a)); top ||= a.end > 90000; } } } assert.ok(top, 'somebody got to the top'); assert.ok(Object.keys(room.night.at(-1)?.gain ?? room.G?.sum ?? {}).length); }
});

test('after a pause, or a phone that slept, every phone is told the right time at once, and not at the next tick', () => {
  for (const id of ['archery', 'hoops', 'bounce', 'golf']) for (const how of ['pause', 'sleep', 'carry', 'load']) {
    const { c, room, pass } = setup(3, id), left = r => { const g = r.pub().g; return g.start + g.secs * 1000 - c.t; }; pass(20000); const was = left(room); let now = room;
    if (how === 'pause') { room.pause(); c.t += 90000; room.pause(); } else if (how === 'sleep') { c.t += 90000; room.slept(90000); } else if (how === 'carry') { const p = room.parts(); c.t += 90000; now = Room.carry(p, 'p1', { now: () => c.t, rnd: rng(2) }, { ms: 90000 }); } else { const d = room.dump(); c.t += 90000; now = Room.load(d, { now: () => c.t, rnd: rng(2) }); }
    assert.ok(Math.abs(left(now) - was) < 400, `${id}, ${how}: ${left(now)} for ${was}`);
  }
});
test('a race of Bounce with a phone that has an older copy of the app: its stars don’t win it', () => {
  const { room } = setup(3, 'bounce', { mode: 'race', race: 8 }), t = room.tok; assert.ok(room.act('p0', t, { end: 100000 - 700, n: 9, best: 900000 - 700 })); assert.ok(room.act('p1', t, { sc: 14, n: 1 })); assert.equal(room.G.p.p1.sc, 7); assert.ok(room.act('p1', t, { end: 14, n: 2, best: 14 })); room.act('p2', t, { end: 3, n: 2, best: 3000, cut: 1 });
  for (let i = 0; i < 9 && room.phase === 'game'; i++) room.advance(); const s = Object.fromEntries(room.night.at(-1).list?.map?.(x => [x.id, x.s]) ?? room.players.map(p => [p.id, p.pts])); assert.ok(s.p0 > s.p1 && s.p1 > s.p2, JSON.stringify(s));
});
