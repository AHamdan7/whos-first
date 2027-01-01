import { int, shuffle } from '../util.js';
import { add, deal } from '../rules.js';
import { ALOUD } from '../content/aloud.js';

// Who's First? Someone asks out loud on the call, everyone else rings, and the earliest tap (on the clock all phones share) answers.
// Whoever asks is `ask`: the master, or everyone in turn. They have a card with a question, in case they don't have one of their own, and say whether the answer was right.
const card = (G, id) => id === G.ask && G.list[G.round - 1] !== undefined ? { card: ALOUD[G.list[G.round - 1]] } : null;
const WAIT = 700;       // ms
export const buzz = {
  min: 3, max: 15, mins: 5,
  master: (G, a) => !!(a.right || a.wrong || a.again || a.none || a.other) && G.ask === G.host,
  late() {},          // joins at once: nothing to hand out
  played: (G, id) => G.tried.includes(id),
  cap: 50, first: 'open', paced: [],
  init(cfg, env) { const of = int(cfg.rounds, 3, 20, 5); return { of, tried: [], host: env.hostId, line: cfg.turns ? shuffle(env.on, env.rnd) : null, list: deal('aloud', ALOUD, of, env) }; },
  enter(G, step, env) {
    G.host = env.hostId;
    if (step === 'open') {
      if (!G.again) Object.assign(G, { q: [], out: [], only: null, won: null, ask: G.line ? [...G.line.slice((G.round - 1) % G.line.length), ...G.line].find(id => env.on.includes(id)) ?? env.hostId : env.hostId });
      G.again = false; G.openAt = env.now; G.shut = 0; return 0;
    }
    if (step === 'answer') { G.q.sort((a, b) => a.t - b.t); return 0; }
    if (G.won) { add(G, G.won, 10); env.stat(G.won, 'buzz', 1); }
    return 5000;
  },
  next: G => ({ open: 'round', answer: 'won', won: 'round' })[G.step],
  // After the first ring, slower lines get a moment to deliver earlier ones. The step stays the same until then: a ring that's on its way belongs to this step, and would be refused in the next.
  // And if the phone of whoever asks goes away, the master takes over, and the question goes on.
  tick(G, env) {
    if (G.step === 'open' && G.shut && env.now >= G.shut) return { go: 'answer' };
    if (G.ask === env.hostId || env.on.includes(G.ask) || (G.step !== 'open' && G.step !== 'answer')) return false; G.ask = G.host = env.hostId; return true;
  },
  live: G => G.q.filter(x => !G.out.includes(x.id)),
  tied(G) { const [a, ...rest] = this.live(G); return a ? [a, ...rest.filter(b => b.t - a.t <= Math.max(15, Math.min(90, Math.hypot(a.e, b.e))))].map(x => x.id) : []; },
  act(G, id, a, env) {
    const asks = id === G.ask;
    if (G.step === 'open' && a.t) {
      if (asks || G.q.some(x => x.id === id) || G.out.includes(id) || (G.only && !G.only.includes(id))) return false;       // whoever asks knows the answer
      G.q.push({ id, t: Math.min(env.now, Math.max(G.openAt, +a.t || env.now)), e: int(a.e, 0, 500, 100) }); if (!G.tried.includes(id)) G.tried.push(id);
      G.shut ||= env.now + WAIT; return true;
    }
    if (!asks) return false;
    if (G.step === 'open' && G.shut) return false;
    if (a.other && G.step === 'open') { G.list[G.round - 1] = deal('aloud', ALOUD, 1, env)[0]; return { in: false }; }
    if (a.none && G.step === 'open') { G.won = null; return { go: 'won' }; }
    if (G.step !== 'answer') return false;
    const [cur] = this.live(G), close = this.tied(G);
    if (a.again) { if (close.length < 2) return false; G.only = close; G.q = G.q.filter(x => !G.only.includes(x.id)); G.again = true; return { go: 'open' }; }
    if (a.right) { G.won = cur?.id ?? null; return { go: 'won' }; }
    if (a.wrong && cur) {
      G.out.push(cur.id);
      if (this.live(G).length) return { go: 'answer' };
      if (env.on.every(p => p === G.ask || G.out.includes(p))) return { go: 'won' };
      G.only = null; G.again = true; return { go: 'open' };
    }
    return false;
  },
  view(G) {
    const v = { ask: G.ask, out: G.out, only: G.only, rang: G.step === 'open' && !!G.shut };
    if (G.step === 'answer') { const l = this.live(G), t = this.tied(G); Object.assign(v, { q: l.map(x => ({ id: x.id, ms: Math.round(x.t - l[0].t) })), tied: t.length > 1 ? t : [] }); }
    if (G.step === 'won') Object.assign(v, { won: G.won, pts: G.pts });
    return v;
  },
  secret: card, peek: card,
  bot(G, id, env, seen) {
    if (id === G.ask) return G.step === 'answer' && seen > 2 ? this.tied(G).length > 1 ? { again: 1 } : env.rnd() < .7 ? { right: 1 } : { wrong: 1 } : G.step === 'open' && seen > 25 ? { none: 1 } : null;
    return G.step === 'open' && seen > 1 && env.rnd() < .3 ? { t: env.now, e: 20 } : null;
  },
};
