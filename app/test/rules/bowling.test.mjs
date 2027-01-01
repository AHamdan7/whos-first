// Bowling: the real scoring, and thousands of throws by made-up people.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { near, noPen, world } from '../help/play.mjs';
import { rng } from '../../src/rules/util.js';
const { course, sheet, turn } = await import('../../src/rules/courses/bowling.js'), { Alley } = await import('../../src/games/bowling/World.ts'), { END, lead, LANE, Roller, SPOTS, Throw, WALL } = await import('../../src/games/bowling/roll.ts');
const sc = (l, frames = 5) => course.add(l, { frames }), done = (l, frames = 5) => course.done(l, { frames }), ten = n => Array(n).fill(10);

test('the scoring is the real one', () => {
  for (const [l, frames, want, name] of [[ten(7), 5, 150, 'all strikes'], [ten(12), 10, 300, 'all strikes, ten frames'], [Array(11).fill(5), 5, 75, 'all spares of five'], [Array(21).fill(5), 10, 150, 'the same in ten'], [Array(10).fill(0), 5, 0, 'all gutters'], [[10, 7, 3, 9, 0, 10, 0, 8], 5, 20 + 19 + 9 + 18 + 8, 'strike then spare'], [[...Array(8).fill(0), 10, 10, 10], 5, 30, 'three strikes in the last frame'], [[...Array(8).fill(0), 7, 3, 5], 5, 15, 'a spare in the last frame'], [[...Array(8).fill(0), 10, 3, 4], 5, 17, 'a strike and an open pair in the last'], [[3, 4, 2, 5, 10, 8, 1, 6, 4, 10], 5, 7 + 7 + 19 + 9 + 20, 'a mixture'], [[10, 9, 1, 5, 5, 7, 2, 10, 10, 10, 9, 0, 8, 2, 9, 1, 10], 10, 187, 'a whole game']]) { assert.equal(sc(l, frames), want, name); assert.ok(done(l, frames), name + ' is finished'); assert.ok(!done(l.slice(0, -1), frames), name + ' isn’t before that'); }
  assert.equal(sc([...ten(3), ...Array(4).fill(0)]), 60);
});
test('the score never goes down, and the sheet only shows what’s certain', () => {
  const rnd = rng(4); for (let i = 0; i < 2000; i++) { const frames = i % 2 ? 5 : 10, l = []; let was = 0; while (!done(l, frames)) { const t = turn(l, frames); assert.ok(t.left > 0 && t.left <= 10 && t.frame < frames); l.push(Math.floor(rnd() * (t.left + 1))); const n = sc(l, frames); assert.ok(n >= was && n <= (frames === 5 ? 150 : 300)); was = n; } const s = sheet(l, frames); assert.equal(s.at(-1).sum, was); assert.ok(s.every(f => f.done)); }
  assert.equal(sheet([10])[0].sum, null); assert.equal(sheet([10, 3])[0].sum, null); assert.equal(sheet([10, 3, 4])[0].sum, 17); assert.equal(sheet([7, 3])[0].sum, null); assert.deepEqual(turn([10, 7]), { frame: 1, ball: 1, left: 3, fresh: false }); assert.equal(turn([...Array(8).fill(0), 10]).fresh, true); assert.equal(turn([...Array(8).fill(0), 10, 4]).left, 6); assert.equal(turn([...Array(8).fill(0), 3, 7]).fresh, true); assert.equal(turn([0]).left, 10);
});

