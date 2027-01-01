import { int, norm } from '../util.js';
import { add, any, deal } from '../rules.js';
import { seatOf, lateSeat } from '../seats.js';
import { WORDS } from '../content/words.js';
import { INKS, EDGE } from '../ink.js';
import { levelOf } from '../content/levels.js';
import { SKETCHES } from '../content/sketches.js';

// Sketch and Guess. One person draws live, everyone else types what they think it is.
// Three ways to play (`mode`): 'solo', everyone for themselves. 'teams': the artist's side guesses first, and the others may steal in the last 15 seconds.
// 'loud': nobody types, and the artist taps the face of whoever said it.
export { INKS, RUBBER, EDGE, linesOf } from '../ink.js';
export const STEAL = 15000;
// The words of each level, by their place in WORDS. What a pretend player knows how to draw is used when someone tries it alone.
const LEVELS = [0, 1, 2].map(l => WORDS.map((_, i) => i).filter(i => levelOf(WORDS[i][0]) === l)), DRAWN = WORDS.map((_, i) => i).filter(i => SKETCHES[WORDS[i][0]]);
const one = (key, list, env) => list[deal(key, list, 1, env)[0]];
const cleanOp = o => !Array.isArray(o) ? null : o[0] === 'u' || o[0] === 'c' ? [o[0]] : o[0] === 'l' && o.length > 5 && o.length <= 164 && o.length % 2 === 0 ? ['l', int(o[1], 0, 9999, 0), int(o[2], 0, INKS - 1, 0), int(o[3], 0, 2, 1), ...o.slice(4).map(v => int(v, 0, EDGE, 0))] : null;
const apart = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let prev = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const was = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = was; } } return row[b.length]; };
export const guessed = (text, word) => { const g = norm(text), d = Math.min(...word.map(w => { const n = norm(w), x = apart(g, n); return x === 0 || x === 1 && n.length > 4 ? 0 : x <= (n.length > 5 ? 2 : 1) && n.length > 2 ? 1 : 2; })); return g ? d : 2; };       // 0 right, 1 close, 2 no
const mask = (w, h) => [...w.replace(/[\u064B-\u0652]/g, '')].map((x, i) => x === ' ' ? ' ' : h > 0 && i === 0 || h > 1 && i === Math.floor(w.length / 2) ? x : '_').join('');
export const sketch = {
  min: 3, max: 15, mins: 10,
  late: (G, p) => lateSeat(G.seats, p.id),
  hush: 1, cap: 100, first: 'choose', paced: ['choose'], seats: cfg => cfg.mode === 'teams' ? {} : null,
  init: cfg => ({ of: int(cfg.rounds, 2, 15, 6), secs: int(cfg.secs, 45, 180, 80), mode: ['teams', 'loud'].includes(cfg.mode) ? cfg.mode : 'solo', drawn: {}, said: [] }),
  enter(G, step, env) {
    if (step === 'choose') {
      const here = env.all.filter(id => env.on.includes(id)), pool = here.length ? here : env.all.filter(id => !G.sit?.includes(id)), side = G.seats?.[(G.round - 1) % G.seats.length].who.filter(id => pool.includes(id));
      const can = (side?.length ? side : pool), fresh = can.filter(id => !G.said.includes(id)), list = fresh.length ? fresh : can, few = Math.min(...list.map(id => G.drawn[id] ?? 0));
      G.art = any(list.filter(id => (G.drawn[id] ?? 0) === few), env.rnd);
      Object.assign(G, { opts: [0, 1, 2].map(l => l === 0 && env.easy ? one('drawn', DRAWN, env) : one('sketch' + l, LEVELS[l], env)), w: null, ops: [], right: [], chat: [], close: {}, h: 0, open: !G.seats || !G.seats[seatOf(G.seats, G.art)]?.who.some(id => id !== G.art && env.on.includes(id)) });
      return 20000;
    }
    if (step === 'sketch') { G.w ??= G.opts[0]; G.drawn[G.art] = (G.drawn[G.art] ?? 0) + 1; G.said = []; return G.secs * 1000; }
    const plus = G.plus = {}, mine = seatOf(G.seats, G.art), lv = levelOf(WORDS[G.w][0]);
    if (G.seats) G.right.forEach(id => { const s = seatOf(G.seats, id); if (s >= 0) for (const p of G.seats[s].who) plus[p] = (s === mine ? 10 : 6) + lv; });
    else { G.right.forEach((id, k) => { plus[id] = ([10, 8, 7, 6][k] ?? 5) + lv; }); if (G.right.length) plus[G.art] = Math.min(12, 4 + 2 * G.right.length) + lv; }
    for (const id in plus) add(G, id, plus[id]);
    if (G.right.length) env.stat(G.art, 'sketch', 1);
    return 9000;
  },
  early: { sketch: 'reveal' },
  next: G => ({ choose: 'sketch', sketch: 'reveal', reveal: 'round' })[G.step],
  played: (G, id) => id !== G.art || G.step === 'sketch',
  tick(G, env) { if (G.step !== 'sketch') return false; const f = env.left / (G.secs * 1000), h = f < .25 ? 2 : f < .5 ? 1 : 0, open = G.open || env.left <= STEAL; if (h <= G.h && open === G.open) return false; G.h = Math.max(h, G.h); G.open = open; return true; },
  done: (G, id) => G.right.includes(id) || !!G.seats && G.right.some(o => seatOf(G.seats, o) === seatOf(G.seats, id)),
  act(G, id, a, env) {
    if (G.step === 'choose') {
      if (id !== G.art) return false;
      if (a.no) { G.said.push(id); return { go: 'choose' }; }
      if (!(a.w >= 0 && a.w < 3)) return false;
      G.w = G.opts[a.w | 0]; return { go: 'sketch' };
    }
    if (G.step !== 'sketch') return false;
    if (id === G.art && a.said !== undefined) { if (G.mode !== 'loud' || a.said === id || !env.on.includes(a.said) || G.right.length) return false; G.right.push(a.said); env.stat(a.said, 'guess', 1); return { in: true, cut: 900 }; }
    if (id === G.art) { const o = cleanOp(a.op), i = int(a.i, 0, 900, -1); if (!o || i < 0 || G.ops[i]) return false; while (G.ops.length < i) G.ops.push(null); G.ops[i] = o; return true; }
    if (G.mode === 'loud') return false;
    if (!G.open && seatOf(G.seats, id) !== seatOf(G.seats, G.art)) return false;       // the artist's side goes first
    const g = String(a.g ?? '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!g || this.done(G, id)) return false;
    const d = guessed(g, WORDS[G.w]); delete G.close[id];
    if (d) { if (d === 1) G.close[id] = g; else G.chat = [...G.chat, { id, t: g }].slice(-6); return true; }
    G.right.push(id); env.stat(id, 'guess', 1);
    return G.seats || env.on.every(p => p === G.art || this.done(G, p)) ? { in: true, cut: 1500 } : 'in';
  },
  view(G, env) {
    const v = { art: G.art, mode: G.mode };
    if (G.step === 'sketch') Object.assign(v, { ...{ len: WORDS[G.w].map(w => mask(w, G.h)), right: G.right, chat: G.chat, no: G.ops.length, lv: levelOf(WORDS[G.w][0]), open: G.open } });
    if (G.step === 'reveal') Object.assign(v, { w: WORDS[G.w], right: G.right, plus: G.plus, no: G.ops.length, lv: levelOf(WORDS[G.w][0]) });
    return v;
  },
  secret: (G, id) => id === G.art ? G.step === 'choose' ? { opts: G.opts.map(i => WORDS[i]) } : G.step === 'sketch' ? { w: WORDS[G.w] } : null : G.step !== 'sketch' ? null : G.right.some(o => o === id || G.seats && seatOf(G.seats, o) === seatOf(G.seats, id)) ? { w: WORDS[G.w] } : G.close[id] ? { close: G.close[id] } : null,       // whoever has it may see it whole
  bot(G, id, env) {
    const r = env.rnd;
    if (G.step === 'choose') return id === G.art ? { w: env.easy ? 0 : Math.floor(r() * 3) } : null;
    if (G.step !== 'sketch') return null;
    if (id === G.art) {
      const n = G.ops.length, known = SKETCHES[WORDS[G.w][0]]; if (known) { if (n < known.length) return { op: ['l', n, ...known[n]], i: n }; return G.mode === 'loud' && !G.right.length && r() < .2 ? { said: any(env.on.filter(p => p !== id), r) } : null; }
      if (n > 7) return null; const x = 80 + r() * 340, y = 80 + r() * 340, k = 30 + r() * 90, p = []; for (let i = 0; i <= 12; i++) p.push(Math.round(x + Math.cos(i / 6 * Math.PI) * k), Math.round(y + Math.sin(i / 6 * Math.PI) * k * .8)); return { op: ['l', n, n % 4, 1, ...p], i: n };
    }
    if (G.mode === 'loud' || !G.open && seatOf(G.seats, id) !== seatOf(G.seats, G.art)) return null;
    if (G.ops.length < Math.min(3, SKETCHES[WORDS[G.w][0]]?.length ?? 3)) return null;       // nothing to go by yet
    return { g: any(r() < .16 ? WORDS[G.w] : any(WORDS, r), () => 0) };
  },
};
