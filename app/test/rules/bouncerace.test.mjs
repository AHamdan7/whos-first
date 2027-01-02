// Bounce as a race, and how far made-up people get in both ways. In a file of its own so that it runs beside bounce.test.mjs: each has ten seconds of playing in it.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evening, fresh, raceBy, WHO } from '../help/bounce.mjs';
import { noPen, world } from '../help/play.mjs';
import { rng } from '../../src/rules/util.js';
const { BALL, close, THICK } = await import('../../src/games/bounce/hop.ts'), { Rings } = await import('../../src/games/bounce/World.ts'), BOUNCE = await import('../../src/rules/courses/bounce.js'), { clock, course } = BOUNCE, { LOOK } = await import('../../src/games/bounce/look.ts');
const mid = l => l.sort((a, b) => a - b)[l.length >> 1];
/** Plays a scene with someone who never misses, until it has so many stars. Nothing is allowed to touch. */
const ghost = (g, to) => { g.tap(); const h = g.hop, was = h.step.bind(h); h.step = dt => { was(dt); h.dead = ''; }; for (let i = 0; i < 9000 && h.score < to; i++) { if (h.since > .22) g.tap(); g.run(1 / 60); } delete h.step; };

test('a beginner gets 3 to 8 in two minutes, somebody good 20 to 40', () => {
  const r = {}; for (const k in WHO) r[k] = mid(Array.from({ length: 70 }, (_, i) => evening(i + 1, WHO[k], rng(i * 77 + 5)).best)); console.log(r); assert.ok(r.first >= 3 && r.first <= 8, String(r.first)); assert.ok(r.usual > r.first && r.usual < r.good); assert.ok(r.good >= 20 && r.good <= 40, String(r.good));
});
const RACE = { mode: 'race', race: 8 };
test('a race: most beginners reach the top in time, and somebody good needs about half a minute', () => {
  const { RACES } = BOUNCE; for (const n of Object.keys(RACES).map(Number)) { const l = Array.from({ length: 40 }, (_, i) => raceBy(i + 1, WHO.first, rng(i * 77 + 5), n, RACES[n])); const up = l.filter(r => r.n >= n).length; assert.ok(up >= 24, `${n}: ${up} of 40 beginners got there`); assert.ok(mid(l.map(r => r.n / n)) > .9); } const good = mid(Array.from({ length: 40 }, (_, i) => raceBy(i + 1, WHO.good, rng(i * 77 + 5), 8, 120).t)); assert.ok(good > 15 && good < 45, String(good));
});
test('a safe place is clear of everything around it, on every course', () => { for (let s = 0; s < 80; s++) { const l = course.build(s, 20); for (let i = 0; i < 18; i++) for (let T = 0; T < 12; T += .1) for (const o of [l[i], l[i + 1]]) for (let c = 0; c < 4; c++) assert.ok(close(o, l[i].safe, T, c) > 6, `${o.kind} ${close(o, l[i].safe, T, c)}`); for (let i = 0; i < 18; i++) assert.ok(l[i + 1].gem - 8 > l[i].safe + BALL + 2, 'the gem is still ahead'); } });
test('each one passed is kept, a fall goes back to it with the colour it had, and the top is the end', () => {
  const { g, said, play, wait } = world(Rings, course, { seed: 5, cfg: RACE }); said.ms = 4000; wait(.3); assert.equal(g.phase, 'wait'); ghost(g, 3); wait(1.5); const at = g.hop.floor, c = g.all[2].colour; assert.equal(g.hop.score, 3); assert.equal(at, g.all[2].safe); assert.equal(g.hop.y, at); assert.ok(said.shots.every(v => v > 40) && said.shots.length === 3, said.shots.join()); assert.deepEqual(said.at.at(-1), [3]);
  const fall = up => { g.tap(); for (let t = 0; t < up; t += 1 / 60) { if (g.hop.since > .22) g.tap(); g.run(1 / 60); g.hop.dead = ''; } g.hop.dead = 'hit'; wait(1 / 60); assert.equal(g.phase, 'over'); g.tap(); assert.equal(g.phase, 'over'); assert.ok(wait(2, () => g.phase === 'wait') < .7); assert.equal(g.hop.y, at); assert.equal(g.hop.top, at); assert.equal(g.hop.colour, c, 'the colour from before the gem'); assert.equal(g.hop.score, 3); assert.equal(said.shots.at(-1), 0); }; fall(.5); fall(.9);
  // Falling without touching anything isn't a fall: the tray catches it.
  g.tap(); wait(1.5); assert.equal(g.hop.y, at); assert.equal(g.phase, 'go'); assert.equal(said.shots.length, 5); assert.equal(course.add(play.list, play.cfg), 3);
  ghost(g, 8); assert.ok(play.done); assert.ok(g.hop.won); assert.ok(!g.busy); const sc = course.add(play.list, play.cfg), when = said.shots.at(-1); assert.equal(course.time(sc), when); assert.equal(course.show(sc), clock(when)); assert.ok(said.feels.includes('win')); assert.ok(g.paper.length > 20); g.tap(); wait(1); assert.equal(said.shots.filter(v => v).length, 8); assert.equal(g.hop.y, g.hop.floor);
});
test('after a pause, or a page drawn afresh, a race goes on from the last safe place, and that isn’t a fall', () => { const a = world(Rings, course, { seed: 6, cfg: RACE }); a.said.ms = 3000; a.wait(.2); ghost(a.g, 4); a.g.tap(); a.wait(.2); const b = new Rings(a.play); b.run(1 / 60); assert.equal(b.hop.score, 4); assert.equal(b.hop.y, a.g.all[3].safe); assert.equal(b.phase, 'wait'); assert.equal(a.said.shots.length, 4); a.play.locked = true; a.wait(.1); assert.equal(a.said.shots.length, 4); assert.ok(!a.g.busy); });
test('the winner’s last jumps are shown again as they were, and end at the top', () => {
  const a = world(Rings, course, { seed: 9, cfg: RACE }); a.said.ms = 3000; a.wait(.3); ghost(a.g, 8); const path = JSON.parse(JSON.stringify(a.said.paths.at(-1))), rank = a.said.ranks.at(-1); assert.ok(rank > 800000 && a.said.ranks.slice(0, -1).every(r => r < 20000)); const b = world(Rings, course, { seed: 9, cfg: RACE }), pen = noPen(); b.g.watch(path); assert.ok(b.g.hop.score < 8); b.wait(6.45, () => b.g.draw(pen)); assert.equal(b.g.hop.score, 8); assert.ok(b.g.paper.length > 20); assert.ok(!b.g.hop.dead);
});
test('a race drawn all the way up, by night and by day, and less movement means no paper', () => { for (const calm of [false, true]) { const x = world(Rings, course, { seed: 12, cfg: { mode: 'race', race: 16 } }), pen = noPen(); x.said.ms = 3000; x.play.calm = calm; x.play.dark = calm; for (let n = 1; n <= 16; n++) { ghost(x.g, n); x.g.draw(pen); x.g.run(1 / 60); } assert.equal(x.g.paper.length > 0, !calm); x.wait(.5, () => x.g.draw(pen)); } });
test('a race’s points: the top is always worth more than not getting there, quicker is worth more, and every tenth counts', () => {
  const cfg = course.clean({ mode: 'race', race: 12 }), at = (...t) => course.points(course.add(t, cfg), cfg), up = last => at(...Array.from({ length: 11 }, (_, i) => i + 1), last); assert.deepEqual(course.clean({ mode: 'race', race: 99 }), { mode: 'race', race: 12 }); assert.deepEqual(course.clean({ mode: 'endless', race: 8 }), {}); assert.ok(up(1799) > at(...Array.from({ length: 11 }, () => 5))); assert.ok(up(300) > up(301)); assert.ok(up(301) > up(900)); assert.equal(at(0, 0), 0); assert.ok(at(0, 5, 0) > 0); assert.equal(course.points(7, {}), 7); assert.equal(clock(727), '1:12.7'); assert.equal(clock(45), '0:04.5');
});
test('at the top of a race the ball keeps its colour, however high it hops', () => {
  for (let seed = 1; seed <= 60; seed++) { const h = fresh(seed, 8); h.from(7); const was = h.colour, step = () => { h.step(1 / 120); h.dead = ''; }; for (let i = 0; i < 4000 && !h.won; i++) { if (h.since > .2) h.tap(); step(); } assert.ok(h.won); assert.equal(h.colour, h.parts[7].colour); for (let i = 0; i < 500; i++) { if (h.since > .2) h.tap(); step(); } assert.ok(h.top > h.parts[8].gem, 'it went past the next gem'); assert.equal(h.colour, h.parts[7].colour, `seed ${seed}, was ${was}`); }
});
