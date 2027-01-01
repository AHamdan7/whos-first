// Archery, played by made-up people a thousand times.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { near, noPen, world } from '../help/play.mjs';
const { course } = await import('../../src/rules/courses/archery.js'), { Range, RING, R, worth, WIND, SPEED } = await import('../../src/games/archery/World.ts');

/** Six arrows by somebody. `miss`: how well they see the middle, in rings. `wind`: how much of it they allow for. `wait`: when they let go, in seconds. `calm`: they wait for the moment the sight is this close, in rings. */
export function round(seed, { miss, wind, wait, calm, easy = false }) {
  const { g, play, said, rnd, wait: pass } = world(Range, course, { seed, easy });
  while (!play.done) {
    g.down(200, 600); const far = course.far[play.list.length >> 1], T = (far - .6) / SPEED, push = play.seed.w[play.list.length] * WIND * T * T / 2, secs = wait(rnd); pass(secs);
    const goal = [-push * wind(rnd) + near(rnd) * miss * RING, near(rnd) * miss * RING], k = (easy ? .75 : 1) / g.zoom; g.move(200 + (goal[0] - g.ax) / k, 600 - (goal[1] - g.ay) / k); if (calm) pass(2.5, () => Math.hypot(g.sight.x - goal[0], g.sight.y - goal[1]) < RING * calm); else pass(.05); g.up(); pass(4);
  }
  return { sc: course.show(course.add(play.list)), said };
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length, many = (n, who) => Array.from({ length: n }, (_, i) => round(i + 1, who).sc);
const NEW = { miss: 1.7, wind: r => r() < .6 ? 0 : r() * 1.4, wait: r => .5 + r() * 5 }, GOOD = { miss: .55, wind: r => .8 + r() * .4, wait: r => 1 + r() * .5, calm: 1.1 };

test('a beginner gets about 32, a careful player about 52, and easier aim helps a little', () => {
  const a = many(1000, NEW), b = many(1000, GOOD), c = many(300, { ...NEW, easy: true }); console.log('beginner', mean(a).toFixed(1), 'careful', mean(b).toFixed(1), 'best', Math.max(...b), 'easier', mean(c).toFixed(1));
  assert.ok(mean(a) > 26 && mean(a) < 36, String(mean(a))); assert.ok(mean(b) > 48 && mean(b) < 55, String(mean(b))); assert.ok(Math.max(...b) <= 60); assert.ok(mean(c) > mean(a) && mean(c) < mean(b));
});
test('ten for the middle, one at the edge, nothing outside', () => { assert.deepEqual([0, RING * .6, RING * 1.5, R - .001, R + .001].map(worth), [101, 100, 90, 10, 0]); });
test('no wind and a steady hand: it goes where it was aimed; the wind pushes it its own way', () => {
  for (const w of [-5, 0, 5]) { const { g, play, wait } = world(Range, course); play.seed.w = Array(6).fill(w); play.list = [0, 0, 0, 0]; g.loose(0, 0, 1); wait(2); const s = g.stuck.at(-1); assert.ok(w ? Math.sign(s.x) === Math.sign(w) && Math.abs(s.x) > RING * 4 : Math.abs(s.x) < .003, String(s.x)); assert.ok(Math.abs(s.y - 1.35) < .01); }
});
test('the best arrow is shown again exactly, on every phone', () => {
  const { said } = round(5, GOOD); said.paths.forEach((p, i) => { assert.ok(JSON.stringify(p).length < 300); const b = world(Range, course, { seed: 5 }); b.g.watch(JSON.parse(JSON.stringify(p))); b.wait(6.4); assert.equal(b.g.phase, 'rest'); const s = b.g.stuck.at(-1); if (said.shots[i]) assert.ok(Math.abs(worth(Math.hypot(s.x, s.y - 1.35)) - said.shots[i]) <= 10, `${s.v} and ${said.shots[i]}`); });
});
test('a short pull is let down again, and no arrow is lost; nothing odd is ever drawn', () => {
  const { g, play, wait } = world(Range, course), pen = noPen(); g.down(1, 1); wait(.1); g.up(); assert.equal(g.phase, 'ready'); g.down(1, 1); wait(2); g.move(10, 840); g.up(); assert.equal(g.phase, 'ready'); assert.equal(play.list.length, 0);
  for (let i = 0; i < 6; i++) { g.down(200, 500); wait(1.5, () => { g.draw(pen); }); g.up(); wait(3.5, () => { g.draw(pen); }); } assert.equal(play.list.length, 6); assert.ok(pen.n > 1000);
});
