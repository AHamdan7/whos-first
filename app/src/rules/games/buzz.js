import { int } from '../util.js';
import { add } from '../rules.js';

// Who's First? The master asks out loud, everyone buzzes, and the earliest tap (on the master's clock) answers.
export const buzz = {
  min: 2, max: 15, mins: 5,
  master: (G, a) => !!(a.right || a.wrong || a.again || a.none),
  late() {},          // joins at once: nothing to hand out
  cap: 50, first: 'open', paced: [],
  init: cfg => ({ of: int(cfg.rounds, 3, 20, 5) }),
  enter(G, step, env) {
    if (step === 'open') { if (!G.again) Object.assign(G, { q: [], out: [], only: null, won: null }); G.again = false; G.openAt = env.now; return 0; }
    if (step === 'settle') return 700;           // slower connections get a moment to deliver earlier taps
    if (step === 'answer') { G.q.sort((a, b) => a.t - b.t); return 0; }
    if (G.won) { add(G, G.won, 10); env.stat(G.won, 'buzz', 1); }
    return 5000;
  },
  next: G => ({ open: 'round', settle: 'answer', answer: 'won', won: 'round' })[G.step],
  live: G => G.q.filter(x => !G.out.includes(x.id)),
  tied(G) { const [a, ...rest] = this.live(G); return a ? [a, ...rest.filter(b => b.t - a.t <= Math.max(15, Math.min(120, a.e + b.e)))].map(x => x.id) : []; },
  act(G, id, a, env) {
    const master = id === env.hostId;
    if ((G.step === 'open' || G.step === 'settle') && a.t) {
      if (G.q.some(x => x.id === id) || G.out.includes(id) || (G.only && !G.only.includes(id))) return false;
      G.q.push({ id, t: Math.min(env.now, Math.max(G.openAt, +a.t || env.now)), e: int(a.e, 0, 500, 100) });
      return G.step === 'open' ? { go: 'settle' } : true;
    }
    if (master && a.none && G.step === 'open') { G.won = null; return { go: 'won' }; }
    if (!master || G.step !== 'answer') return false;
    const [cur] = this.live(G);
    if (a.again) { G.only = this.tied(G); G.q = G.q.filter(x => !G.only.includes(x.id)); G.again = true; return { go: 'open' }; }
    if (a.right) { G.won = cur?.id ?? null; return { go: 'won' }; }
    if (a.wrong && cur) {
      G.out.push(cur.id);
      if (this.live(G).length) return { go: 'answer' };
      if (env.on.every(p => G.out.includes(p))) return { go: 'won' };
      G.only = null; G.again = true; return { go: 'open' };
    }
    return false;
  },
  view(G) {
    const v = { out: G.out, only: G.only };
    if (G.step === 'answer') { const l = this.live(G), t = this.tied(G); Object.assign(v, { q: l.map(x => ({ id: x.id, ms: Math.round(x.t - l[0].t) })), tied: t.length > 1 ? t : [] }); }
    if (G.step === 'won') v.won = G.won;
    return v;
  },
  bot: (G, id, env, seen) => G.step === 'open' && seen > 1 && env.rnd() < .3 ? { t: env.now, e: 20 } : null,
};
