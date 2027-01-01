import { int, shuffle } from '../util.js';
import { add, tally, any, deal } from '../rules.js';
import { DRAW } from '../content/draw.js';

// Drawings travel as short lists of whole numbers from 0 to 100, so fifteen of them still fit in one small message.
// A list with an odd length begins with its colour, from 0 to 9.
function tidy(strokes) {
  let left = 420; const out = [];
  for (const s of Array.isArray(strokes) ? strokes.slice(0, 40) : []) {
    if (!Array.isArray(s) || left < 2) continue;
    const ink = s.length % 2 ? [int(s[0], 0, 9, 0)] : [], pts = s.slice(ink.length, ink.length + left - left % 2).map(v => int(v, 0, 100, 0));
    if (pts.length) { out.push([...ink, ...pts]); left -= pts.length; }
  }
  return out;
}
// A pretend player's blind drawing: the right parts, in slightly the wrong places.
// It only knows three of them, so those are the ones that come when somebody tries it alone.
function scribble(prompt, r) {
  const j = n => (r() - .5) * n, at = (dx, dy, ...pts) => pts.map((v, i) => Math.max(0, Math.min(100, Math.round(v + (i % 2 ? dy : dx) + j(3)))));
  const ring = (x, y, w, h = w) => { const s = [], a0 = r() * 6; for (let i = 0; i <= 16; i++) { const a = a0 + i / 15 * 6.3; s.push(x + Math.cos(a) * w, y + Math.sin(a) * h); } return at(j(9), j(9), ...s); };
  const part = (...pts) => at(j(11), j(11), ...pts);
  if (prompt === 7) return [ring(50, 74, 19, 16), ring(50, 46, 13, 11), ring(50, 26, 9), part(38, 17, 62, 17), part(43, 17, 43, 5, 57, 5, 57, 17), part(47, 25, 47, 27), part(54, 25, 54, 27), part(51, 29, 63, 31, 51, 32), part(38, 46, 22, 36), part(62, 46, 78, 34), part(4, 92, 16, 88, 28, 93, 42, 89, 58, 93, 74, 89, 94, 92), ring(86, 14, 8)];
  if (prompt === 11) return [ring(27, 56, 15, 11), ring(37, 38, 8), part(44, 36, 54, 39, 44, 41), part(38, 36, 38, 38), part(13, 54, 3, 46, 6, 60), part(24, 66, 23, 80), part(31, 66, 32, 80), ring(75, 58, 15, 11), ring(65, 40, 8), part(58, 38, 48, 34, 57, 43), part(64, 37, 64, 39), part(89, 56, 98, 47, 96, 62), part(72, 68, 71, 81), part(79, 68, 80, 81), part(46, 20, 49, 26), part(53, 18, 52, 25)];
  const wheels = [ring(26, 78, 14), ring(76, 78, 14), part(26, 78, 42, 58, 66, 58, 76, 78), part(42, 58, 50, 78, 66, 58), part(66, 58, 68, 48, 76, 47)];
  return [...wheels, ring(46, 44, 16, 10), ring(63, 28, 9, 8), part(57, 22, 55, 11, 62, 20), part(66, 20, 71, 11, 71, 23), part(31, 43, 20, 34, 24, 20), part(41, 53, 44, 70), part(55, 50, 68, 48), part(60, 27, 60, 29), part(67, 27, 67, 29), part(70, 31, 82, 29), part(70, 33, 81, 35)];
}
export const draw = {
  min: 3, max: 15, mins: 5,
  late() {},          // joins at once: nothing to hand out
  played: (G, id) => G.art[id]?.length > 0,
  cap: 100, first: 'draw', paced: ['draw', 'vote'],
  init(cfg, env) { const of = int(cfg.rounds, 1, 4, 2); return { of, list: Array.isArray(cfg.only) || env.easy ? shuffle([0, 7, 11], env.rnd).slice(0, of) : deal('draw', DRAW, of, env) }; },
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
  // Which of them is your own, so you can't vote for it.
  secret: (G, id) => G.step === 'vote' && G.show.includes(id) ? { i: G.show.indexOf(id) } : null,
  bot(G, id, env) {
    const r = env.rnd;
    if (G.step === 'draw') return { s: scribble(G.list[G.round - 1], r), fin: 1 };
    if (G.step === 'vote') { const ok = G.show.map((o, i) => i).filter(i => G.show[i] !== id); return ok.length ? { v: any(ok, r) } : null; }
    return G.step === 'hold' ? { s: G.art[id] ?? [] } : null;
  },
};
