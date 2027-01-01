// Bounce: can it always be climbed, how far do people get, and is what you see what you can hit?
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { climbs, evening, fresh, WHO } from '../help/bounce.mjs';
import { noPen, world } from '../help/play.mjs';
import { rng } from '../../src/rules/util.js';
const { BALL, close, THICK } = await import('../../src/games/bounce/hop.ts'), { Rings } = await import('../../src/games/bounce/World.ts'), { course } = await import('../../src/rules/courses/bounce.js'), { LOOK } = await import('../../src/games/bounce/look.ts');
const mid = l => l.sort((a, b) => a - b)[l.length >> 1];
/** Plays a scene with someone who never misses, until it has so many stars. Nothing is allowed to touch. */
const ghost = (g, to) => { g.tap(); const h = g.hop, was = h.step.bind(h); h.step = dt => { was(dt); h.dead = ''; }; for (let i = 0; i < 9000 && h.score < to; i++) { if (h.since > .22) g.tap(); g.run(1 / 60); } delete h.step; };

// A hundred each time, and all five hundred with ALL=1, which takes 40 seconds: do that after changing the course, the ball or what's in its way.
const MANY = process.env.ALL ? 500 : 100;
test(`${MANY} courses, and every one can be climbed past sixty`, () => { let long = 0; for (let s = 1; s <= MANY; s++) { const r = climbs(s * 977, 61); assert.ok(r.score > 60, `course ${s * 977}: ${JSON.stringify(r)}`); long = Math.max(long, r.t); } console.log('the slowest took', long.toFixed(0), 's'); });
test('a beginner gets 3 to 8 in two minutes, somebody good 20 to 40', () => {
  const r = {}; for (const k in WHO) r[k] = mid(Array.from({ length: 70 }, (_, i) => evening(i + 1, WHO[k], rng(i * 77 + 5)).best)); console.log(r); assert.ok(r.first >= 3 && r.first <= 8, String(r.first)); assert.ok(r.usual > r.first && r.usual < r.good); assert.ok(r.good >= 20 && r.good <= 40, String(r.good));
});
test('the same seed is the same course, however much of it is asked for, and it starts gently', () => {
  assert.deepEqual(course.build(7, 40).slice(0, 12), course.build(7, 12)); for (let s = 0; s < 60; s++) { const l = course.build(s, 60); for (const o of l.slice(0, 2)) { assert.equal(o.kind, 'ring'); assert.equal(o.parts[0], o.colour); assert.equal(o.parts[2], o.colour); } for (let i = 1; i < 60; i++) { const a = l[i - 1], b = l[i]; assert.notEqual(a.colour, b.colour); assert.ok(b.parts.includes(b.colour)); assert.ok(b.gem > a.star + 20 && b.gem < b.y - b.half - 20, 'the gem is between them'); assert.ok(b.y - b.half - a.y - a.half >= 130); assert.ok(i < 4 || a.kind !== b.kind); } }
});
test('what’s drawn is what can be hit', () => {
  // A pen that remembers every coloured piece, and where it really is on the screen.
  const look = LOOK.dark, { g } = world(Rings, course, { seed: 3 }); let m = [1, 0, 0, 1, 0, 0], got = []; const at = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const pen = new Proxy({}, { get: (_, k) => k === 'put' ? (x, y, sx, sy, turn, f) => { const was = m, a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [X, Y] = at(x, y); m = [(was[0] * c + was[2] * s) * sx, (was[1] * c + was[3] * s) * sx, (was[2] * c - was[0] * s) * sy, (was[3] * c - was[1] * s) * sy, X, Y]; f(); m = was; } : k === 'still' ? (_, f) => f() : k === 'arc' ? (_x, _y, r, _r, from, sweep, w, c) => { if (w === THICK - 2 && look.four.includes(c)) { const pts = []; for (let i = 0; i <= 240; i++) { const a = (from + sweep * i / 240) * Math.PI / 180; pts.push(at(Math.cos(a) * r, Math.sin(a) * r)); } got.push({ c: look.four.indexOf(c), pts }); } } : k === 'line' ? (a, b, c2, d, w, c) => { if (w === THICK - 2 && look.four.includes(c)) got.push({ c: look.four.indexOf(c), pts: Array.from({ length: 241 }, (_, i) => at(a + (c2 - a) * i / 240, b + (d - b) * i / 240)) }); } : () => {} });
  let seen = 0; const r = rng(4); for (const o of course.build(11, 40)) for (let n = 0; n < 30; n++) {
    const T = r() * 60, y = o.y + (r() * 2 - 1) * (o.half + 20), mine = Math.floor(r() * 4); g.hop.T = T; got = []; g.part(pen, look, 'd', o); let d = 99; for (const q of got) if (q.c !== mine) for (const [X, Y] of q.pts) d = Math.min(d, Math.hypot(X, Y + (y - o.y)) - BALL - THICK / 2); const said = close(o, y, T, mine); if (Math.min(d, said) > 25) continue; seen++; assert.ok(Math.abs(d - said) < .6, `${o.kind}: ${d.toFixed(1)} away in the picture, ${said.toFixed(1)} in the sums`);
  } assert.ok(seen > 300, String(seen));
});
test('a tap counts at once, a go ends and the next begins in under a second, and the best go counts', () => {
  const { g, said, play, wait } = world(Rings, course, { seed: 5 }); wait(.5); assert.equal(g.phase, 'wait'); g.tap(); assert.ok(g.hop.v > 300); wait(.05); assert.ok(g.hop.y > 10); ghost(g, 3); g.hop.dead = 'hit'; wait(1 / 60); assert.equal(g.phase, 'over'); assert.deepEqual(said.shots, [3]); assert.deepEqual(said.at.at(-1), [3]); g.tap(); assert.equal(g.phase, 'over', 'a tap that was meant for the last go doesn’t start one'); wait(.4); g.tap(); assert.equal(g.phase, 'go', 'after a moment it does'); assert.equal(g.hop.score, 0); g.hop.dead = 'hit'; let t = wait(3, () => g.phase === 'wait'); assert.ok(t < 1, `back in ${t}`); assert.equal(course.add(play.list), 3); assert.equal(course.add([]), 0); assert.ok(said.ranks[0] > said.ranks[1]);
});
test('falling back to the lamp isn’t the end, falling further is', () => { const h = fresh(2); h.tap(); for (let i = 0; i < 200; i++) h.step(1 / 120); assert.equal(h.y, 0); assert.equal(h.dead, ''); h.top = 400; h.y = 199; h.v = 0; h.on = true; h.T = 0; for (let i = 0; i < 60 && !h.dead; i++) h.step(1 / 120); assert.ok(h.dead); });
test('when time’s up the go under way counts as far as it got, and so it does after a pause', () => {
  const a = world(Rings, course, { seed: 6 }); a.wait(.2); ghost(a.g, 4); a.play.locked = true; assert.ok(a.g.busy); a.wait(.1); assert.ok(!a.g.busy); assert.deepEqual(a.said.shots, [4]); a.g.tap(); a.wait(.5); assert.deepEqual(a.said.shots, [4]);
  const b = world(Rings, course, { seed: 6 }); b.wait(.2); ghost(b.g, 2); const mark = b.play.mark; assert.equal(mark[0], 2); const c = new Rings(b.play); c.run(1 / 60); c.run(1 / 60); assert.deepEqual(b.said.shots, [2]); assert.equal(b.play.mark, undefined); assert.equal(c.phase, 'wait');
});
test('slower turning is the same course, slower', () => { const a = world(Rings, course, { seed: 8 }), b = world(Rings, course, { seed: 8, easy: true }); for (const x of [a, b]) { x.wait(.5); const t = x.g.hop.T; x.g.tap(); x.wait(1); x.turned = x.g.hop.T - t; } assert.ok(Math.abs(b.turned / a.turned - .75) < .02); assert.deepEqual(a.g.all.map(o => o.kind), b.g.all.map(o => o.kind)); });
test('the best go is shown again as it was: the same heights, the same rings, and it breaks where it broke', () => {
  const { g, said, wait } = world(Rings, course, { seed: 9 }); wait(.3); ghost(g, 9); const end = { y: g.hop.y, T: g.hop.T, score: g.hop.score, colour: g.hop.colour }; g.hop.dead = 'hit'; wait(1 / 60); const path = JSON.parse(JSON.stringify(said.paths[0])); assert.ok(JSON.stringify(path).length < 1200, String(JSON.stringify(path).length)); const b = world(Rings, course, { seed: 9 }), pen = noPen(); b.g.watch(path); assert.ok(b.g.hop.score < 9 && b.g.hop.score > 2, 'only the end of it'); let bits = 0; b.wait(6.45, () => { b.g.draw(pen); bits = Math.max(bits, b.g.bits.length); }); assert.ok(bits > 8); assert.ok(Math.abs(b.g.hop.y - end.y) < 14, `${b.g.hop.y} ${end.y}`); assert.ok(Math.abs(b.g.hop.T - end.T) < .06, `${b.g.hop.T} ${end.T}`); assert.equal(b.g.hop.score, end.score); assert.equal(b.g.hop.colour, end.colour);
});
test('nothing odd is ever drawn, all the way up, by night and by day', () => { for (const dark of [true, false]) { const x = world(Rings, course, { seed: 12 }), pen = noPen(); x.play.dark = dark; x.play.others = [{ id: 'a', at: [2] }, { id: 'b', at: [5] }]; x.g.best = 4; x.wait(.3); for (let n = 1; n <= 30; n++) { ghost(x.g, n); x.g.draw(pen); x.g.where(n); } x.g.hop.dead = 'hit'; x.wait(.3, () => x.g.draw(pen)); assert.ok(pen.n > 4000); } });
// --- colour blindness ---
// How a colour looks without one kind of cone: Machado, Oliveira and Fernandes, 2009, at full strength. Compared in Lab, where 20 is plainly different.
const SEES = { everyone: [1, 0, 0, 0, 1, 0, 0, 0, 1], 'no red cones': [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998], 'no green cones': [.367322, .860646, -.227968, .280085, .672501, .047413, -.01182, .04294, .968881], 'no blue cones': [1.255528, -.076749, -.178779, -.078411, .930809, .147602, .004733, .691367, .3039] };
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), as = (c, k) => [0, 1, 2].map(i => Math.min(1, Math.max(0, k[i * 3] * c[0] + k[i * 3 + 1] * c[1] + k[i * 3 + 2] * c[2])));
const lab = ([r, g, b]) => { const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
test('the four colours are far apart for everyone, colour blind or not, and each has its own pattern', () => {
  for (const way in LOOK) for (const k in SEES) for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) { const a = lab(as(rgb(LOOK[way].four[i]), SEES[k])), b = lab(as(rgb(LOOK[way].four[j]), SEES[k])), d = Math.hypot(...a.map((v, n) => v - b[n])); assert.ok(d > 30, `${way}, ${k}: ${LOOK[way].four[i]} and ${LOOK[way].four[j]} are ${d.toFixed(0)} apart`); }
  const g = world(Rings, course).g, marks = c => { const o = {}; g.ball(new Proxy({}, { get: (_, k) => (...a) => { if (a.includes(LOOK.dark.mark[c]) && c) o[k] = (o[k] ?? 0) + 1; } }), LOOK.dark, c); return JSON.stringify(o); }; assert.equal(new Set([0, 1, 2, 3].map(marks)).size, 4);
});
