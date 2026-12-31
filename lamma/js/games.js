// The rules of every game. Pure logic: the room calls these, the screens only draw what view() hands out.
// enter(G, step, env) sets a step up and returns how long it lasts in ms (0 = wait for the master).
// act() returns false (ignored), true (kept, still playing), 'in' (this player is done) or { go, in, cut }.
import { int, shuffle, norm, startsWith, fits, rng, number } from './util.js';
import { CATS, LETTERS, QUIZ, PACKS, FORECAST, COUNT, DRAW, BOT_WORDS } from './content.js';

export const FOODS = 15;
const add = (G, id, n) => { G.pts[id] = (G.pts[id] ?? 0) + n; };
const tally = (n, picks) => { const c = Array(n).fill(0); for (const p of picks) if (p >= 0 && p < n) c[p]++; return c; };
const any = (a, r) => a[Math.floor(r() * a.length)];

// Takes `n` items not used recently, and starts the pile again when it runs out.
function deal(key, list, n, env) {
  const out = [];
  while (out.length < Math.min(n, list.length)) {
    const seen = env.used[key] ??= [];
    let left = list.map((_, i) => i).filter(i => !seen.includes(i) && !out.includes(i));
    if (!left.length) { env.used[key] = []; left = list.map((_, i) => i).filter(i => !out.includes(i)); }
    const i = any(left, env.rnd); out.push(i); env.used[key].push(i);
  }
  return out;
}

