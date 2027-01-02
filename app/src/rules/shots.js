import { int } from './util.js';
import { add } from './rules.js';

// One set of rules for every sport. Everyone plays at once, each on their own phone, on the same course. A phone works out its own shots and sends totals;
// then the best shot of the game is shown to all. A sport is a course: src/rules/courses/<id>.js.
//   { id, secs: a number or secs(cfg), shots: how many or null, max: the highest score, or max(cfg), lower: fewest wins, cap, mins,
//     clean(cfg): its settings, seed(rnd, cfg): the same course for everyone, add(list, cfg): the score from the list of shots so far, done(list, cfg): finished?, if that isn't simply `shots`,
//     points(sc, cfg): what a score is worth in points, if that isn't simply the score, fit(sc, cfg): a score made possible, if an older copy of the app may send one that isn't, way(cfg): a name for the way it's played, if there are several,
//     unfinished(sc, n, cfg, at): the score of someone who didn't finish, and where they were, show(sc): how a score is written, shot(rnd, n, cfg, list): one shot by a pretend player, titles }
/** A moment to get ready, and a moment at the end for what's still in the air. ms */
export const LEAD = 3000, SPARE = 2500, REPLAY = 6500;
/** How long a replay may be, as text. */
export const MOST = 24000;
const PLACES = 4;       // numbers in `at`

