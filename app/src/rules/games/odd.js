import { int, rng, shuffle } from '../util.js';
import { add } from '../rules.js';

/** The patterns, in the order they're drawn in src/games/odd/patterns.tsx. Each is one drawing with one thing that can change: how far something is turned, or how full it is.
 *  `least` and `most`: how different the odd one is at the end and at the start. `round`: where it's back where it began, or 0 when it has two ends. */
export const PATTERNS = [
  { id: 'tile', most: 45, least: 16, round: 90 }, { id: 'glass', most: .5, least: .13, round: 0 }, { id: 'leaf', most: 70, least: 14, round: 0 },
  { id: 'lantern', most: .6, least: .17, round: 0 }, { id: 'moon', most: 150, least: 20, round: 360 }, { id: 'clock', most: 160, least: 24, round: 360 },
];
const LOW = { glass: .2, leaf: -60, lantern: .15 }, HIGH = { glass: .95, leaf: 60, lantern: 1 };

export const odd = {
  min: 1, max: 15, mins: 2,
  late() {},          // joins at once: nothing to hand out
  played: (G, id) => G.hits[id] > 0,
  cap: 50, first: 'play', paced: [], quiet: () => true,
  init: cfg => ({ of: int(cfg.rounds, 1, 3, 1), n: 0 }),
  enter(G, step, env) {
    if (step === 'play') { G.seed = Math.floor(env.rnd() * 1e9); G.hits = {}; return 28000; }     // the first 3 seconds are the countdown
    if (step === 'hold') return 1500;
    for (const id in G.hits) { add(G, id, G.hits[id]); env.stat(id, 'odd', G.hits[id] / 10); }
    return 9000;
  },
  next: G => ({ play: 'hold', hold: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) {
    if (G.step !== 'play' && G.step !== 'hold') return false;
    G.hits[id] = Math.max(G.hits[id] ?? 0, int(a.n, 0, 60, 0));
    return G.step === 'hold' ? 'in' : true;
  },
  view(G) { const v = { seed: G.seed }; if (G.step === 'reveal') Object.assign(v, { hits: G.hits, pts: G.pts }); return v; },
  // A phone that comes back in the middle carries on from where it was.
  secret: (G, id) => G.step === 'play' ? { n: G.hits[id] ?? 0 } : null,
  bot: (G, id, env) => ({ n: (G.hits[id] ?? 0) + (env.rnd() < .7 ? 1 : 0) }),
};
/** Page number `i` of the race, the same on every phone: how many across, which pattern, how it looks, how the odd one looks, and where that is. */
export function oddGrid(seed, i) {
  const r = rng(seed + i * 7919), side = Math.min(6, 3 + Math.floor(i / 3)), n = PATTERNS.length, set = Math.floor(i / n), mix = k => shuffle([...Array(n).keys()], rng(seed + 31 * k + 5));
  // All the patterns in turn, in a new order each time, and never the same one twice running.
  const order = mix(set); if (set && order[0] === mix(set - 1)[n - 1]) [order[0], order[1]] = [order[1], order[0]]; const kind = order[i % n];
  const p = PATTERNS[kind], gap = p.least + (p.most - p.least) * .84 ** i, way = r() < .5 ? -1 : 1; let base, diff;
  if (p.round) { base = Math.round(r() * 360) % 360; diff = base + way * gap; }
  else { const lo = LOW[p.id], hi = HIGH[p.id], room = hi - lo - gap; base = lo + r() * room + (way < 0 ? gap : 0); diff = base + way * gap; }
  return { side, kind, base, diff, at: Math.floor(r() * side * side) };
}
