// Tipping the phone at the forehead, with movements made up to be like real hands: slow, fast, shaky, walking about, and lying back on a sofa.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tilt } from '../../src/rules/tilt.js';
import { rng } from '../../src/rules/util.js';

/** Plays a movement: `path` is [ms, degrees] points, screen down is above 0. `shake` in g, `walk` in g up and down twice a second. */
function play(path, { hz = 60, shake = .02, walk = 0, flip = 1, seed = 3, jitter = .2, lag = 0 } = {}) {
  const T = tilt(), r = rng(seed), got = [], end = path.at(-1)[0]; let was = 0, v = 0;
  for (let t = 0; t <= end; t += 1000 / hz * (1 + (r() - .5) * jitter) + (lag && r() < .02 ? lag : 0)) {
    const i = path.findIndex(p => p[0] > t), [a, b] = i < 1 ? [path.at(-1), path.at(-1)] : [path[i - 1], path[i]], f = b[0] === a[0] ? 1 : (t - a[0]) / (b[0] - a[0]), deg = a[1] + (b[1] - a[1]) * (.5 - Math.cos(f * Math.PI) / 2), rad = deg * Math.PI / 180;
    const w = deg - was; v = v * .7 + w * .3; was = deg; const n = () => (r() + r() + r() - 1.5) * shake * 1.3, up = walk * Math.sin(t / 1000 * 2 * Math.PI * 2);
    const e = T.feed(t, flip * (Math.cos(rad) + up * Math.cos(rad)) + n(), .08 + n(), Math.sin(rad) + up * Math.sin(rad) + n() + v * .02); if (e) got.push([e, Math.round(t)]);
  }
  return { got, kinds: got.map(g => g[0]).join(' '), T };
}
const tip = (at, deg, down, hold, back) => [[at, 0], [at + down, deg], [at + down + hold, deg], [at + down + hold + back, 0]];

test('it starts only when level and still, once', () => {
  assert.equal(play([[0, -60], [900, -60], [1500, 0], [4000, 0]]).kinds, 'ready'); const a = play([[0, -60], [900, -60], [1500, 0], [4000, 0]]).got[0][1]; assert.ok(a > 1600 && a < 2600, String(a));
  assert.equal(play([[0, -88], [6000, -88]]).kinds, '', 'flat on a table: it waits'); assert.equal(play([[0, 0], [5000, 0]], { shake: .6 }).kinds, '', 'being waved about: it waits');
  const T = tilt(); for (let t = 0; t < 4000; t += 16) assert.equal(T.feed(t, .05, -.99, .1), null, 'still in the hand, the ordinary way up: it waits');
});
test('a slow tip and a fast one each count once, and so do several in a row', () => {
  assert.equal(play([[0, 0], [1500, 0], ...tip(1600, 70, 1400, 900, 1400), [6500, 0]]).kinds, 'ready right'); assert.equal(play([[0, 0], [1500, 0], ...tip(1600, -70, 1200, 600, 1200), [6000, 0]]).kinds, 'ready pass');
  assert.equal(play([[0, 0], [1500, 0], ...tip(1600, 75, 130, 90, 150), [3000, 0]]).kinds, 'ready right', 'a flick'); assert.equal(play([[0, 0], [1500, 0], ...tip(1600, -75, 130, 90, 150), [3000, 0]]).kinds, 'ready pass');
  const many = []; for (let i = 0; i < 12; i++) many.push(...tip(1600 + i * 900, i % 3 === 2 ? -68 : 68, 220, 130, 240)); assert.equal(play([[0, 0], [1500, 0], ...many, [13000, 0]]).kinds, 'ready' + ' right right pass'.repeat(4));
});
test('tipped and held, or not quite back, is still one', () => {
  assert.equal(play([[0, 0], [1500, 0], ...tip(1600, 80, 300, 5000, 300), [8000, 0]]).kinds, 'ready right'); assert.equal(play([[0, 0], [1500, 0], [1800, 70], [2200, 35], [2600, 70], [3000, 32], [3400, 72], [3900, 0], [5000, 0]]).kinds, 'ready right'); assert.equal(play([[0, 0], [1500, 0], [1900, 110], [2400, 130], [3000, 0], [4000, 0]]).kinds, 'ready right', 'past straight down');
});
test('a shaky hand and walking about: no tips that weren’t meant, and none missed', () => {
  for (let seed = 1; seed <= 25; seed++) {
    assert.equal(play([[0, 0], [20000, 0]], { shake: .12, seed }).kinds, 'ready'); assert.equal(play([[0, 0], [1500, 0], [1501, 0], [20000, 8]], { walk: .25, shake: .06, seed }).kinds.replace('ready', '').trim(), '');
    assert.equal(play([[0, 0], [2500, 0], ...tip(2600, 66, 300, 150, 300), ...tip(4200, -66, 300, 150, 300), [6500, 0]], { shake: .1, walk: .12, seed }).kinds, 'ready right pass', 'seed ' + seed);
  }
  assert.equal(play([[0, 0], [1500, 0], [3000, 30], [5000, -30], [7000, 28], [9000, -25], [10000, 0]]).kinds, 'ready', 'nodding along isn’t a tip');
});
test('lying back on a sofa: level is where they hold it', () => {
  assert.equal(play([[0, -32], [20000, -36]], { shake: .05 }).kinds, 'ready'); const at = (a, d) => [[a, -32], [a + 300, d], [a + 450, d], [a + 750, -32]]; assert.equal(play([[0, -32], [1500, -32], ...at(1600, 38), ...at(3200, -86), [5000, -32]]).kinds, 'ready right pass');
});
test('slow phones, and phones that stop for a moment', () => {
  for (const hz of [15, 30, 100]) assert.equal(play([[0, 0], [2500, 0], ...tip(2600, 70, 300, 200, 300), ...tip(4200, -70, 300, 200, 300), [6500, 0]], { hz }).kinds, 'ready right pass', hz + ' a second'); for (let seed = 1; seed < 20; seed++) assert.equal(play([[0, 0], [2500, 0], ...tip(2600, 70, 400, 400, 400), [6500, 0]], { lag: 250, seed }).kinds, 'ready right');
});
test('which way up the words go', () => {
  assert.equal(play([[0, 0], [900, 0]]).T.turn, -90); assert.equal(play([[0, 0], [900, 0]], { flip: -1 }).T.turn, 90); const T = tilt(); T.feed(0, 0, 1, 0); T.feed(20, 0, 1, 0); assert.equal(T.turn, 180); const U = tilt(); U.feed(0, 0, -1, 0); U.feed(20, 0, -1, 0); assert.equal(U.turn, 0);
});