export function sport(course) {
  const time = cfg => (typeof course.secs === 'function' ? course.secs(cfg) : course.secs) * 1000, top = cfg => typeof course.max === 'function' ? course.max(cfg) : course.max, whole = (v, most) => Number.isInteger(v) && v >= 0 && v <= most, cfgOf = G => G.cfg;
  const mine = (G, id) => G.p[id] ??= { sc: 0, n: 0 };
  /** The score that counts in the end, whether or not they got there. */
  const last = (G, id) => { const p = G.p[id]; return p?.done && !p.cut ? p.sc : course.unfinished ? course.unfinished(p?.sc ?? 0, p?.n ?? 0, cfgOf(G), p?.at) : p?.sc ?? 0; };
  /** Adds the scores up, once. */
  const total = (G, env) => {
    if (G.sum) return; G.sum = {}; for (const id of new Set([...Object.keys(G.p), ...env.on])) if (!G.sit.includes(id)) G.sum[id] = last(G, id);
    const all = Object.entries(G.sum).filter(([id]) => G.p[id]?.n), best = course.lower ? Math.min(...all.map(x => x[1])) : Math.max(0, ...all.map(x => x[1]));
    if (course.lower && best >= top(G.cfg)) return;       // nobody finished anything
    // Where the fewest wins, points come from how far off the best someone is: none at the worst there can be.
    for (const [id, sc] of all) { const pts = course.points ? course.points(sc, G.cfg) : course.lower ? Math.round(100 * (1 - (sc - best) / Math.max(1, top(G.cfg) - best))) : sc; if (pts > 0) add(G, id, pts); if (sc === best && sc > 0) env.stat(id, course.id, 1); }
  };
  /** Everything that moves by itself follows `start`. A pause moves it on, so a gate is where it was. More time doesn't. */
  const shift = (G, env) => { if (G.step !== 'play' || !env.left) return false; const end = env.now + env.left, gone = end - G.end - (env.added - G.more); if (gone > 60) G.start += gone; if (Math.abs(end - G.end) > 60) { G.end = end; G.more = env.added; } return gone > 60; };
  return {
    shift, min: 1, max: 15, mins: course.mins ?? 3, long: (n, cfg) => Math.max(course.mins ?? 3, Math.ceil((typeof course.secs === 'function' ? course.secs(course.clean?.(cfg ?? {}) ?? {}) : course.secs) / 60)), cap: course.cap ?? 50, first: 'play', paced: [], grace: 1500, titles: course.titles, way: cfg => course.way?.(cfg),
    /** Scores go out together, once a second, not each time somebody sends one. */
    quiet: a => a.sc !== undefined || a.end !== undefined || !!a.at,
    late: (G, p, env) => G.step === 'play' && env.left > SPARE + Math.min(60000, time(G.cfg) * .8),
    played: (G, id) => (G.p[id]?.n ?? 0) > 0,
    init(cfg, env) { const c = course.clean?.(cfg) ?? {}; return { of: 1, cfg: c, seed: course.seed(env.rnd, c), p: {}, best: null, path: null, start: 0, end: 0, more: 0, told: 0, news: 0 }; },
    enter(G, step, env) {
      if (step === 'play') { const ms = time(G.cfg); G.start = env.now + LEAD; G.end = env.now + LEAD + ms + SPARE; G.more = env.added; for (const id of env.on) mine(G, id); return LEAD + ms + SPARE; }
      total(G, env); return G.path ? REPLAY : 2600;       // the way it went may still be on its way
    },
    /** Also when there was no best shot to show. */ early: { play: 'best' },
    // A best shot is worth showing, if there is one.
    next: G => G.step === 'play' && G.best?.v > 0 ? 'best' : 'round',
    tick(G, env) {
      if (shift(G, env)) return true;
      if (G.news && env.now - G.told >= 1000) { G.told = env.now; G.news = 0; return true; } return false;
    },
    act(G, id, a, env) {
      if (a.path) {
        if (G.best?.id !== id || G.path || G.step !== 'play' && G.step !== 'best') return false; const ok = Number.isInteger(a.path.dt) && a.path.p && typeof a.path.p === 'object' && JSON.stringify(a.path).length <= MOST;
        if (!ok) { G.best.got = -1; return true; } G.path = a.path; G.best.got = 1; return G.step === 'best' ? { go: 'best' } : true;
      }
      if (G.step !== 'play') return false; const p = mine(G, id), end = a.end !== undefined, raw = end ? a.end : a.sc, sc = course.fit ? course.fit(raw, G.cfg) : raw; if (p.done) return false;
      if (Array.isArray(a.at) && a.at.length <= PLACES && a.at.every(v => Number.isInteger(v) && Math.abs(v) < 1e6)) { p.at = a.at; G.news = 1; if (sc === undefined) return true; }
      if (!whole(sc, top(G.cfg)) || !whole(a.n, 9999)) return false;
      // Any number higher than the last will do, never "exactly one more": one lost message would freeze a score for good.
      if (end ? a.n < p.n : a.n <= p.n) return Array.isArray(a.at);
      p.sc = sc; p.n = a.n; G.news = 1; if (!end) return true;
      p.done = 1; if (a.cut) p.cut = 1;       // out of time, rather than finished
      if (whole(a.best, 1e6) && a.best > (G.best?.v ?? 0)) { G.best = { id, v: a.best }; G.path = null; G.news = 0; G.told = env.now; return { in: true }; } return 'in';
    },
    view(G) {
      const v = { seed: G.seed, cfg: G.cfg, secs: time(G.cfg) / 1000, start: G.start, spare: SPARE, best: G.best, p: G.p };
      return G.step === 'best' ? { ...v, path: G.path, sum: G.sum } : v;
    },
    bot(G, id, env) {
      if (G.step !== 'play' || env.now < G.start || G.p[id]?.done) return null; const b = (G.bots ??= {})[id] ??= { t: 0, l: [] }; if (env.now < b.t) return null; b.t = env.now + 6000 + env.rnd() * 4000;
      if (b.l.length || env.now > G.start + 3000) b.l.push(course.shot(env.rnd, b.l.length, G.cfg, b.l)); else return null;
      const sc = course.add(b.l, G.cfg), n = b.l.length; return (course.done ? course.done(b.l, G.cfg) : n >= course.shots && course.shots) ? { end: sc, n, best: 0 } : { sc, n, ...course.place && { at: course.place(b.l, G.cfg) } };
    },
  };
}
/** Has this person finished? */
export const over = (course, list, cfg) => course.done ? !!course.done(list, cfg) : !!course.shots && list.length >= course.shots;
export { int };
