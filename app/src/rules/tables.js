// Two tables at once, and then a final, for a game made for one table. Each table is a whole small game (`G.t0`, `G.t1`, and `G.t2` for the final), and is given the same `G` and `env` it would get from the room.
// The room has one clock. Here it's a long step of an hour, and the tables keep their own times on it: so a pause, a phone that was asleep, another phone taking over and "more time" are right at every table, without doing anything.
import { add } from './rules.js';
import { shuffle } from './util.js';

export const HOUR = 3600000, LIMIT = 180000;         // when one table is done, the other has three more minutes
// Tonight's points: a place in the final, or else at your own table. Out of 100.
const FINAL = [100, 80, 70, 60], TABLE = [60, 55, 50, 42, 35, 29, 24, 20], TOP = 2, DEALT = 5;
const now = env => HOUR - env.left, people = s => s.who.length > 0;

export const twoTables = (one, most) => ({
  /** Lends a table what the room would give it: its people, and who has done something. */
  use(G, k, env, t, f) {
    const T = G['t' + k]; T.seats = T.chairs.map(i => G.seats[i]); const ids = T.seats.flatMap(s => s.who); T.in = Object.fromEntries(ids.filter(id => G.in[id]).map(id => [id, 1]));
    const r = f(T, { ...env, now: t, on: env.on.filter(id => ids.includes(id)), left: Math.max(0, (T.end ?? 0) - t), added: 0 });
    for (const s of T.seats.slice(T.chairs.length)) { T.chairs.push(G.seats.length); G.seats.push(s); }         // someone new sat down
    delete T.seats; delete T.in; return r;
  },
  lay: (G, k, at, size) => { G['t' + k] = { chairs: at, size, no: k * 1000, round: 1, of: 1, goal: false, solo: true, who: 'any', pile: G.pile, lead: -1, pts: {}, sit: [] }; },
  go(G, k, step, env, t) {
    const T = G['t' + k]; T.step = step; T.no++; const ms = this.use(G, k, env, t, (T, e) => one.enter(T, step, e));
    T.dur = Math.round(ms * (one.paced.includes(step) ? env.pace ?? 1 : 1)); T.end = t + T.dur; if (step !== 'over') return;
    // Everyone's place, by what's left in their hand. A seat nobody sits in any more comes after the people.
    const left = this.use(G, k, env, t, T => T.hands.map((h, s) => one.left(h) + (s === T.won ? -1e6 : h.length / 100) + (people(T.seats[s]) ? 0 : 1e5)));
    T.place = T.chairs.map((_, s) => s).sort((a, b) => left[a] - left[b]).map(s => T.chairs[s]); if (k < 2) G.limit ??= t + LIMIT;
  },
  // The table runs out of time, or the master moves it on.
  push(G, k, env, t) { const T = G['t' + k], n = this.use(G, k, env, t, (T, e) => one.next(T, e)); n === 'round' ? T.done = 1 : this.go(G, k, n, env, t); },
  stop(G, k, env, t) { const T = G['t' + k]; T.cut = 1; this.go(G, k, this.use(G, k, env, t, T => one.stop(T)), env, t); },
  live: G => G.step === 'final' ? [2] : G.step === 'tables' ? [0, 1].filter(k => !G['t' + k].done) : [],
  mine(G, id) { const i = G.seats.findIndex(s => s.who.includes(id)); return i < 0 ? -1 : (G.step === 'final' || G.step === 'over' ? [2] : [0, 1]).find(k => G['t' + k].chairs.includes(i)) ?? -1; },

  enter(G, step, env) {
    if (step === 'deal') { const all = G.seats.map((_, i) => i), half = Math.ceil(all.length / 2); this.lay(G, 0, all.slice(0, half), G.size); this.lay(G, 1, all.slice(half), G.size); G.of = 1; return 7000; }
    if (step === 'tables' || step === 'final') { if (G[step === 'final' ? 't2' : 't0'].step) return env.left; for (const k of this.live(G)) this.go(G, k, 'deal', env, 0); return HOUR; }
    const give = (T, l, from) => T.place.forEach((i, n) => { if (n >= from) for (const id of G.seats[i].who) add(G, id, l[n] ?? l.at(-1)); });
    if (step === 'mid') {
      G.pts = {}; G.shut = 1; give(G.t0, TABLE, 0); give(G.t1, TABLE, 0);
      // The best two of each table, sitting between each other.
      const [a, b] = [G.t0, G.t1].map(T => T.place.slice(0, TOP)); this.lay(G, 2, shuffle([a, b], env.rnd).reduce((x, y) => x.flatMap((i, n) => [i, y[n]])), DEALT); return 10000;
    }
    G.pts = {}; give(G.t0, TABLE, TOP); give(G.t1, TABLE, TOP); give(G.t2, FINAL, 0); return G.t2.dur;
  },
  next(G, env) {
    if (G.step === 'deal') return 'tables'; if (G.step === 'mid') return 'final'; if (G.step === 'over') return 'round';
    const t = now(env), l = this.live(G), is = k => G['t' + k].step === 'over';
    if (env.left <= 0) for (const k of l) { if (!is(k)) this.stop(G, k, env, t); G['t' + k].done = 1; }          // an hour is enough
    else { const my = this.mine(G, env.hostId), k = l.includes(my) ? my : l[0]; if (k !== undefined) this.push(G, k, env, t); }
    return this.after(G) ?? G.step;
  },
  /** Moves one table on by itself: for tests. */
  nudge(G, k, env) { this.push(G, k, env, now(env)); },
  after: G => G.step === 'final' ? (G.t2.step === 'over' ? 'over' : null) : G.t0.done && G.t1.done ? 'mid' : null,
  tick(G, env) {
    const t = now(env); let did = false;
    for (const k of this.live(G)) {
      const T = G['t' + k], r = this.use(G, k, env, t, (T, e) => one.tick(T, e)); did ||= !!r;
      if (r?.go) this.go(G, k, r.go, env, t); else if (k < 2 && T.step === 'turn' && t >= G.limit) { this.stop(G, k, env, t); did = true; } else if (t >= T.end) { this.push(G, k, env, t); did = true; }
    }
    const go = this.live(G).length || G.step === 'tables' ? this.after(G) : null; return go ? { go } : did;
  },
  // A move says which step of its table it's for (`no`), because the room's own number stays the same all along.
  act(G, id, a, env) {
    const k = this.live(G).length ? this.mine(G, id) : -1, T = G['t' + k], t = now(env); if (!T || T.step !== 'turn' || a.no !== T.no) return false;
    const r = this.use(G, k, env, t, (T, e) => one.act(T, id, a, e)); if (!r) return false;
    G.in[id] = 1; if (r.go) this.go(G, k, r.go, env, t); const go = k > 1 && this.after(G); return go ? { go } : true;
  },
  /** Someone new goes to the smaller table, while there's a place. After that they watch. */
  late(G, p, env) {
    if (G.step !== 'deal' && G.step !== 'tables') return false;
    const k = [0, 1].filter(k => G['t' + k].step !== 'over' && !G['t' + k].done && (G['t' + k].chairs.length < most || G['t' + k].chairs.some(i => !people(G.seats[i])))).sort((a, b) => G['t' + a].chairs.length - G['t' + b].chairs.length)[0];
    return k === undefined ? false : this.use(G, k, env, now(env), (T, e) => one.late(T, p, e));
  },
  view(G, env) {
    const t = now(env), show = k => { const T = G['t' + k], on = T.hands && G.step !== 'mid'; return { k, at: T.chairs, no: T.no, ...(T.place ? { place: T.place } : {}), ...(T.done ? { done: 1 } : {}), ...(T.cut ? { cut: 1 } : {}), ...(on ? { ...this.use(G, k, env, t, T => one.view(T)), step: T.step, dur: T.dur, end: env.now + (G.step === 'over' ? env.left : T.end - t) } : {}) }; };
    return { two: 1, tabs: (G.step === 'final' || G.step === 'over' ? [2] : [0, 1]).map(show), ...(G.step === 'mid' ? { fin: G.t2.chairs } : {}), ...(G.step === 'tables' && G.limit ? { limit: env.now + G.limit - t } : {}) };
  },
  secret(G, id, env) { const k = this.mine(G, id); return k < 0 || G.step === 'mid' || G['t' + k].done ? null : this.use(G, k, env, now(env), T => one.secret(T, id)); },
  bot(G, id, env) { const k = this.live(G).length ? this.mine(G, id) : -1, T = G['t' + k]; if (!T || T.step !== 'turn') return null; const a = this.use(G, k, env, now(env), (T, e) => one.bot(T, id, e)); return a && { ...a, no: T.no }; },
});
