import { int, norm, startsWith, fits } from '../util.js';
import { add, any, deal } from '../rules.js';
import { CATS, LETTERS, BOT_WORDS, USUAL } from '../content/letters.js';

export const letters = {
  min: 2, max: 15, mins: 12,
  master: (G, a) => G.step === 'check' && !!(a.fix || a.ok),          // the master's job, even when they only watch
  late() {},          // joins at once: nothing to hand out
  cap: 100, first: 'spin', paced: ['write'],
  init(cfg, env) {
    const order = [...USUAL, ...Object.keys(CATS).filter(c => !USUAL.includes(c))], all = USUAL, cats = order.filter(c => (cfg.cats ?? all).includes(c));
    return { of: int(cfg.rounds, 1, 6, 2), cats: cats.length >= 3 ? cats : all, script: LETTERS[cfg.script] ? cfg.script : 'both', secs: int(cfg.secs, 45, 240, 120), only: cfg.only ?? (env.easy ? Object.keys(BOT_WORDS) : null), ci: 0 };
  },
  enter(G, step, env) {
    if (step === 'spin') {
      const list = LETTERS[G.script], easy = G.only ? list.map((l, i) => i).filter(i => G.only.includes(list[i].en)) : null;
      const fresh = easy?.filter(i => !(G.had ?? []).includes(i));
      const i = fresh?.length ? any(fresh, env.rnd) : deal('letters-' + G.script, list, 1, env)[0];
      (G.had ??= []).push(i); G.L = list[i];
      Object.assign(G, { ans: {}, stop: null, ci: 0, doubts: {}, fixed: {}, gain: {} });
      return 4200;
    }
    if (step === 'write') return G.secs * 1000;
    if (step === 'hold') return 1600;
    if (step === 'check') { G.at = env.now; return 0; }              // no clock: the family talks it over, and the master moves on
    for (const id in G.ans) { const s = G.cats.reduce((a, c) => a + this.points(G, c, id, env), 0); G.gain[id] = s; add(G, id, s); }
    return 8000;
  },
  next(G) {
    if (G.step === 'spin') return 'write';
    if (G.step === 'write') return 'hold';
    if (G.step === 'hold') { const i = G.cats.findIndex(c => this.rows(G, c).length); G.ci = Math.max(0, i); return i >= 0 ? 'check' : 'round'; }       // straight to the first box anyone wrote in
    if (G.step === 'check') {
      do G.ci++; while (G.ci < G.cats.length && !this.rows(G, G.cats[G.ci]).length);
      return G.ci < G.cats.length ? 'check' : 'tally';
    }
    return 'round';
  },
  early: { check: 'tally' },
  text: (G, c, id) => (G.ans[id]?.[c] ?? '').trim(),
  played(G, id) { return G.cats.some(c => this.text(G, c, id)); },
  rows(G, c) { return Object.keys(G.ans).filter(id => this.text(G, c, id)); },
  // Who isn't sure about an answer. The same word twice is one thing to doubt, whoever wrote it.
  doubted(G, c, id) { return G.doubts[c]?.[norm(this.text(G, c, id))] ?? []; },
  same(G, c, a, b) { return norm(this.text(G, c, a)) === norm(this.text(G, c, b)); },
  need: env => Math.max(1, Math.min(2, env.on.length - 1), Math.ceil(env.on.length / 3)),       // with two people, one is enough: nobody else could
  valid(G, c, id, env) {
    const t = this.text(G, c, id);
    return !!t && fits(t, G.L) && this.doubted(G, c, id).length < this.need(env);
  },
  points(G, c, id, env) {
    const set = G.fixed[c]?.[id];
    if (set !== undefined) return set;
    if (!this.valid(G, c, id, env)) return 0;
    const me = norm(this.text(G, c, id));
    return this.rows(G, c).some(o => o !== id && this.valid(G, c, o, env) && norm(this.text(G, c, o)) === me) ? 5 : 10;
  },
  act(G, id, a, env) {
    if ((G.step === 'write' || G.step === 'hold') && a.d) {
      const d = {};
      for (const c of G.cats) d[c] = String(a.d[c] ?? '').slice(0, 40);
      if (G.step === 'hold' && !G.cats.some(c => d[c].trim())) return 'in';        // an empty sheet at the bell never wipes a full one
      G.ans[id] = d;
      if (G.step === 'write' && a.stop) {
        if (!G.cats.every(c => fits(d[c], G.L))) return true;
        if (G.stop) return 'in';
        G.stop = id; env.stat(id, 'letters', 1);
        return { in: true, cut: 10000 };
      }
      return G.step === 'hold' ? 'in' : true;
    }
    if (G.step !== 'check') return false;
    const c = G.cats[G.ci];
    if (a.doubt && this.text(G, c, a.doubt) && !(this.text(G, c, id) && this.same(G, c, a.doubt, id))) {
      const list = (G.doubts[c] ??= {})[norm(this.text(G, c, a.doubt))] ??= [];
      const had = list.includes(id), want = a.on === undefined ? !had : !!a.on;
      if (want && !had) list.push(id); if (!want && had) list.splice(list.indexOf(id), 1);
      return true;
    }
    if (a.fix && a.p && id === env.hostId && this.same(G, c, a.fix, id) && !this.rows(G, c).some(o => o !== id && this.same(G, c, o, id))) return false;      // nobody says a word counts that only they wrote. They may always say it doesn't
    if (a.fix && id === env.hostId && this.text(G, c, a.fix)) {       // it counts, it doesn't, or back to what the family says: for everyone who wrote it
      for (const o of this.rows(G, c)) if (this.same(G, c, a.fix, o)) { if (a.p === null) delete G.fixed[c]?.[o]; else (G.fixed[c] ??= {})[o] = [0, 5, 10].includes(a.p) ? a.p : 0; }
      return true;
    }
    if (a.ok && id === env.hostId && env.now - G.at < 700) return false;      // a double tap must not skip a box
    if (a.ok && id === env.hostId) return { go: this.next(G) };
    return a.ok ? 'in' : false;
  },
  view(G, env) {
    const v = { L: G.L, cats: G.cats, script: G.script, stop: G.stop };
    if (G.step === 'check') {
      const c = G.cats[G.ci];
      Object.assign(v, { ci: G.ci, cat: c, need: this.need(env), rows: this.rows(G, c).map(id => ({ id, t: this.text(G, c, id), p: this.points(G, c, id, env), d: this.doubted(G, c, id), ...(G.fixed[c]?.[id] !== undefined ? { fx: 1 } : {}), bad: !startsWith(this.text(G, c, id), G.L), short: !fits(this.text(G, c, id), G.L) }))
        .sort((x, y) => y.p - x.p || norm(x.t).localeCompare(norm(y.t))) });
    }
    if (G.step === 'tally') v.gain = G.gain;
    return v;
  },
  stats(G, env) { for (const id in G.pts) env.stat(id, 'letters', G.pts[id] / 100); },
  bot(G, id, env, seen) {
    const r = env.rnd, bank = BOT_WORDS[G.L.en];
    if (G.step === 'write') {
      const d = {}; for (const c of G.cats) d[c] = bank && r() < Math.min(.95, .25 + seen * .12) ? (G.ans[id]?.[c] || any(bank[c], r)) : G.ans[id]?.[c] ?? '';
      return { d };
    }
    return G.step === 'hold' ? { d: G.ans[id] ?? {} } : G.step === 'check' ? { ok: 1 } : null;
  },
};
