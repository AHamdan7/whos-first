import { int } from '../util.js';
import { add, tally, deal } from '../rules.js';
import { FORECAST } from '../content/forecast.js';

export const forecast = {
  min: 3, max: 15, mins: 4,
  late() {},          // joins at once: nothing to hand out
  cap: 100, first: 'ask', paced: ['ask'], grace: 2500, tap: ['reveal'],
  init(cfg, env) { const of = int(cfg.rounds, 2, 8, 4); return { of, list: deal('forecast', FORECAST, of, env) }; },
  enter(G, step, env) {
    if (step === 'ask') { [G.q, G.o] = FORECAST[G.list[G.round - 1]]; G.pick = {}; return 40000; }
    G.n = tally(G.o.length, Object.values(G.pick).map(p => p.me));
    const top = Math.max(...G.n);
    G.top = top ? G.n.flatMap((n, i) => n === top ? [i] : []) : [];
    G.right = Object.keys(G.pick).filter(id => G.top.includes(G.pick[id].them));
    for (const id of G.right) { add(G, id, 10); env.stat(id, 'forecast', 1); }
    return 11000;
  },
  next: G => G.step === 'ask' ? 'reveal' : 'round',
  act(G, id, a) {
    const ok = v => v >= 0 && v < G.o.length;
    if (G.step !== 'ask' || !ok(a.me) || !ok(a.them)) return false;
    const was = G.pick[id], at = Number.isFinite(a.ms) ? a.ms : 0;       // both can change until time is up
    if (was && (at < was.at || was.me === (a.me | 0) && was.them === (a.them | 0))) return false;
    G.pick[id] = { me: a.me | 0, them: a.them | 0, at };
    return 'in';
  },
  secret: (G, id) => { const p = G.pick?.[id]; return p ? { me: p.me, them: p.them } : null; },
  view(G) { const v = { q: G.q, o: G.o }; if (G.step === 'reveal') Object.assign(v, { n: G.n, top: G.top, right: G.right, pts: G.pts }); return v; },
  bot: (G, id, env) => G.step === 'ask' ? { me: Math.floor(env.rnd() ** 1.7 * 4), them: Math.floor(env.rnd() ** 1.4 * 4) } : null,
};
