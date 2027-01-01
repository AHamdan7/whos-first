import { shuffle } from '../util.js';
import { add, tally } from '../rules.js';

// Guess the baby. Everyone sees a photo and picks who it is. The person in it plays along, and scores for each one they fool.
export const baby = {
  min: 3, max: 15, mins: 4,
  late() {},          // joins at once: nothing to hand out
  hush: 1, cap: 50, first: 'ask', paced: ['ask'],
  init(cfg, env) { const list = shuffle(cfg.photos ?? [], env.rnd).slice(0, 15); return { of: Math.max(1, list.length), list }; },
  enter(G, step, env) {
    const x = G.list[G.round - 1]; if (!x) return 500;
    if (step === 'ask') { G.o = shuffle([x.id, ...shuffle(env.all.filter(id => id !== x.id), env.rnd).slice(0, 3)], env.rnd); G.pick = {}; return 30000; }
    const c = G.c = G.o.indexOf(x.id), all = Object.keys(G.pick).filter(id => id !== x.id); G.right = all.filter(id => G.pick[id] === c);
    G.plus = {}; for (const id of G.right) { add(G, id, G.plus[id] = 10); env.stat(id, 'baby', 1); }
    const n = Math.min(10, 2 * (all.length - G.right.length)); if (n) add(G, x.id, G.plus[x.id] = n);
    return 9000;
  },
  next: G => G.step === 'ask' ? 'reveal' : 'round',
  act(G, id, a) { if (G.step !== 'ask' || id in G.pick || !(a.c >= 0 && a.c < G.o.length)) return false; G.pick[id] = a.c | 0; return 'in'; },
  view(G) {
    const x = G.list[G.round - 1]; if (!x) return { o: [] };
    const v = { p: x.p, pk: x.pk, o: G.o }; if (G.step === 'reveal') Object.assign(v, { c: G.c, own: x.id, right: G.right, plus: G.plus, pts: G.pts, n: tally(G.o.length, Object.entries(G.pick).filter(([id]) => id !== x.id).map(([, c]) => c)) }); return v;
  },
  secret: (G, id) => G.step === 'ask' && G.list[G.round - 1]?.id === id ? { own: 1 } : null,
  bot: (G, id, env) => G.step === 'ask' && G.o?.length ? { c: Math.floor(env.rnd() * G.o.length) } : null,
};
