import { int, shuffle } from '../util.js';
import { add, tally } from '../rules.js';

// Blink: look at a shelf, a table or a market stall; the light goes out; one question about what stood there.
/** How many different things there are. Their drawings and names, in this order, are in src/games/blink/things.tsx. */
export const THINGS = 18;
/** Three rows of five places each. */
const ROWS = 3, COLS = 5;
/** What can be asked: how many of one thing, which one wasn't there, what stood to the right of something. */
const ASKS = ['many', 'gone', 'next'];

/** Which of its three looks a kind of thing has this round. */
export const lookOf = (kind, round) => (kind * 2 + round) % 3;

export const blink = {
  min: 1, max: 15, mins: 3,
  late() {},          // joins at once: nothing to hand out
  cap: 50, first: 'look', paced: ['look', 'ask'], grace: 2500,
  init(cfg, env) { const of = int(cfg.rounds, 2, 6, 4), q = []; while (q.length < of) { const more = shuffle(ASKS, env.rnd); if (more[0] === q.at(-1)) more.reverse(); q.push(...more); } return { of, asks: q.slice(0, of), places: shuffle([0, 1, 2], env.rnd) }; },
  enter(G, step, env) {
    const r = env.rnd;
    if (step === 'look') {
      const total = Math.min(ROWS * COLS - 1, 5 + G.round * 2), kinds = shuffle([...Array(THINGS).keys()], r), q = G.asks[G.round - 1];
      let spots = shuffle([...Array(ROWS * COLS).keys()], r).slice(0, total), on, o, c, f = null;
      if (q === 'many') {
        const n = 2 + Math.floor(r() * Math.min(4, 1 + G.round)), lo = Math.max(1, n - Math.floor(r() * 4)); f = kinds[0];
        on = spots.map((_, i) => i < n ? f : kinds[1 + (i - n) % Math.max(3, total - n - (G.round > 2 ? 2 : 1))]); o = [0, 1, 2, 3].map(i => lo + i); c = o.indexOf(n);
      } else if (q === 'gone') {
        on = spots.map((_, i) => kinds[i]); o = shuffle([...kinds.slice(0, 3), kinds[total]], r); c = o.indexOf(kinds[total]);
      } else {
        const row = Math.floor(r() * ROWS), col = Math.floor(r() * (COLS - 1)), a = row * COLS + col; spots = [a, a + 1, ...spots.filter(s => s !== a && s !== a + 1)].slice(0, total);
        on = spots.map((_, i) => kinds[i]); f = kinds[0]; o = shuffle([kinds[1], ...kinds.slice(2, 5)], r); c = o.indexOf(kinds[1]);
      }
      // Each: what it is, which place, how far off the middle of it, and which of its looks: the same one for every one of its kind, and in the question.
      const scene = spots.map((s, i) => [on[i], s, Math.round((r() - .5) * 8), lookOf(on[i], G.round)]).sort((a, b) => a[1] - b[1]);
      Object.assign(G, { at: G.places[(G.round - 1) % 3], q, f, o, c, scene, pick: {}, right: [] });
      return 5200;
    }
    if (step === 'ask') return 12000;
    G.right = Object.keys(G.pick).filter(id => G.pick[id].c === G.c);
    for (const id of G.right) { add(G, id, 10); env.stat(id, 'blink', 1); }
    return 7000;
  },
  next: G => ({ look: 'ask', ask: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) {
    if (G.step !== 'ask' || !(a.c >= 0 && a.c < 4)) return false;
    const was = G.pick[id], at = Number.isFinite(a.ms) ? a.ms : 0, c = a.c | 0; if (was && (at < was.at || was.c === c)) return false;
    G.pick[id] = { c, at }; return 'in';
  },
  view(G) {
    if (G.step === 'look') return { at: G.at, scene: G.scene };
    const v = { at: G.at, q: G.q, f: G.f, o: G.o };
    return G.step === 'ask' ? v : { ...v, scene: G.scene, c: G.c, right: G.right, n: tally(4, Object.values(G.pick).map(p => p.c)), pts: G.pts };
  },
  secret: (G, id) => G.step !== 'look' && G.pick[id] ? { c: G.pick[id].c } : null,        // a phone that comes back sees what it chose
  bot: (G, id, env) => G.step === 'ask' ? { c: env.rnd() < .5 ? G.c : Math.floor(env.rnd() * 4) } : null,
};
