// Cup Toss, played by made-up people a thousand times.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flick, go, WHO } from '../help/cups.mjs';
import { noPen, world } from '../help/play.mjs';
const { HAND, SHAPES, TALL, toHop, TOP, GLASS, Toss } = await import('../../src/games/cups/toss.ts'), { Garden } = await import('../../src/games/cups/World.ts'), { course } = await import('../../src/rules/courses/cups.js');
const mid = l => l.sort((a, b) => a - b)[l.length >> 1], many = (n, q, o) => { const r = Array.from({ length: n }, (_, i) => go(i + 1, q, o)), c = r.filter(x => x.cleared); return { cups: mid(r.map(x => x.cups)), sc: mid(r.map(x => x.total)), all: c.length / n, left: c.length ? 90 - mid(c.map(x => x.cleared)) : 0 }; };
const stand = n => SHAPES[n].map(([x, z], i) => ({ i, x, z, tx: x, tz: z, shake: 0 })), toss = (to, far, cups, dt = 1 / 120, fine = 4) => { const b = new Toss(to, far); while (!b.over) b.step(dt, cups, fine); return b; };
const into = (g, c, low) => { g.up_ = 1; g.throw(c.tx, c.tz, low); };

test('a beginner lands 4 to 6, somebody good clears the table with 15 to 30 seconds left, and easier aim helps', () => {
  const a = many(300, WHO.first), u = many(200, WHO.usual), b = many(300, WHO.good), e = many(100, WHO.first, { easy: true }), low = many(100, WHO.bouncer); console.log('beginner', a, 'usual', u, 'good', b, 'beginner with easier aim', e, 'always off the table', low);
  assert.ok(a.cups >= 4 && a.cups <= 6, String(a.cups)); assert.ok(u.cups > a.cups && u.sc < b.sc); assert.ok(b.all > .6 && b.left >= 15 && b.left <= 30, `${b.all} ${b.left}`); assert.ok(e.cups > a.cups && e.sc < b.sc); assert.ok(low.sc < b.sc * 1.6, 'a bounce isn’t simply better');
});
test('every glass can be hit, in every layout, straight in and off the table', () => {
  for (const n of [10, 6, 3]) for (const c of stand(n)) { const a = toss(c.x, c.z, stand(n)); assert.equal(a.cup?.i, c.i); assert.ok(!a.bounced); const far = toHop(c.z), b = toss(c.x * (far - HAND.z) / (c.z - HAND.z), far, stand(n)); assert.equal(b.cup?.i, c.i, `${n}: ${c.i} off the table`); assert.ok(b.bounced); }
  for (const c of stand(6)) for (const low of [false, true]) { const { g, said, wait } = world(Garden, course); g.lay(6, 63); wait(1); g.draw(noPen()); flick(g, c, { low, T: 0 }); wait(1.5); assert.equal(said.shots.length, 1); assert.equal(said.shots[0], low ? 20 : 10, `a finger to ${c.i}`); }
});
test('five thousand throws: what’s counted is the glass the ball is lying in, and every ball is settled in time', () => {
  let seed = 7, hit = 0, long = 0, same = 0; const r = () => (seed = seed * 48271 % 2147483647) / 2147483647, all = stand(10); for (let i = 0; i < 5000; i++) {
    const low = i % 2, far = low ? 1.02 + r() * .3 : 1.66 + r() * .44, to = (r() - .5) * .5, b = toss(to, far, all); long = Math.max(long, b.t); same += (toss(to, far, all, 1 / 480, 8).cup?.i ?? -1) === (b.cup?.i ?? -1); if (!b.cup) { assert.ok(!all.some(c => Math.hypot(b.x - c.x, b.z - c.z) < TOP - GLASS && b.y < TALL - .01), 'it’s in a glass, and wasn’t counted'); continue; } hit++; const c = b.cup;
    for (let t = 0; t < 1; t += 1 / 120) { b.step(1 / 120, []); assert.ok(Math.hypot(b.x - c.x, b.z - c.z) < TOP - GLASS && b.y > 0 && b.y < TALL + .03, `it left the glass: ${b.y}`); }
  } console.log('in', (hit / 50).toFixed(0) + '%', 'agree with a slow, careful calculation', (same / 50).toFixed(1) + '%', 'longest', long.toFixed(1)); assert.ok(hit > 800); assert.ok(same > 4500, String(same)); assert.ok(long < 2.6, String(long));
});
test('10, 15, 20 in a row; twice that off the table; and the clock when the last one goes', () => {
  assert.deepEqual([[0, false, 0], [1, false, 0], [2, false, 0], [7, false, 0], [0, true, 0], [2, true, 0], [3, false, 22]].map(a => course.worth(...a)), [10, 15, 20, 20, 20, 40, 130]);
  const { g, said, wait } = world(Garden, course); for (let i = 0; i < 10; i++) { into(g, g.cups[0], i === 1); wait(1.6); } assert.deepEqual(said.shots.slice(0, 9), [10, 30, 20, 20, 20, 20, 20, 20, 20]); assert.ok(said.shots[9] > 200 && (said.shots[9] - 20) % 5 === 0, String(said.shots[9])); wait(1); assert.equal(g.cups.length, 10); assert.equal(g.racks, 1);
  into(g, { tx: .33, tz: 1.6 }); wait(2); assert.equal(said.shots.at(-1), 0); assert.equal(g.row, 0);
});
test('they close up at six and at three, even when two go in at once', () => {
  const { g, said, wait } = world(Garden, course); for (let i = 0; i < 3; i++) { into(g, g.cups[0]); wait(1.6); } assert.equal(g.shape, 10); into(g, g.cups[2]); into(g, g.cups[5]); wait(3); assert.equal(said.shots.length, 5); assert.equal(g.cups.length, 5); assert.equal(g.shape, 6); for (const c of g.cups) assert.ok(Math.hypot(c.x - SHAPES[6][c.i][0], c.z - SHAPES[6][c.i][1]) < .01);
  while (g.cups.length > 3) { into(g, g.cups[0]); wait(2); } assert.equal(g.shape, 3); for (const c of g.cups) { into(g, c); } wait(4); assert.equal(g.cups.length, 10); assert.ok(said.shots.every(v => v > 0));
});
test('a pause brings back the glasses that were left, and no more', () => {
  const { g, play, wait, said } = world(Garden, course); for (let i = 0; i < 2; i++) { into(g, g.cups[3]); wait(1.5); } const was = g.cups.map(c => c.i); play.list = said.shots; const b = new Garden(play); assert.deepEqual(b.cups.map(c => c.i), was); assert.equal(b.row, 2); into(b, b.cups[0]); wait(0); for (let i = 0; i < 90; i++) b.run(1 / 60); play.list = [...said.shots]; for (let i = 0; i < 60; i++) b.run(1 / 60); into(b, b.cups[0]); for (let i = 0; i < 40; i++) b.run(1 / 60); const c = new Garden(play); assert.equal(c.cups.length, 6); assert.equal(c.shape, 6);
});
test('a tap or a pull down throws nothing, a ball in the air at the end still counts, and nothing odd is ever drawn', () => {
  const { g, said, play, wait } = world(Garden, course); wait(.5); g.down(200, 600, 0); g.up(60); g.down(200, 600, 100); g.move(200, 700, 150); g.up(160); assert.equal(g.balls.length, 0); into(g, g.cups[0]); play.locked = true; assert.ok(g.busy); wait(2); assert.ok(!g.busy); assert.deepEqual(said.shots, [10]);
  const pen = noPen(); go(9, WHO.good, { each: (g, t) => { if (t % .2 < 1 / 30) g.draw(pen); } }); assert.ok(pen.n > 4000, String(pen.n));
});
test('the best throw is shown again as it was: into the same glass', () => {
  const { said } = go(4, { ...WHO.good, low: .5 }), best = Math.max(...said.ranks.filter(Boolean)), i = said.ranks.indexOf(best); assert.ok(best > 10000, 'a bounce first of all'); const path = JSON.parse(JSON.stringify(said.paths[i])); assert.ok(JSON.stringify(path).length < 1600, String(JSON.stringify(path).length)); const b = world(Garden, course, { seed: 4 }), pen = noPen(); b.g.watch(path); const cup = b.g.cups.find(c => c.i === b.g.what[2]); let wet = 0, hop = 0; b.wait(6, () => { b.g.draw(pen); const o = b.g.show; if (o.wet) { wet++; assert.ok(Math.hypot(o.x - cup.x, o.z - cup.z) < TOP + .005); } if (o.mark.t < .1) hop++; }); assert.ok(wet > 10 && hop > 0, `${wet} ${hop}`);
});
