// The clock all phones share: how far out it is, and whether a phone knows how sure it can be. Who's First? depends on it.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rng } from '../../src/rules/util.js';
import { buzz } from '../../src/rules/games/buzz.js';
const { Clock, mono } = await import('../../src/net/clock.ts');
const LINES = [[30, 50], [60, 120], [150, 230], [280, 400], [30, 400]];
test('a question that was on its way when the clock started afresh isn’t counted', () => {
  const c = new Clock(), before = mono(); c.add(before, mono()); assert.equal(c.list.length, 1); while (mono() - before < 2);
  c.again(); assert.equal(c.list.length, 0); c.add(before, mono() + 500); assert.equal(c.list.length, 0, 'the old one'); c.add(mono(), mono()); assert.equal(c.list.length, 1, 'a new one'); assert.ok(Math.abs(c.off) < 5);
});
test('in close races on five very different lines, whoever was first is called first or is among those too close to call', () => {
  // A phone has three replies for less than a second, and eight after two.
  const rnd = rng(77), R = ([a, b]) => a + rnd() * (b - a), N = 20000;
  for (const [n, most] of [[3, 2.2], [8, .6], [12, .3]]) { let wrong = 0, ties = 0;
    for (let k = 0; k < N; k++) { const real = LINES.map(() => rnd() * 600), q = LINES.map((l, id) => { const c = new Clock(); for (let i = 0; i < n; i++) { const f = R(l), b = R(l); c.list.push({ rtt: f + b, off: (f - b) / 2, at: 0, lo: -b, hi: f }); } return { id, t: real[id] + c.off, e: Math.round(c.err) }; }).sort((a, b) => a.t - b.t), best = real.indexOf(Math.min(...real)), t = buzz.tied.call(buzz, { q, out: [] }); if (t.length > 1) ties++; if (!(t.length > 1 ? t : [q[0].id]).includes(best)) wrong++; }
    assert.ok(wrong / N * 100 < most, `${n} replies: ${(wrong / N * 100).toFixed(2)} wrong in a hundred`); assert.ok(ties / N < .3, `${n} replies: ${(ties / N * 100).toFixed(0)} ties in a hundred`); }
});
