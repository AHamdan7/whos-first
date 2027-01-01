// Mini golf: every hole can be done at par (tools/golf/check.mjs found the ways in ways.json), the line tells the truth, and a made-up person gets round.
import '../load.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { noPen, world } from '../help/play.mjs';
const { course, HOLES, MOST } = await import('../../src/rules/courses/golf.js'), { Greens } = await import('../../src/games/golf/World.ts'), { stroke } = await import('../../tools/golf/check.mjs'), { inside } = await import('../../src/games/golf/green.ts');
const WAYS = JSON.parse(readFileSync(new URL('../../tools/golf/ways.json', import.meta.url), 'utf8'));
/** A game that begins with this hole. */
const on = (i, more = {}) => { const r = world(Greens, course, more); r.play.seed.h[0] = i; r.g.open(0, 0); return r; };

test('every hole can be done at par or better', () => {
  for (const h of HOLES) { let [x, y] = h.tee, n = 0, g; for (const [a, p, ms] of WAYS[h.id]) { g = stroke(h, x, y, a, p, ms); n += g.state === 'wet' ? 2 : 1; if (g.state !== 'wet') { x = g.x; y = g.y; } } assert.equal(g.state, 'in', h.id); assert.ok(n <= h.par, `${h.id}: ${n}`); assert.ok(inside(h.edge, ...h.tee) && inside(h.edge, ...h.cup)); }
});
test('the ball goes exactly where the line said', () => {
  for (let i = 0; i < 9; i++) for (let k = 0; k < 8; k++) {
    const { g, said } = on(i, { seed: 3 + k, easy: k % 2 === 1 }), a = k * .785 + .2; g.down(200, 400, 0); g.move(200 + Math.cos(a) * (40 + k * 14), 400 + Math.sin(a) * (40 + k * 14), 30); const line = [...g.guide]; assert.ok(line.length >= 2, `${i} ${k}`); g.up(40); assert.equal(g.phase, 'roll'); const went = []; for (let s = 0; s < 400 && g.phase === 'roll'; s++) { said.ms = (said.ms ?? 0) + 1000 / 120; g.run(1 / 120); went.push([g.green.x, g.green.y]); }
    for (let j = 0; j < Math.min(line.length, 12); j += 2) { const off = Math.min(...went.map(([x, y]) => Math.hypot(x - line[j], y - line[j + 1]))); assert.ok(off < .5, `hole ${i}, ${k}: ${off.toFixed(2)} away at ${j / 2}`); }
  }
});
test('a small pull does nothing, and a full one is never too much for a wall', () => {
  const { g, play } = on(3); g.down(200, 400, 0); g.move(206, 404, 10); g.up(20); assert.equal(g.phase, 'ready'); g.down(200, 400, 0); g.move(200, 520, 10); g.move(203, 404, 20); g.up(30); assert.equal(g.phase, 'ready'); assert.equal(play.list.length, 0);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 24; k++) { const s = stroke(HOLES[i], ...HOLES[i].tee, k / 24 * 6.283, 1, k * 400); assert.ok(inside(HOLES[i].edge, s.x, s.y)); }
});
test('water costs one more, and the ball goes back', () => {
  const { g, play, said, wait } = on(5); g.putt(-Math.PI / 2, .6); wait(6, () => g.phase === 'wet'); assert.equal(play.list.at(-1), 2); assert.equal(course.at(play.list, 3).n, 2); wait(2, () => g.phase === 'ready'); assert.deepEqual([g.green.x, g.green.y], HOLES[5].tee); assert.ok(said.feels.includes('splash'));
});
test('a pause keeps the ball where it lay', () => {
  const { g, play, wait } = on(0); g.putt(-Math.PI / 2, .3); wait(8, () => g.phase === 'ready'); const at = [g.green.x, g.green.y], again = new Greens(play); assert.ok(Math.hypot(again.green.x - at[0], again.green.y - at[1]) < .1); assert.equal(again.n, 1);
});
test('eight is the most, and then it’s the next hole; whoever plays badly still gets round', () => {
  for (const holes of [3, 6]) for (let seed = 1; seed < 5; seed++) {
    const { g, play, said, rnd, wait } = world(Greens, course, { seed, cfg: { holes } }), pen = noPen(); let n = 0; while (!play.done && n++ < 200) { wait(5, () => g.phase === 'ready'); g.putt(rnd() * 6.28, .2 + rnd() * .8); wait(18, () => g.phase !== 'roll'); g.draw(pen); } assert.ok(play.done); wait(3); const s = course.at(play.list, holes); assert.equal(s.took.length, holes); assert.ok(s.took.every(v => v >= 1 && v <= MOST)); assert.equal(course.add(play.list, { holes }), s.took.reduce((a, b) => a + b)); assert.ok(said.at.every(a => a.length === 4 && a.every(Number.isInteger))); assert.equal(g.phase, 'rest');
  }
});
test('the longest putt is shown again, and every scene can be drawn', () => {
  const { g, play, said, wait } = on(0); g.putt(WAYS.cedar[0][0], WAYS.cedar[0][1]); for (const w of WAYS.cedar.slice(1)) { wait(9, () => g.phase === 'ready'); g.putt(w[0], w[1]); } wait(9, () => g.phase === 'in'); const path = said.paths.at(-1); assert.ok(path && JSON.stringify(path).length < 24000); const r = new Greens({ ...play, done: true, locked: true, list: [], hud() {}, feel() {} }); r.size(390, 844, { x: 0, y: 190, w: 390, h: 470 }); r.watch(path); for (let i = 0; i < 400; i++) { r.run(1 / 60); if (i % 20 === 0) r.draw(noPen()); } assert.ok(Math.hypot(r.green.x - 30, r.green.y - 14) < 2.5);
  for (let i = 0; i < 9; i++) for (const [w, h] of [[320, 568], [1280, 800]]) { const s = on(i); s.g.size(w, h, { x: 0, y: 200, w, h: h - 290 }); s.play.others = [{ id: 'a', at: [0, 300, 400, 1] }, { id: 'b', at: [1, 300, 400, 1] }]; s.wait(1); s.g.down(100, 300, 0); s.g.move(120, 380, 10); s.g.draw(noPen()); }
});
test('leaving early can’t win, and being ahead isn’t having played less', () => {
  const g = { seed: { h: [0, 3, 6] }, cfg: { holes: 3 } }, cfg = g.cfg; assert.equal(course.unfinished(5, 4, cfg, [1, 0, 0, 2]), 3 + 16); assert.equal(course.unfinished(0, 0, cfg), 24); assert.equal(course.unfinished(7, 7, cfg, [3, 0, 0, 0]), 7);
  const one = course.so(3, 3, [1, 0, 0, 0], g), all = course.so(6, 6, true, g); assert.ok(all.worth > one.worth); assert.equal(one.show, '\u200e+1'); assert.equal(all.show, '\u200e−1'); assert.deepEqual(one.at, [2, 3]);
});
test('nobody finished a hole: nobody gets points', async () => { const { Room } = await import('../../src/rules/room.js'), room = new Room({ hostId: 'a', now: () => 1e6 }); for (const id of 'abc') room.join({ id, name: id, av: 1 }); room.start('golf'); room.advance(); for (const id of 'abc') room.act(id, room.tok, { sc: 1, n: 1 }); room.finishGame(); assert.equal(room.night.length, 0); assert.deepEqual(room.last.win, []); });
