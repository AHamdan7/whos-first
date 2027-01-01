import { int, shuffle } from '../util.js';
import { add, tally, deal } from '../rules.js';
import { QUIZ, PACKS } from '../content/quiz.js';

export const quiz = {
  min: 1, max: 15, mins: 5,
  late() {},          // joins at once: nothing to hand out
  cap: 100, first: 'ask', paced: ['ask'], grace: 2500, tap: ['reveal'],       // a moment to change a slip, and the master may move on from the answer
  init(cfg, env) {
    const packs = Object.keys(PACKS).filter(p => (cfg.packs ?? Object.keys(PACKS)).includes(p));
    const own = (Array.isArray(cfg.own) ? cfg.own : []).slice(0, 30).map(q => ['own', [String(q.q).slice(0, 140), ''], q.o.slice(0, 4).map(o => [String(o).slice(0, 60), ''])]);
    const pool = QUIZ.filter(q => !packs.length && !own.length || packs.includes(q[0]));
    const want = int(cfg.rounds, 3, 15, 8), mine = shuffle(own, env.rnd).slice(0, want);
    const rest = deal('quiz', QUIZ, QUIZ.length, { rnd: env.rnd, used: { quiz: [...(env.used.quiz ?? [])] } }).map(i => QUIZ[i]).filter(q => pool.includes(q)).slice(0, want - mine.length);
    for (const q of rest) { const u = env.used.quiz ??= []; if (u.length >= QUIZ.length - 5) u.splice(0, 15); u.push(QUIZ.indexOf(q)); }
    const list = shuffle([...mine, ...rest], env.rnd);
    return { of: list.length, list, dbl: {} };
  },
  enter(G, step, env) {
    if (step === 'ask') {
      const [pack, q, opts] = G.list[G.round - 1], order = shuffle(opts.map((_, i) => i), env.rnd);
      Object.assign(G, { pack, q, o: order.map(i => opts[i]), c: order.indexOf(0), pick: {} });
      return 25000;
    }
    G.right = Object.keys(G.pick).filter(id => G.pick[id].c === G.c);
    for (const id of G.right) { add(G, id, G.pick[id].x2 ? 20 : 10); env.stat(id, 'quiz', 1); }
    return 8000;
  },
  next: G => G.step === 'ask' ? 'reveal' : 'round',
  // An answer can change until time is up, and so can the double. The last one tapped counts, even if messages arrive out of order.
  act(G, id, a) {
    if (G.step !== 'ask' || !(a.c >= 0 && a.c < G.o.length)) return false;
    const was = G.pick[id], at = Number.isFinite(a.ms) ? a.ms : 0, c = a.c | 0, mine = G.dbl[id] === G.round, x2 = !!a.x2 && (mine || !G.dbl[id]);
    if (was && (at < was.at || was.c === c && was.x2 === x2)) return false;
    if (x2) G.dbl[id] = G.round; else if (mine) delete G.dbl[id];
    G.pick[id] = { c, x2, at };
    return 'in';
  },
  secret: (G, id) => { const p = G.pick?.[id]; return p ? { c: p.c, ...(p.x2 ? { x2: 1 } : {}) } : null; },       // my own answer, for a phone that was closed and opened again
  view(G) {
    const v = { pack: G.pack, q: G.q, o: G.o, dbl: Object.keys(G.dbl).filter(id => G.dbl[id] < G.round || G.step === 'reveal') };
    if (G.step === 'reveal') Object.assign(v, { c: G.c, right: G.right, pts: G.pts, n: tally(G.o.length, Object.values(G.pick).map(p => p.c)) });
    return v;
  },
  bot: (G, id, env) => G.step === 'ask' ? { c: env.rnd() < .55 ? G.c : Math.floor(env.rnd() * G.o.length), x2: env.rnd() < .15 } : null,
};