/** One game. `err`: how far off they are at the pins, in metres. `good`: they know where to aim, and `curl` the ball. */
const goal = (pins, good) => { const l = pins.filter(Boolean); if (l.length === 10) return good ? .13 : 0; if (!good) return l.reduce((a, p) => a + p.x, 0) / l.length; let best = 0, at = 0; for (let x = -.5; x <= .5; x += .02) { const d = l.map(p => Math.abs(p.x - x)), q = d.filter(v => v < .15).length + (Math.min(...d) < .08 ? .5 : 0); if (q > best) { best = q; at = x; } } return at; };
const all = { longest: 0, n: 0 };
function game(seed, { err, good, curl = 0 }) {
  const rnd = rng(seed), list = []; let pins = SPOTS;
  while (!done(list)) {
    const full = pins.filter(Boolean).length === 10, side = full && curl ? -curl * (.85 + rnd() * .3) : near(rnd) * (good ? .1 : .35), speed = good ? 7.2 + near(rnd) * .4 : 5.5 + rnd() * 3.5, x = good ? 0 : near(rnd) * .05, to = goal(pins, good) + near(rnd) * err, T = new Throw(new Roller(x, lead(x, to, speed, side), speed, side), pins, false, rnd); while (T.step()); all.n++;
    all.longest = Math.max(all.longest, T.t - T.met); for (const f of T.tape) for (let i = 0; i < 10; i++) { const o = 5 + i * 5; if (f[o + 1] > -.5) assert.ok(Math.abs(f[o]) < WALL + .06 && f[o + 2] < END + .7 && f[o + 2] > 14, 'a pin left the alley'); } assert.ok(T.tape.every(f => f.every(Number.isFinite))); assert.ok(Math.abs(T.ball.x) < LANE + .15); assert.equal(T.left.filter(Boolean).length, pins.filter(Boolean).length - T.fell.length); list.push(T.fell.length); const t = turn(list); pins = !t || t.fresh ? SPOTS : T.left;
  }
  return list;
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
test('beginners get 55 to 80 of 150, careful players 95 to 120, and a curl beats a straight ball', () => {
  const n = 120, run = o => Array.from({ length: n }, (_, i) => game(i + 1, o)), strikes = g => { const f = g.flatMap(l => sheet(l)); return f.filter(x => x.strike).length / f.length; }, a = run({ err: .19 }), b = run({ err: .045, good: 1, curl: 2 }), c = run({ err: .05, good: 1 }), s = [a, b, c].map(g => mean(g.map(l => sc(l)))); console.log('beginner', s[0].toFixed(0), 'careful, curled', s[1].toFixed(0), 'careful, straight', s[2].toFixed(0), 'strikes', [a, b, c].map(g => Math.round(strikes(g) * 100) + '%').join(' '), 'longest', all.longest.toFixed(1), 'of', all.n);
  assert.ok(s[0] > 55 && s[0] < 80); assert.ok(s[1] > 95 && s[1] < 120); assert.ok(strikes(c) < .5, 'straight isn’t always a strike'); assert.ok(strikes(b) > strikes(c) + .1, 'a good curl often is'); assert.ok(all.longest < 6);
});
test('a child with easier aim never finds the gutter; without it, a wild ball does', () => {
  for (const easy of [true, false]) { let out = 0; for (let i = 0; i < 40; i++) { const { g, wait, play } = world(Alley, course, { seed: i, easy }); g.send(0, (i % 2 ? 1 : -1) * (.6 + i * .01), 6, 0); wait(12, () => g.phase !== 'roll'); out += !play.list[0]; assert.equal(play.list.length, 1); } assert.equal(out > 20, !easy, `${out} in the gutter`); }
});
test('a finger slides the ball and then sends it; a slow push does too, a short one doesn’t, and a bent one curls', () => {
  const { g, play, wait, said } = world(Alley, course), flick = (dx, bend = 0, ms = 130, far = 260) => { g.down(195, 600, 0); for (let i = 1; i <= 8; i++) g.move(195 + dx * i / 8 + Math.sin(i / 8 * Math.PI) * bend, 600 - far * i / 8, ms * i / 8); g.up(ms); };
  g.down(195, 600, 0); for (let i = 1; i <= 10; i++) g.move(195 + i * 6, 600, i * 16); g.up(400); assert.ok(g.x > .15 && g.phase === 'ready', 'slid'); flick(0, 0, 900, 45); assert.equal(g.phase, 'ready'); assert.equal(said.hud.now, 'now.harder'); { const slow = world(Alley, course); slow.g.down(195, 600, 0); for (let i = 1; i <= 40; i++) slow.g.move(195, 600 - 4 * i, 50 * i); slow.g.up(2300); assert.equal(slow.g.phase, 'roll', 'an unsteady hand bowls too'); const back = world(Alley, course); back.g.down(195, 600, 0); for (const y of [560, 480, 420, 480, 560, 590]) back.g.move(195, y, 700 - y); back.g.up(800); assert.equal(back.g.phase, 'ready', 'changed their mind'); }
  const from = g.x; flick(0); assert.equal(g.phase, 'roll'); assert.equal(g.x, from, 'the ball goes from where it was put'); wait(12, () => g.phase === 'ready'); assert.equal(play.list.length, 1); assert.equal(g.x, 0);
  const b = world(Alley, course).g; b.down(195, 600, 0); for (let i = 1; i <= 8; i++) b.move(195 + Math.sin(i / 8 * Math.PI) * 45, 600 - 260 * i / 8, 16 * i); b.up(130); const q = b.shot.ball; assert.ok(q.vx > .1 && q.rx < -1, 'out to the right, and turning back to the left');
});
test('a throw shown again is the same throw, and short enough to send; nothing odd is ever drawn', () => {
  const pen = noPen(); let strikes = 0; for (let s = 1; s < 14; s++) { const a = world(Alley, course, { seed: s }); a.g.send(0, .14, 7.5, -2); a.wait(12, () => { a.g.draw(pen); return a.g.phase === 'ready'; }); const p = a.said.paths[0], T = a.g, b = world(Alley, course, { seed: 99 }); assert.ok(JSON.stringify(p).length < 12000); b.g.watch(JSON.parse(JSON.stringify(p))); let t = b.wait(8, () => { b.g.draw(pen); return b.g.st >= b.g.reel.ms / 1000; }); assert.ok(t < 6.3, `over in ${t} s`); const down = [...Array(10).keys()].filter(i => b.g.now[5 + i * 5 + 3] > 1 || b.g.now[5 + i * 5 + 1] < -.5).length; assert.equal(down, a.play.list[0]); strikes += down === 10; void T; } assert.ok(strikes > 2);
});
