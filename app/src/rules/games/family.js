import { halves, int, shuffle, number } from '../util.js';
import { add, tally } from '../rules.js';

// A quiz somebody in the family wrote. Faster right answers earn more, and a run of them earns extra. The writer sits out.
// Kinds of question: pick an answer, 'tf' true or false (a: 0 true, 1 false), 'num' closest number (a: the answer), and
// 'vote', which has no right answer: the family votes, just for fun and never for points (who: vote for someone at the table).
export function cleanQuiz(x) {
  if (!x || !Array.isArray(x.list)) return null;
  const s = (v, n) => { const x = String(v ?? '').replace(/\s+/g, ' ').trim(); return halves(x)?.map(h => h.slice(0, n).trim()).join(' · ') ?? x.slice(0, n); };
  const list = x.list.slice(0, 40).map(q => {
    const out = { q: s(q?.q, 160) }, o = (Array.isArray(q?.o) ? q.o : []).slice(0, 4).map(o => s(o, 70)), a = number(q?.a);
    if (!out.q) return null;
    if (q.k === 'tf') Object.assign(out, { k: 'tf', a: a === 1 ? 1 : 0 });
    else if (q.k === 'num') { if (a === null) return null; Object.assign(out, { k: 'num', a }); }
    else if (q.k === 'vote') { if (!q.who && o.filter(Boolean).length < 2) return null; Object.assign(out, { k: 'vote' }, q.who ? { who: 1 } : { o: o.filter(Boolean) }); }
    else { if (!o[0] || !o[1]) return null; out.o = o.filter(Boolean); }
    if (/^[0-9a-f]{16}$/.test(q.p) && /^[\w+/]{22}==$/.test(q.pk)) { Object.assign(out, { p: q.p, pk: q.pk }); if (q.blur) out.blur = 1; }
    if (q.x2 && out.k !== 'vote') out.x2 = 1;
    if (s(q.note, 200)) out.note = s(q.note, 200);
    return out;
  }).filter(Boolean);
  return list.length ? { name: s(x.name, 16), secs: [15, 20, 30].includes(x.secs) ? x.secs : 20, t: Number(x.t) || 0, list } : null;
}
export const onlyVotes = x => ({ ...x, list: Array.isArray(x?.list) ? x.list.filter(q => q?.k === 'vote') : [] });
const NEAR = [800, 600, 400];       // closest-number questions: 1,000 for spot on, then these for the nearest three
// The master sets the pace: seconds to read, to answer, and between questions. 0 means it waits for the master.
export const TIMES = { read: [0, 60, 2, 12], secs: [5, 120, 5, 30], gap: [0, 60, 5, 0] };
const timed = (k, v) => int(v, TIMES[k][0], TIMES[k][1], TIMES[k][3]);
export const family = {
  min: 2, max: 15, mins: 10,
  late() {},          // joins at once: nothing to hand out
  played: G => G.list[G.round - 1].k !== 'vote',       // joining in with a bonus vote never counts as playing for 0
  cap: 100, first: 'read', paced: [], tap: ['read', 'reveal'], grace: 2500,       // a moment to change a slip once the last answer is in
  init(cfg) { const z = cleanQuiz(cfg.quiz) ?? { list: [], secs: 20 }; return { of: z.list.length, list: z.list, read: timed('read', cfg.read), secs: timed('secs', cfg.secs), gap: timed('gap', cfg.gap), by: z.name ?? '', run: {} }; },
  enter(G, step, env) {
    const Q = G.list[G.round - 1];
    if (step === 'read') {
      const o = Q.k === 'tf' ? ['✓', '✗'] : Q.k === 'num' ? [] : Q.who ? env.all : Q.o, order = Q.k ? o.map((_, i) => i) : shuffle(o.map((_, i) => i), env.rnd);
      Object.assign(G, { q: Q.q, o: order.map(i => o[i]), c: Q.k === 'tf' ? Q.a : Q.k ? -1 : order.indexOf(0), pick: {}, won: {}, near: [], top: [] });
      return (G.read ?? TIMES.read[3]) * 1000;
    }
    if (step === 'ask') return (G.span = G.secs) * 1000;       // kept, in case the master changes the time halfway through a question
    const base = {}, gap = (G.gap ?? 0) * 1000, span = G.span ?? G.secs;
    if (Q.k === 'vote') {              // a bonus question: no points, and runs of right answers carry on untouched
      const n = tally(G.o.length, Object.values(G.pick).map(p => p.c)), hi = Math.max(0, ...n);
      G.top = n.flatMap((x, i) => hi && x === hi ? [i] : []); G.right = [];
      return gap;
    }
    if (Q.k === 'num') {
      const far = id => Math.abs(G.pick[id].v - Q.a), ids = Object.keys(G.pick).sort((a, b) => far(a) - far(b));
      for (const id of ids) { const rank = ids.filter(o => far(o) < far(id)).length; if (rank < 3) { base[id] = far(id) === 0 ? 1000 : NEAR[rank]; G.near.push([id, G.pick[id].v]); } }
      G.near = G.near.slice(0, 3); G.right = ids.filter(id => far(id) === far(ids[0]));
    } else {
      G.right = Object.keys(G.pick).filter(id => G.pick[id].c === G.c);
      for (const id of G.right) base[id] = Math.max(500, Math.round(1000 - 500 * G.pick[id].ms / (span * 1000)));
    }
    for (const id of Object.keys(G.run)) if (!G.right.includes(id)) G.run[id] = 0;
    for (const id of G.right) { G.run[id] = (G.run[id] ?? 0) + 1; env.stat(id, 'quiz', 1); }
    for (const id in base) { G.won[id] = base[id] * (Q.x2 ? 2 : 1) + Math.min(Math.max(0, (G.run[id] ?? 0) - 1), 5) * 100; add(G, id, G.won[id]); }
    return gap;                     // usually no clock: the family talks it over, and the master moves on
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
    const here = Math.max(0, (G.span ?? G.secs) * 1000 + env.added - env.left);
    G.pick[id] = { c: a.c | 0, ms: Number.isFinite(a.ms) ? Math.min(here, Math.max(0, a.ms)) : here, at };
    return 'in';
  },
  // My own answer, for a phone that was closed and opened again. Never a vote: nobody's is sent anywhere.
  secret: (G, id) => { const p = G.pick?.[id]; return p && G.list[G.round - 1].k !== 'vote' ? p.v === undefined ? { c: p.c } : { v: p.v } : null; },
  view(G) {
    const { k, x2, p, pk, blur, note, a, who } = G.list[G.round - 1], v = { q: G.q, by: G.by, k, x2, p, pk, blur, who };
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
