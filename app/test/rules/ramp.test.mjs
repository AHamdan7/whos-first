// Ramp Roll, played by made-up people a thousand times.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { noPen, world } from '../help/play.mjs';
import { nine, WHO } from '../help/ramp.mjs';
const { Ball, HOLES, LIP, place, R, RINGS, START, WIDE } = await import('../../src/games/ramp/roll.ts'), { Fair } = await import('../../src/games/ramp/World.ts'), { course } = await import('../../src/rules/courses/ramp.js');
const mean = l => l.reduce((a, b) => a + b, 0) / l.length, many = (n, q, o) => mean(Array.from({ length: n }, (_, i) => nine(i + 1, q, o).total)), rng = (s => () => (s = s * 48271 % 2147483647) / 2147483647);

test('a beginner gets 180 to 260, a good player 380 to 520, and going for the hundreds every time isn’t the best plan', () => {
  const mixed = n => [40, 50, 40, 50, 100, 40, 50, 100, 50][n], a = many(350, WHO.first, { goal: mixed }), b = many(350, WHO.good, { goal: 50 }), c = many(200, WHO.good, { goal: 100 }), d = many(100, WHO.good, { goal: 40 }), e = many(150, WHO.first, { goal: mixed, easy: true }); console.log('beginner', a | 0, 'with easier aim', e | 0, 'good: at the 50s', b | 0, 'at the 100s', c | 0, 'at the 40s', d | 0);
  assert.ok(a >= 180 && a <= 260, String(a)); assert.ok(b >= 380 && b <= 520, String(b)); assert.ok(c < b - 15, `${c} and ${b}`); assert.ok(e > a + 8, String(e));
});
test('five thousand balls: each ends within five seconds, in the hole it’s scored for, and never outside the board', () => {
  const r = rng(11), n = {}; let long = 0; for (let i = 0; i < 5000; i++) {
    const b = new Ball((r() - .5) * .9, r() * 1.35 - .1, i); while (b.at !== 'in' && b.at !== 'back') { b.step(); assert.ok(b.t < 5, `still going: ${b.u} ${b.v}`); if (b.at === 'board') assert.ok(Math.abs(b.u) <= WIDE && b.v > 0 && b.v < 1.2 && b.h > -R && b.h < .7, `${b.u} ${b.v} ${b.h}`); }
    long = Math.max(long, b.t); n[b.worth] = (n[b.worth] ?? 0) + 1; if (b.at === 'in' && b.worth > 10) { const q = HOLES.find(h => Math.hypot(b.u - h.u, b.v - h.v) < h.r); assert.equal(q?.worth, b.worth); } else if (b.at === 'in') assert.ok(b.v < .1); else assert.ok(Math.abs(b.z - START) < .01);
  } console.log('longest', long.toFixed(1), JSON.stringify(n)); for (const k of [0, 10, 20, 30, 40, 50, 100]) assert.ok(n[k] > 40, `${k}: ${n[k]}`);
});
test('a ball meant for a ring lands in it, and a weak one comes back', () => {
  for (const [u, v, w] of [[0, .5, 40], [0, .84, 50], [.29, .92, 100], [-.29, .92, 100], [0, .05, 10]]) assert.equal(new Ball(u, v, 1).end().worth, w); const b = new Ball(0, -.08, 1).end(); assert.equal(b.at, 'back'); assert.equal(b.worth, 0);
  const far = new Ball(0, .5, 1); while (far.at === 'lane') far.step(); assert.ok(far.z >= LIP && far.y > .2); const [, y, z] = place(0, RINGS[3].v); assert.ok(y > .4 && z > LIP);
});
test('one that rolls back can be thrown again, once; then it’s lost', () => {
  const { g, said, play, wait } = world(Fair, course); wait(.5); g.throw(0, -.1); wait(4, () => g.phase === 'ready'); assert.equal(play.list.length, 0); assert.equal(said.hud.now, 'now.again'); g.throw(0, -.1); wait(4); assert.deepEqual(play.list, [0]); wait(1); assert.equal(g.phase, 'ready'); g.throw(0, -.1); wait(4, () => g.phase === 'ready'); assert.equal(said.hud.now, 'now.again', 'the next one has two tries again'); g.throw(0, .5); wait(4); assert.deepEqual(play.list, [0, 40]);
});
test('the ninth is gold and counts double; a thousand is the most', () => {
  const { g, play, wait } = world(Fair, course); for (let i = 0; i < 9; i++) { wait(3, () => g.phase === 'ready' && g.up_ > .9); assert.equal(g.gold, i === 8); g.throw(.29, .92); wait(4, () => g.phase === 'rest'); } assert.deepEqual(play.list, [100, 100, 100, 100, 100, 100, 100, 100, 200]); assert.equal(course.add(play.list), course.max); assert.ok(play.done);
});
test('the best ball is shown again and falls where it fell; nothing odd is ever drawn', () => {
  const { said } = nine(5, WHO.good, { goal: 50 }), i = said.ranks.indexOf(Math.max(...said.ranks)), path = JSON.parse(JSON.stringify(said.paths[i])); assert.ok(JSON.stringify(path).length < 900, String(JSON.stringify(path).length)); const b = world(Fair, course, { seed: 5 }), pen = noPen(); b.g.watch(path); b.wait(5.5, () => b.g.draw(pen)); const q = HOLES[path.p.what.v[0]], o = b.g.show; assert.ok(Math.hypot(o.u - q.u, o.v - q.v) < q.r + .02, `${o.u} ${o.v}`); assert.equal(o.gone, 1);
  assert.ok(Math.max(...said.ranks) % 100 < 9); const two = world(Fair, course); for (let k = 0; k < 3; k++) { two.g.throw((k - 1) * .25, .3 + k * .3); two.wait(3.5, () => two.g.draw(pen)); } assert.equal(two.play.list.length, 3); assert.ok(pen.n > 2000);
});
test('a tap or a pull down rolls nothing, and a ball on its way at the end still counts', () => {
  const { g, play, wait } = world(Fair, course); wait(.5); g.down(195, 650, 0); g.up(60); g.down(195, 650, 100); g.move(195, 720, 150); g.up(160); assert.equal(g.phase, 'ready'); g.throw(0, .5); play.locked = true; assert.ok(g.busy); wait(3); assert.ok(!g.busy); assert.deepEqual(play.list, [40]); g.down(195, 650, 9000); g.move(195, 500, 9050); g.up(9060); assert.equal(g.phase, 'ready');
});
