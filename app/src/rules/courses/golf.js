// Mini golf: three holes, or six, out of nine. Fewest strokes wins. A shot is one stroke: 1 if it went in, 2 if it went in the water (which costs one more), 0 if it's somewhere on the green.
import { int, shuffle } from '../util.js';
/** No more than this at one hole. */
export const MOST = 8;
const arc = (x, y, r, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [Math.round((x + r * Math.cos(a)) * 10) / 10, Math.round((y + r * Math.sin(a)) * 10) / 10]; });
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Seen from above, about 60 across and 84 long; ten of these are a metre. The ball is 1 from its middle to its edge, the cup 1.8.
//   edge: the wall around it, clockwise. walls: more walls, each all the way round. sand, water: [x, y, half its width, half its length]. hill: { at: a shape, push: [x, y] }: rolls off that way.
//   posts: [x, y, r]: round and springy. pipe: { in: [x, y], out: [x, y], turn: which way it comes out, in degrees }. gate: { x, y, w, far, ms, gap }: a bar that goes to and fro, and into the walls at both ends of the gap; `up`: along the hole and not across it. things: what stands around it.
export const HOLES = [
  { id: 'cedar', world: 'hills', par: 2, tee: [30, 76], cup: [30, 14], edge: [...arc(30, 14, 10, 180, 360), [40, 36], [35.5, 42], [40, 48], [40, 82], [20, 82], [20, 48], [24.5, 42], [20, 36]], things: [['cedar', 8, 20, 1.2], ['cedar', 51, 30, 1], ['cedar', 9, 56, .9], ['rock', 50, 62, 1], ['cedar', 54, 76, 1.15], ['rock', 12, 80, .8], ['bush', 50, 12, 1], ['cedar', -12, 40, 1.1], ['cedar', 74, 56, 1.2], ['rock', -8, 70, .9]] },
  { id: 'corner', world: 'garden', par: 2, tee: [14, 76], cup: [48, 16], edge: [[16, 4], [58, 4], [58, 28], [28, 28], [24, 32], [24, 82], [4, 82], [4, 16]], things: [['fountain', 44, 56, 1.2], ['hedge', 34, 38, 1], ['hedge', 54, 38, 1], ['hedge', 34, 76, 1], ['hedge', 54, 76, 1], ['lamp', 30, 82, 1], ['hedge', -8, 30, 1], ['hedge', -8, 60, 1], ['lamp', 66, 34, 1]] },
  { id: 'dunes', world: 'desert', par: 2, tee: [30, 77], cup: [30, 13], edge: [[17, 5], [43, 5], [54, 16], [54, 48], [42, 60], [42, 82], [18, 82], [18, 60], [6, 48], [6, 16]], sand: [[30, 38, 11, 7.5], [13.5, 24, 6, 6], [47, 27, 6, 6.5]], things: [['tent', 6, 74, 1], ['tent', 54, 75, 1.1], ['lamp', 12, 62, .9], ['palm', 50, 62, 1], ['rock', 4, 58, .7], ['palm', -8, 30, 1], ['palm', 70, 36, 1.1]] },
  { id: 'bank', world: 'garden', par: 3, tee: [30, 75], cup: [30, 15], edge: [[12, 4], [48, 4], [54, 10], [54, 76], [48, 82], [12, 82], [6, 76], [6, 10]], walls: [[[15, 41], [30, 36], [45, 41], [45, 44], [30, 40], [15, 44]]], posts: [[17, 24, 2.4], [43, 24, 2.4]], things: [['lamp', -3, 28, 1], ['lamp', 63, 28, 1], ['hedge', -8, 66, 1], ['hedge', 68, 66, 1], ['fountain', -18, 46, .9], ['fountain', 78, 46, .9]] },
  { id: 'slope', world: 'hills', par: 3, tee: [42, 76], cup: [20, 15], edge: [...arc(20, 16, 12, 180, 300), [52, 18], [52, 82], [32, 82], [32, 62], [8, 52]], hill: [{ at: [[8, 30], [52, 30], [52, 52], [32, 62], [8, 52]], push: [17, 6] }], sand: [[43, 24, 6, 4.5]], things: [['cedar', 10, 70, 1.25], ['cedar', 22, 78, .95], ['rock', 14, 82, .9], ['bush', 24, 66, .9], ['cedar', 46, 8, .9], ['cedar', -6, 30, 1], ['cedar', 66, 56, 1.1], ['rock', 64, 76, .9]] },
  { id: 'harbour', world: 'sea', par: 3, tee: [16, 76], cup: [22, 14], edge: [[12, 4], [48, 4], [54, 10], [54, 76], [48, 82], [12, 82], [6, 76], [6, 10]], water: [[21, 44, 14.5, 12], [30, 42, 8.5, 7.5]], posts: [[50, 17, 2.6]], things: [['boat', 24, 44, 1], ['bollard', 1, 20, .9], ['bollard', 59, 20, .9], ['bollard', 1, 74, .9], ['bollard', 59, 74, .9], ['boat', -16, 60, 1.2], ['boat', 77, 34, 1.1]] },
  { id: 'gate', world: 'garden', par: 2, tee: [30, 76], cup: [30, 13], edge: [[20, 4], [40, 4], [50, 14], [50, 72], [40, 82], [20, 82], [10, 72], [10, 14]], walls: [box(10, 40, 10, 3.4), box(40, 40, 10, 3.4)], gate: { x: 30, y: 41.7, w: 8, far: 12, ms: 4400, gap: [20, 40] }, things: [['hedge', -9, 20, 1], ['hedge', 69, 20, 1], ['lamp', 3, 36, 1], ['lamp', 57, 36, 1], ['hedge', 3, 64, .8], ['hedge', 57, 64, .8]] },
  { id: 'tunnel', world: 'sea', par: 3, tee: [14, 76], cup: [44, 13], edge: [[10, 4], [52, 4], [56, 8], [56, 36], [36, 36], [34, 38], [34, 76], [28, 82], [4, 82], [4, 10]], walls: [box(22, 20, 2.8, 30)], pipe: { in: [28.6, 47], out: [44, 32.5], turn: -90 }, water: [[30, 26, 4.5, 5]], things: [['boat', 48, 58, 1.2], ['bollard', 40, 44, 1], ['bollard', 40, 76, 1], ['boat', -18, 50, 1.1]] },
  { id: 'caravan', world: 'desert', par: 4, tee: [12, 76], cup: [14, 15], edge: [[8, 4], [50, 4], [56, 10], [56, 76], [50, 82], [6, 82], [4, 80], [4, 54], [34, 54], [34, 48], [4, 48], [4, 8]], sand: [[50, 70, 6, 8]], water: [[48, 15, 6, 6]], posts: [[52, 30, 2.4], [32, 30, 2.4]], hill: [{ at: [[34, 42], [56, 42], [56, 58], [34, 58]], push: [0, 9] }], gate: { x: 24, y: 14, w: 7, far: 9, ms: 4800, up: 1, gap: [5.2, 24] }, walls: [box(22.6, 4, 3, 1.2), box(22.6, 24, 3, 24)], things: [['tent', -9, 70, 1.1], ['tent', 70, 26, 1.1], ['palm', 66, 66, 1.1], ['palm', -6, 34, 1], ['lamp', 61, 50, .9], ['rock', -4, 50, .8]] },
];
/** Where someone is in the game: which hole, how many strokes at it, and what each finished one took. */
export function at(list, holes) { const took = []; let n = 0; for (const v of list) { if (took.length >= holes) break; n += v === 2 ? 2 : 1; if (v === 1 || n >= MOST) { took.push(Math.min(MOST, n)); n = 0; } } return { hole: took.length, n, took, done: took.length >= holes }; }
export const course = {
  id: 'golf', secs: cfg => cfg?.holes === 6 ? 340 : 180, shots: null, max: cfg => MOST * (cfg?.holes ?? 3), lower: true, cap: 50, mins: 3,
  clean: cfg => ({ holes: cfg.holes === 6 ? 6 : 3 }),
  // One that's easy, one that isn't, and one that's hard: each from three. With six, two of each.
  seed: (rnd, cfg) => { const three = [0, 1, 2].map(k => shuffle([0, 1, 2].map(i => k * 3 + i), rnd)); return { h: three.flatMap(l => l.slice(0, cfg.holes / 3)) }; },
  /** Where someone is, for the others: the hole, the place (not known here), and the strokes at it. */ place: (list, cfg) => { const s = at(list, cfg?.holes ?? 3); return [s.hole, 0, 0, s.n]; },
  /** How someone is doing while they play: strokes more or fewer than par, for the holes they've finished. Three strokes after one hole is not better than six after three. */
  so: (sc, n, where, g) => { const { seed, cfg } = g; if (!where) return null; if (where === true) where = [cfg.holes, 0, 0, 0]; const d = sc - where[3] - seed.h.slice(0, where[0]).reduce((a, i) => a + HOLES[i].par, 0), now = Math.max(0, where[3] - (HOLES[seed.h[where[0]]]?.par ?? 9)), v = d + now; return { worth: -v + where[0] * .01, show: String(sc), at: [Math.min(where[0] + 1, cfg.holes), cfg.holes] }; },
  add: (list, cfg) => { const s = at(list, cfg?.holes ?? 3); return s.took.reduce((a, b) => a + b, 0) + s.n; },
  done: (list, cfg) => at(list, cfg?.holes ?? 3).done,
  /** Leaving early can't win: every hole that isn't finished counts as the most there can be. `where`: the hole, the place, and the strokes at it so far. */
  unfinished: (sc, n, cfg, where) => Math.min(MOST * cfg.holes, n && where ? sc - int(where[3], 0, MOST, 0) + MOST * (cfg.holes - int(where[0], 0, 6, 0)) : MOST * cfg.holes),
  show: sc => sc, HOLES, at, MOST,
  shot: (rnd, n, cfg, list = []) => { const k = at(list, cfg?.holes ?? 3).n; return rnd() < [.12, .5, .6, .7][Math.min(3, k)] ? 1 : rnd() < .06 ? 2 : 0; },
  titles: { golf: ['Smooth putter', 'لمسة ناعمة'] },
};
