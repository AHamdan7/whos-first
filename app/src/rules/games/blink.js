import { int, shuffle } from '../util.js';
import { add, tally, any } from '../rules.js';
import { FOODS } from './odd.js';

export const blink = {
  min: 1, max: 15, mins: 3,
  late() {},          // joins at once: nothing to hand out
  cap: 50, first: 'look', paced: ['ask'],
  init: cfg => ({ of: int(cfg.rounds, 2, 6, 4) }),
  enter(G, step, env) {
    const r = env.rnd;
    if (step === 'look') {
      const total = 7 + G.round * 3, kinds = shuffle([...Array(FOODS).keys()], r).slice(0, 3 + Math.min(2, G.round - 1));
      const n = 2 + Math.floor(r() * Math.min(5, 1 + G.round)), slots = shuffle([...Array(25).keys()], r).slice(0, total);
      G.f = kinds[0];
      G.scene = slots.map((s, i) => [i < n ? G.f : any(kinds.slice(1), r), Math.round((s % 5) * 20 + 10 + (r() - .5) * 7), Math.round(Math.floor(s / 5) * 20 + 10 + (r() - .5) * 7), Math.round((r() - .5) * 50)]);
      const lo = Math.max(1, n - Math.floor(r() * 4));
      G.o = [0, 1, 2, 3].map(i => lo + i); G.c = G.o.indexOf(n); G.pick = {};
      return 5500;
    }
    if (step === 'ask') return 15000;
    G.right = Object.keys(G.pick).filter(id => G.pick[id] === G.c);
    for (const id of G.right) { add(G, id, 10); env.stat(id, 'blink', 1); }
    return 7000;
  },
  next: G => ({ look: 'ask', ask: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) { if (G.step !== 'ask' || id in G.pick || !(a.c >= 0 && a.c < 4)) return false; G.pick[id] = a.c | 0; return 'in'; },
  view: G => G.step === 'look' ? { scene: G.scene } : G.step === 'ask' ? { f: G.f, o: G.o } : { scene: G.scene, f: G.f, o: G.o, c: G.c, right: G.right, n: tally(4, Object.values(G.pick)) },
  bot: (G, id, env) => G.step === 'ask' ? { c: env.rnd() < .5 ? G.c : Math.floor(env.rnd() * 4) } : null,
};
