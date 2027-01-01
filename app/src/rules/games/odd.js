import { int, rng } from '../util.js';
import { add } from '../rules.js';

export const FOODS = 15;
export const odd = {
  min: 1, max: 15, mins: 1,
  late() {},          // joins at once: nothing to hand out
  played: (G, id) => G.hits[id] > 0,
  cap: 50, first: 'play', paced: [],
  init: () => ({ of: 1, n: 0 }),
  enter(G, step, env) {
    if (step === 'play') { G.seed = Math.floor(env.rnd() * 1e9); G.hits = {}; return 28000; }     // the first 3 seconds are the countdown
    if (step === 'hold') return 1500;
    for (const id in G.hits) { add(G, id, G.hits[id]); env.stat(id, 'odd', G.hits[id] / 10); }
    return 10000;
  },
  next: G => ({ play: 'hold', hold: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) {
    if (G.step !== 'play' && G.step !== 'hold') return false;
    G.hits[id] = Math.max(G.hits[id] ?? 0, int(a.n, 0, 60, 0));
    return G.step === 'hold' ? 'in' : true;
  },
  view(G) { const v = { seed: G.seed }; if (G.step === 'reveal') v.hits = G.hits; return v; },
  bot: (G, id, env) => ({ n: (G.hits[id] ?? 0) + (env.rnd() < .7 ? 1 : 0) }),
};
// Grid number `i` of the race: every phone gets the same faces in the same places.
export function oddGrid(seed, i) {
  const r = rng(seed + i * 7919), side = Math.min(6, 3 + Math.floor(i / 3));
  const food = Math.floor(r() * FOODS), base = Math.floor(r() * 4), diff = (base + 1 + Math.floor(r() * 3)) % 4;
  return { side, food, base, diff, at: Math.floor(r() * side * side) };
}
