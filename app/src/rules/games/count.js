import { int, shuffle } from '../util.js';
import { add, deal } from '../rules.js';
import { COUNT } from '../content/count.js';

export const count = {
  min: 3, max: 15, mins: 4,
  late() {},          // joins at once: nothing to hand out
  played: (G, id) => G.pick[id]?.g != null,
  cap: 50, first: 'ask', paced: ['ask'],
  init(cfg, env) { const of = int(cfg.rounds, 1, 6, 3); return { of, list: deal('count', COUNT, of, env) }; },
  enter(G, step, env) {
    if (step === 'ask') { [G.q, G.max, G.home = 0] = COUNT[G.list[G.round - 1]]; G.pick = {}; return 45000; }
    const all = Object.entries(G.pick);
    G.nums = shuffle(all.map(([, p]) => p.n).filter(n => n !== null), env.rnd);
    G.total = G.nums.reduce((a, b) => a + b, 0);
    const far = all.filter(([, p]) => p.g !== null).map(([id, p]) => ({ id, g: p.g, d: Math.abs(p.g - G.total) })).sort((a, b) => a.d - b.d);
    const ds = [...new Set(far.map(f => f.d))];
    G.best = far.filter(f => f.d === ds[0]); G.near = far.filter(f => ds.length > 1 && f.d === ds[1]);
    for (const f of G.best) { add(G, f.id, 20); env.stat(f.id, 'count', 1); }
    for (const f of G.near) add(G, f.id, 10);
    return 13000;
  },
  next: G => G.step === 'ask' ? 'reveal' : 'round',
  act(G, id, a) {
    if (G.step !== 'ask' || G.pick[id]) return false;
    G.pick[id] = { g: int(a.g, 0, G.max * 15, null), n: int(a.n, 0, G.max, null) };
    return 'in';
  },
  secret: (G, id) => G.step === 'ask' && G.pick[id] || null,       // what I sent, back to me alone
  view(G) { const v = { q: G.q, max: G.max, home: G.home }; if (G.step === 'reveal') Object.assign(v, { nums: G.nums, total: G.total, best: G.best, near: G.near }); return v; },
  bot(G, id, env) {
    if (G.step !== 'ask') return null;
    const one = () => Math.round(G.max * (.08 + env.rnd() * .3));
    return { n: one(), g: Math.round(env.on.length * G.max * (.12 + env.rnd() * .22)) };
  },
};