const letters = {
  cap: 100, first: 'spin', paced: ['write'],
  init(cfg, env) {
    const all = Object.keys(CATS), cats = all.filter(c => (cfg.cats ?? all).includes(c));
    return { of: int(cfg.rounds, 1, 6, 2), cats: cats.length >= 3 ? cats : all, script: LETTERS[cfg.script] ? cfg.script : 'both', secs: int(cfg.secs, 45, 240, 120), only: cfg.only ?? null, ci: 0 };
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
    if (G.step === 'hold') return Object.keys(G.ans).length ? 'check' : 'round';
    if (G.step === 'check') {
      do G.ci++; while (G.ci < G.cats.length && !this.rows(G, G.cats[G.ci]).length);
      return G.ci < G.cats.length ? 'check' : 'tally';
    }
    return 'round';
  },
  text: (G, c, id) => (G.ans[id]?.[c] ?? '').trim(),
  played(G, id) { return G.cats.some(c => this.text(G, c, id)); },
  rows(G, c) { return Object.keys(G.ans).filter(id => this.text(G, c, id)); },
  need: env => Math.max(2, Math.ceil(env.on.length / 3)),
  valid(G, c, id, env) {
    const t = this.text(G, c, id);
    return !!t && fits(t, G.L) && (G.doubts[c]?.[id]?.length ?? 0) < this.need(env);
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
    if (a.doubt && a.doubt !== id && this.text(G, c, a.doubt)) {
      const list = (G.doubts[c] ??= {})[a.doubt] ??= [];
      list.includes(id) ? list.splice(list.indexOf(id), 1) : list.push(id);
      return true;
    }
    if (a.fix && id === env.hostId && this.text(G, c, a.fix)) { (G.fixed[c] ??= {})[a.fix] = [0, 5, 10].includes(a.p) ? a.p : 0; return true; }
    if (a.ok && id === env.hostId && env.now - G.at < 700) return false;      // a double tap must not skip a box
    if (a.ok && id === env.hostId) return { go: this.next(G) };
    return a.ok ? 'in' : false;
  },
  view(G, env) {
    const v = { L: G.L, cats: G.cats, script: G.script, stop: G.stop };
    if (G.step === 'check') {
      const c = G.cats[G.ci];
      Object.assign(v, { ci: G.ci, cat: c, need: this.need(env), rows: this.rows(G, c).map(id => ({ id, t: this.text(G, c, id), p: this.points(G, c, id, env), d: G.doubts[c]?.[id] ?? [], bad: !startsWith(this.text(G, c, id), G.L), short: !fits(this.text(G, c, id), G.L) }))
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

// A quiz somebody in the family wrote. Faster right answers earn more, and a run of them earns extra. The writer sits out.
// Kinds of question: pick an answer, 'tf' true or false (a: 0 true, 1 false), 'num' closest number (a: the answer), and
// 'vote', which has no right answer: the family decides (who: vote for someone at the table, fun: no points).
export function cleanQuiz(x) {
  if (!x || !Array.isArray(x.list)) return null;
  const s = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const list = x.list.slice(0, 40).map(q => {
    const out = { q: s(q?.q, 160) }, o = (Array.isArray(q?.o) ? q.o : []).slice(0, 4).map(o => s(o, 70)), a = number(q?.a);
    if (!out.q) return null;
    if (q.k === 'tf') Object.assign(out, { k: 'tf', a: a === 1 ? 1 : 0 });
    else if (q.k === 'num') { if (a === null) return null; Object.assign(out, { k: 'num', a }); }
    else if (q.k === 'vote') { if (!q.who && o.filter(Boolean).length < 2) return null; Object.assign(out, { k: 'vote' }, q.who ? { who: 1 } : { o: o.filter(Boolean) }, q.fun ? { fun: 1 } : {}); }
    else { if (!o[0] || !o[1]) return null; out.o = o.filter(Boolean); }
    if (/^[0-9a-f]{16}$/.test(q.p) && /^[\w+/]{22}==$/.test(q.pk)) { Object.assign(out, { p: q.p, pk: q.pk }); if (q.blur) out.blur = 1; }
    if (q.x2 && !out.fun) out.x2 = 1;
    if (s(q.note, 200)) out.note = s(q.note, 200);
    return out;
  }).filter(Boolean);
  return list.length ? { name: s(x.name, 16), secs: [15, 20, 30].includes(x.secs) ? x.secs : 20, t: Number(x.t) || 0, list } : null;
}
const NEAR = [800, 600, 400];       // closest-number questions: 1,000 for spot on, then these for the nearest three
const VOTE = 500;                   // matching the family's favourite in a vote. Speed doesn't count
const family = {
  cap: 100, first: 'read', paced: [], grace: 2500,       // a moment to change a slip once the last answer is in
  init(cfg) { const z = cleanQuiz(cfg.quiz) ?? { list: [], secs: 20 }; return { of: z.list.length, list: z.list, secs: z.secs, by: z.name ?? '', run: {} }; },
  enter(G, step, env) {
    const Q = G.list[G.round - 1];
    if (step === 'read') {
      const o = Q.k === 'tf' ? ['✓', '✗'] : Q.k === 'num' ? [] : Q.who ? env.all : Q.o, order = Q.k ? o.map((_, i) => i) : shuffle(o.map((_, i) => i), env.rnd);
      Object.assign(G, { q: Q.q, o: order.map(i => o[i]), c: Q.k === 'tf' ? Q.a : Q.k ? -1 : order.indexOf(0), pick: {}, won: {}, near: [], top: [] });
      return Q.p || Q.x2 ? 5000 : 4000;
    }
    if (step === 'ask') return G.secs * 1000;
    const base = {};
    if (Q.k === 'vote') {              // the most popular answers are the ones to match; runs of right answers carry on untouched
      const n = tally(G.o.length, Object.values(G.pick).map(p => p.c)), hi = Math.max(0, ...n);
      G.top = n.flatMap((x, i) => hi && x === hi ? [i] : []); G.right = Object.keys(G.pick).filter(id => G.top.includes(G.pick[id].c));
      if (!Q.fun) for (const id of G.right) { G.won[id] = VOTE * (Q.x2 ? 2 : 1); add(G, id, G.won[id]); }
      return 0;
    }
    if (Q.k === 'num') {
      const far = id => Math.abs(G.pick[id].v - Q.a), ids = Object.keys(G.pick).sort((a, b) => far(a) - far(b));
      for (const id of ids) { const rank = ids.filter(o => far(o) < far(id)).length; if (rank < 3) { base[id] = far(id) === 0 ? 1000 : NEAR[rank]; G.near.push([id, G.pick[id].v]); } }
      G.near = G.near.slice(0, 3); G.right = ids.filter(id => far(id) === far(ids[0]));
    } else {
      G.right = Object.keys(G.pick).filter(id => G.pick[id].c === G.c);
      for (const id of G.right) base[id] = Math.max(500, Math.round(1000 - 500 * G.pick[id].ms / (G.secs * 1000)));
    }
    for (const id of Object.keys(G.run)) if (!G.right.includes(id)) G.run[id] = 0;
    for (const id of G.right) { G.run[id] = (G.run[id] ?? 0) + 1; env.stat(id, 'quiz', 1); }
    for (const id in base) { G.won[id] = base[id] * (Q.x2 ? 2 : 1) + Math.min(Math.max(0, (G.run[id] ?? 0) - 1), 5) * 100; add(G, id, G.won[id]); }
    return 0;                       // no clock: the family talks it over, and the master moves on
  },
  next: G => ({ read: 'ask', ask: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a, env) {
    if (G.step !== 'ask') return false;
    // Answers can change until time is up. The last one counts, timed from when it was tapped, even if messages arrive out of order.
    const was = G.pick[id], at = Number.isFinite(a.ms) ? a.ms : 0;
    if (was && at < was.at) return false;
    if (G.list[G.round - 1].k === 'num') { const v = number(a.v); if (v === null) return false; G.pick[id] = { v, at }; return 'in'; }
    if (!(a.c >= 0 && a.c < G.o.length) || was?.c === (a.c | 0)) return false;
    // Timed on the player's own phone, so a slow connection costs nothing, but never more generous than it was sent.
    const here = Math.max(0, G.secs * 1000 + env.added - env.left);
    G.pick[id] = { c: a.c | 0, ms: Number.isFinite(a.ms) ? Math.min(here, Math.max(0, a.ms)) : here, at };
    return 'in';
  },
  view(G) {
    const { k, x2, p, pk, blur, note, a, who, fun } = G.list[G.round - 1], v = { q: G.q, by: G.by, k, x2, p, pk, blur, who, fun };
    if (G.step !== 'read') v.o = G.o;
    if (G.step === 'reveal') Object.assign(v, { c: G.c, right: G.right, won: G.won, run: G.run, pts: G.pts, in: Object.keys(G.in ?? {}), note, n: tally(G.o.length, Object.values(G.pick).map(p => p.c)) }, k === 'num' ? { a, near: G.near } : k === 'vote' ? { top: G.top } : {});
    return v;
  },
  bot(G, id, env) {
    if (G.step !== 'ask') return null;
    const Q = G.list[G.round - 1];
    if (Q.k === 'num') return { v: Math.round(Q.a * (.6 + env.rnd() * .8)) };
    return { c: env.rnd() < .6 && G.c >= 0 ? G.c : Math.floor(env.rnd() * G.o.length) };
  },
};

const quiz = {
  cap: 100, first: 'ask', paced: ['ask'],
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
  act(G, id, a) {
    if (G.step !== 'ask' || G.pick[id] || !(a.c >= 0 && a.c < G.o.length)) return false;
    const x2 = !!a.x2 && !G.dbl[id];
    if (x2) G.dbl[id] = G.round;
    G.pick[id] = { c: a.c | 0, x2 };
    return 'in';
  },
  view(G) {
    const v = { pack: G.pack, q: G.q, o: G.o, dbl: Object.keys(G.dbl).filter(id => G.dbl[id] < G.round || G.step === 'reveal') };
    if (G.step === 'reveal') Object.assign(v, { c: G.c, right: G.right, n: tally(G.o.length, Object.values(G.pick).map(p => p.c)) });
    return v;
  },
  bot: (G, id, env) => G.step === 'ask' ? { c: env.rnd() < .55 ? G.c : Math.floor(env.rnd() * G.o.length), x2: env.rnd() < .15 } : null,
};

const forecast = {
  cap: 100, first: 'ask', paced: ['ask'],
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
    if (G.step !== 'ask' || G.pick[id] || !ok(a.me) || !ok(a.them)) return false;
    G.pick[id] = { me: a.me | 0, them: a.them | 0 };
    return 'in';
  },
  view(G) { const v = { q: G.q, o: G.o }; if (G.step === 'reveal') Object.assign(v, { n: G.n, top: G.top, right: G.right }); return v; },
  bot: (G, id, env) => G.step === 'ask' ? { me: Math.floor(env.rnd() ** 1.7 * 4), them: Math.floor(env.rnd() ** 1.4 * 4) } : null,
};

const count = {
  played: (G, id) => G.pick[id]?.g != null,
  cap: 50, first: 'ask', paced: ['ask'],
  init(cfg, env) { const of = int(cfg.rounds, 1, 6, 3); return { of, list: deal('count', COUNT, of, env) }; },
  enter(G, step, env) {
    if (step === 'ask') { [G.q, G.max] = COUNT[G.list[G.round - 1]]; G.pick = {}; return 45000; }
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
  view(G) { const v = { q: G.q, max: G.max }; if (G.step === 'reveal') Object.assign(v, { nums: G.nums, total: G.total, best: G.best, near: G.near }); return v; },
  bot(G, id, env) {
    if (G.step !== 'ask') return null;
    const one = () => Math.round(G.max * (.08 + env.rnd() * .3));
    return { n: one(), g: Math.round(env.on.length * G.max * (.12 + env.rnd() * .22)) };
  },
};

// Drawings travel as short lists of whole numbers from 0 to 100, so fifteen of them still fit in one small message.
function tidy(strokes) {
  let left = 420; const out = [];
  for (const s of Array.isArray(strokes) ? strokes.slice(0, 40) : []) {
    if (!Array.isArray(s) || left < 2) continue;
    const pts = s.slice(0, left - left % 2).map(v => int(v, 0, 100, 0));
    if (pts.length % 2) pts.pop();
    if (pts.length) { out.push(pts); left -= pts.length; }
  }
  return out;
}
// A pretend player's blind drawing: the right parts, in slightly the wrong places.
function scribble(prompt, r) {
  const j = n => (r() - .5) * n, at = (dx, dy, ...pts) => pts.map((v, i) => Math.max(0, Math.min(100, Math.round(v + (i % 2 ? dy : dx) + j(3)))));
  const ring = (x, y, w, h = w) => { const s = [], a0 = r() * 6; for (let i = 0; i <= 16; i++) { const a = a0 + i / 15 * 6.3; s.push(x + Math.cos(a) * w, y + Math.sin(a) * h); } return at(j(9), j(9), ...s); };
  const part = (...pts) => at(j(11), j(11), ...pts);
  if (prompt === 7) return [ring(50, 74, 19, 16), ring(50, 46, 13, 11), ring(50, 26, 9), part(38, 17, 62, 17), part(43, 17, 43, 5, 57, 5, 57, 17), part(47, 25, 47, 27), part(54, 25, 54, 27), part(51, 29, 63, 31, 51, 32), part(38, 46, 22, 36), part(62, 46, 78, 34), part(4, 92, 16, 88, 28, 93, 42, 89, 58, 93, 74, 89, 94, 92), ring(86, 14, 8)];
  if (prompt === 11) return [ring(27, 56, 15, 11), ring(37, 38, 8), part(44, 36, 54, 39, 44, 41), part(38, 36, 38, 38), part(13, 54, 3, 46, 6, 60), part(24, 66, 23, 80), part(31, 66, 32, 80), ring(75, 58, 15, 11), ring(65, 40, 8), part(58, 38, 48, 34, 57, 43), part(64, 37, 64, 39), part(89, 56, 98, 47, 96, 62), part(72, 68, 71, 81), part(79, 68, 80, 81), part(46, 20, 49, 26), part(53, 18, 52, 25)];
  const wheels = [ring(26, 78, 14), ring(76, 78, 14), part(26, 78, 42, 58, 66, 58, 76, 78), part(42, 58, 50, 78, 66, 58), part(66, 58, 68, 48, 76, 47)];
  return [...wheels, ring(46, 44, 16, 10), ring(63, 28, 9, 8), part(57, 22, 55, 11, 62, 20), part(66, 20, 71, 11, 71, 23), part(31, 43, 20, 34, 24, 20), part(41, 53, 44, 70), part(55, 50, 68, 48), part(60, 27, 60, 29), part(67, 27, 67, 29), part(70, 31, 82, 29), part(70, 33, 81, 35)];
}
const draw = {
  played: (G, id) => G.art[id]?.length > 0,
  cap: 100, first: 'draw', paced: ['draw', 'vote'],
  init(cfg, env) { const of = int(cfg.rounds, 1, 4, 2); return { of, list: Array.isArray(cfg.only) ? shuffle([0, 7, 11], env.rnd).slice(0, of) : deal('draw', DRAW, of, env) }; },
  enter(G, step, env) {
    if (step === 'draw') { G.q = DRAW[G.list[G.round - 1]]; G.art = {}; G.vote = {}; G.show = []; return 40000; }
    if (step === 'hold') return 1600;
    if (step === 'vote') { G.show = shuffle(Object.keys(G.art), env.rnd); return 40000; }
    G.votes = tally(G.show.length, Object.values(G.vote));
    G.show.forEach((id, i) => { add(G, id, G.votes[i] * 10); if (G.votes[i]) env.stat(id, 'draw', G.votes[i]); });
    for (const id in G.vote) add(G, id, 5);
    return 16000;
  },
  next: G => ({ draw: 'hold', hold: Object.keys(G.art).length > 1 ? 'vote' : 'round', vote: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) {
    if (G.step === 'draw' || G.step === 'hold') {
      if (!a.s) return false;
      const s = tidy(a.s);
      if (s.length || a.pass) G.art[id] = s;
      return a.fin || G.step === 'hold' ? 'in' : true;
    }
    if (G.step !== 'vote' || !(a.v >= 0 && a.v < G.show.length) || G.show[a.v] === id) return false;
    G.vote[id] = a.v | 0;
    return 'in';
  },
  view(G) {
    const v = { q: G.q };
    if (G.step === 'vote') v.pics = G.show.map(id => ({ s: G.art[id] }));
    if (G.step === 'reveal') v.pics = G.show.map((id, i) => ({ s: G.art[id], id, n: G.votes[i] }));
    return v;
  },
  bot(G, id, env) {
    const r = env.rnd;
    if (G.step === 'draw') return { s: scribble(G.list[G.round - 1], r), fin: 1 };
    if (G.step === 'vote') { const ok = G.show.map((o, i) => i).filter(i => G.show[i] !== id); return ok.length ? { v: any(ok, r) } : null; }
    return G.step === 'hold' ? { s: G.art[id] ?? [] } : null;
  },
};

const odd = {
  played: (G, id) => G.hits[id] > 0,
  cap: 50, first: 'play', paced: [],
  init: () => ({ of: 1, n: 0 }),
  enter(G, step, env) {
    if (step === 'play') { G.seed = Math.floor(env.rnd() * 1e9); G.hits = {}; return 28000; }     // the first 3 seconds are the countdown
    if (step === 'hold') return 1500;
    for (const id in G.hits) { add(G, id, G.hits[id]); env.stat(id, 'odd', G.hits[id] / 10); }
    return 10000;
  },
  next: G => ({ play: 'hold', hold: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) {
    if (G.step !== 'play' && G.step !== 'hold') return false;
    G.hits[id] = Math.max(G.hits[id] ?? 0, int(a.n, 0, 60, 0));
    return G.step === 'hold' ? 'in' : true;
  },
  view(G) { const v = { seed: G.seed }; if (G.step === 'reveal') v.hits = G.hits; return v; },
  bot: (G, id, env) => ({ n: (G.hits[id] ?? 0) + (env.rnd() < .7 ? 1 : 0) }),
};
// Grid number `i` of the race: every phone gets the same faces in the same places.
export function oddGrid(seed, i) {
  const r = rng(seed + i * 7919), side = Math.min(6, 3 + Math.floor(i / 3));
  const food = Math.floor(r() * FOODS), base = Math.floor(r() * 4), diff = (base + 1 + Math.floor(r() * 3)) % 4;
  return { side, food, base, diff, at: Math.floor(r() * side * side) };
}

const blink = {
  cap: 50, first: 'look', paced: ['ask'],
  init: cfg => ({ of: int(cfg.rounds, 2, 6, 4) }),
  enter(G, step, env) {
    const r = env.rnd;
    if (step === 'look') {
      const total = 7 + G.round * 3, kinds = shuffle([...Array(FOODS).keys()], r).slice(0, 3 + Math.min(2, G.round - 1));
      const n = 2 + Math.floor(r() * Math.min(5, 1 + G.round)), slots = shuffle([...Array(25).keys()], r).slice(0, total);
      G.f = kinds[0];
      G.scene = slots.map((s, i) => [i < n ? G.f : any(kinds.slice(1), r), Math.round((s % 5) * 20 + 10 + (r() - .5) * 7), Math.round(Math.floor(s / 5) * 20 + 10 + (r() - .5) * 7), Math.round((r() - .5) * 50)]);
      const lo = Math.max(1, n - Math.floor(r() * 4));
      G.o = [0, 1, 2, 3].map(i => lo + i); G.c = G.o.indexOf(n); G.pick = {};
      return 5500;
    }
    if (step === 'ask') return 15000;
    G.right = Object.keys(G.pick).filter(id => G.pick[id] === G.c);
    for (const id of G.right) { add(G, id, 10); env.stat(id, 'blink', 1); }
    return 7000;
  },
  next: G => ({ look: 'ask', ask: 'reveal', reveal: 'round' })[G.step],
  act(G, id, a) { if (G.step !== 'ask' || id in G.pick || !(a.c >= 0 && a.c < 4)) return false; G.pick[id] = a.c | 0; return 'in'; },
  view: G => G.step === 'look' ? { scene: G.scene } : G.step === 'ask' ? { f: G.f, o: G.o } : { scene: G.scene, f: G.f, o: G.o, c: G.c, right: G.right, n: tally(4, Object.values(G.pick)) },
  bot: (G, id, env) => G.step === 'ask' ? { c: env.rnd() < .5 ? G.c : Math.floor(env.rnd() * 4) } : null,
};

// Who's First? The master asks out loud, everyone buzzes, and the earliest tap (on the master's clock) answers.
const buzz = {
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

export const GAMES = { letters, family, quiz, forecast, draw, count, odd, blink, buzz };
