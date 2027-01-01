// Basketball, played by made-up people a thousand times.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { minute, WHO } from '../help/hoops.mjs';
import { noPen, world } from '../help/play.mjs';
const { Net, needs, R, RING, RY, RZ, Shot } = await import('../../src/games/hoops/ball.ts'), { Court } = await import('../../src/games/hoops/World.ts'), { course } = await import('../../src/rules/courses/hoops.js');
const mid = l => l.sort((a, b) => a - b)[l.length >> 1], many = (n, q, o) => mid(Array.from({ length: n }, (_, i) => minute(i + 1, q, o).total));
const go = (b, hx = 0, hv = 0, dt = 1 / 120, fine = 5) => { for (let t = 0; !b.over && t < 9; t += dt) b.step(dt, hx + hv * t, hv, fine); return b; };

test('a beginner gets 12 to 25, somebody good 50 to 80, and easier aim helps a beginner', () => {
  const a = many(350, WHO.first), u = many(300, WHO.usual), b = many(350, WHO.good), c = many(120, WHO.first, { easy: true }); console.log('beginner', a, 'usual', u, 'good', b, 'beginner with easier aim', c);
  assert.ok(a >= 12 && a <= 25, String(a)); assert.ok(u > a + 8 && u < b, String(u)); assert.ok(b >= 50 && b <= 82, String(b)); assert.ok(c > a + 8 && c < b, String(c));
});
test('there’s no trick: flicking as hard as you can, or always straight up, doesn’t do it', () => {
  const wild = many(40, { side: .03, hard: .02, every: .9, lead: 1, odd: 1.6 }), straight = minute(3, { side: 0, hard: .1, every: 1.2, lead: 0, straight: true }), late = straight.shots.slice(-20); assert.ok(wild < 30, `as hard as can be: ${wild}`); assert.ok(late.filter(v => v).length < late.length * .6, `always straight up: ${late}`);
});
test('a good throw goes in cleanly, a wide or short one doesn’t, and it only counts on the way down, once', () => {
  const a = go(new Shot(0, needs(0).v, 0, false, 0)); assert.ok(a.in && !a.touched && a.vy < 0); assert.ok(!go(new Shot(.5, needs(.5).v, 0, false, 0)).in); assert.ok(!go(new Shot(0, needs(0).v * .93, 0, false, 0)).in);
  const up = new Shot(0, 9, 0, false, 0); up.x = 0; up.z = RZ; up.y = RY - .4; up.vx = up.vz = 0; up.vy = 3.2; for (let t = 0; t < .3; t += 1 / 120) { up.step(1 / 120, 0, 0); assert.ok(!up.in, 'through it from below'); }
  const b = new Shot(0, needs(0).v, 0, false, 0); let n = 0; for (let t = 0; t < 4; t += 1 / 120) { b.step(1 / 120, 0, 0); n += b.heard.filter(h => h.k === 'net').length; b.heard.length = 0; } assert.equal(n, 1); assert.ok(b.y < 1);
});
test('five thousand throws agree with a slow, careful calculation, and every ball is settled in time', () => {
  let same = 0, seed = 5, long = 0; const r = () => (seed = seed * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 5000; i++) { const to = (r() - .5) * .9, v = needs(0).v * (.95 + r() * .1), hv = (r() - .5) * .8, a = go(new Shot(to, v, 0, false, 0), -hv * 1.1, hv), b = go(new Shot(to, v, 0, false, 0), -hv * 1.1, hv, 1 / 480, 10); same += a.in === b.in; long = Math.max(long, a.t); } console.log('agree', (same / 50).toFixed(1) + '%', 'longest', long.toFixed(1)); assert.ok(same > 4900, String(same)); assert.ok(long < 4);
});
test('two and three, one more when you’re hot, and all of it twice at the end', () => {
  assert.deepEqual([[false, 0, 5], [true, 0, 5], [true, 2, 5], [false, 3, 5], [true, 3, 5], [false, 0, 50], [true, 9, 55]].map(a => course.worth(...a)), [2, 3, 3, 3, 4, 4, 8]);
  const { g, said, play } = world(Court, course), shoot = () => { g.up_ = 1; g.usual = 0; g.throw(g.hx, 0); }; for (let i = 0; i < 4; i++) { shoot(); for (let k = 0; k < 90; k++) g.run(1 / 60); } assert.deepEqual(said.shots, [3, 3, 3, 4]); assert.ok(g.hot); g.up_ = 1; g.throw(2, 0); for (let k = 0; k < 120; k++) g.run(1 / 60); assert.equal(said.shots.at(-1), 0); assert.ok(!g.hot);
  play.list = [0, 3, 3, 3]; assert.ok(new Court(play).hot, 'still hot after a pause');
});
test('the hoop stands still for 15 seconds, then moves the same on every phone and never leaves the screen', () => {
  for (const seed of [{ d: 1, w: 110 }, { d: -1, w: 90 }]) { let far = 0, quick = 0; for (let t = 0; t < 63; t += .05) { const x = course.hoop(t, seed); if (t <= 15) assert.equal(x, 0); far = Math.max(far, Math.abs(x)); quick = Math.max(quick, Math.abs(course.hoop(t + .05, seed) - x) / .05); } assert.ok(far > .4 && far < .6, String(far)); assert.ok(quick < .75, String(quick)); }
});
test('the net moves when a ball goes through, and comes to rest again; nothing odd is ever drawn', () => {
  const n = new Net(), rest = Float32Array.from(n.p); for (let i = 0; i < 240; i++) n.step(1 / 60, 0, [], 0); const still = Float32Array.from(n.p), off = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0); assert.ok(off(rest, still) < .015, `it hangs still from the start: ${off(rest, still)}`);
  const b = { x: 0, y: RY + .1, z: RZ + .05 }; let most = 0; for (let i = 0; i < 40; i++) { b.y -= .03; n.step(1 / 60, 0, [b], 0); most = Math.max(most, off(n.p, still)); } assert.ok(most > .05, String(most)); for (let i = 0; i < 300; i++) n.step(1 / 60, 0, [], 0); assert.ok(off(n.p, still) < .02); assert.ok(RING > R * 2);
  const pen = noPen(); minute(9, WHO.good, { each: (g, t) => { if (t % .2 < 1 / 30) g.draw(pen); } }); assert.ok(pen.n > 5000);
});
test('the best basket is shown again as it was, with the hoop where it was', () => {
  const { said } = minute(4, WHO.good), i = said.ranks.indexOf(Math.max(...said.ranks.filter(Boolean))), path = JSON.parse(JSON.stringify(said.paths[i])); assert.ok(JSON.stringify(path).length < 1400, String(JSON.stringify(path).length)); const b = world(Court, course, { seed: 4 }), pen = noPen(); b.g.watch(path); let low = 9, down = false; b.wait(5.5, () => { b.g.draw(pen); const o = b.g.show; if (o.y < RY && Math.abs(o.z - RZ) < .2) down = true; low = Math.min(low, Math.hypot(o.x - b.g.hx, o.z - RZ) + Math.abs(o.y - RY)); }); assert.ok(down && low < RING, `it passes ${low.toFixed(2)} from the middle of the ring`);
});
test('a tap or a pull down shoots nothing, and a ball in the air at the end still counts', () => {
  const { g, said, play, wait } = world(Court, course); wait(.5); g.down(200, 600, 0); g.up(60); g.down(200, 600, 100); g.move(200, 700, 150); g.up(160); assert.equal(g.balls.length, 0); g.throw(0, 0); play.locked = true; assert.ok(g.busy); g.down(1, 1, 1); wait(2); assert.ok(!g.busy); assert.deepEqual(said.shots, [3]);
});
