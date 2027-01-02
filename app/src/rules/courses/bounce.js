// Bounce: one ball, going up through turning rings of four colours, and only through its own. Two ways to play:
// Endless: as many goes as you like in two minutes. A shot is one go: how many stars it reached. The best go counts.
// Race: so many things to get past, and each one you've passed is a safe place. A shot is either a fall, 0, or something passed: when, in tenths of a second after play began. First to the top wins.
import { int, rng } from '../util.js';
/** Sizes of everything, in the scene's own units: the ball and how thick a ring is. */
export const BALL = 10, THICK = 15;
const TAU = Math.PI * 2, R = 98, FIRST = 255;
// What can come, from which one on, and how often. `half`: from its middle to its top.
const KINDS = [
  { kind: 'ring', from: 0, often: 3, half: R + 8 },
  { kind: 'bars', from: 3, often: 3, half: 26 },
  { kind: 'square', from: 4, often: 3, half: 110 },
  { kind: 'double', from: 6, often: 2.5, half: 134 },
  { kind: 'mill', from: 9, often: 2.5, half: 90 },
  { kind: 'small', from: 12, often: 2, half: 78 },
];
/** How quickly everything turns, the higher you are: slowly at first, and never twice as fast. */
export const pace = i => .72 + 1.08 * (1 - Math.exp(-i / 17));
/** The first `n` of the course. It has no end: ask for more, and the ones before stay as they were. Each: what it is, the height of its middle, what it takes, and where its star is; `safe`: where the ball can rest once it's past, in a race; `gem`: where the ball changes colour on its way there, and `colour`: what it is from then on. */
export function build(seed, n) {
  const out = []; let y = 0, colour = Math.floor(rng(seed + 17)() * 4), was = '';
  for (let i = 0; i < n; i++) {
    const r = rng(seed * 31 + i * 7919 + 1); for (let k = 0; k < 3; k++) r(); let gem = null; if (i) colour = (colour + 1 + Math.floor(r() * 3)) % 4;
    const can = KINDS.filter(k => k.from <= i && (k.kind !== was || i < 3)), all = can.reduce((a, k) => a + k.often, 0); let q = r() * all; const k = i === 3 ? KINDS[1] : can.find(k => (q -= k.often) < 0) ?? can[0], low = was === 'bars' ? 44 : 0, gap = 150 - 14 * Math.min(1, i / 30);
    if (!i) y = FIRST; else { const top = out[i - 1].y + out[i - 1].half + low; gem = top + gap * .48; y = top + gap + k.half; } was = k.kind;
    // The first two, and some of the others, have the ball's own colour on two sides, so the way in and the way out open together.
    const [a, b] = [1, 2, 3].filter(x => x !== 2).map(x => (colour + x) % 4), parts = r() < (i < 2 ? 2 : .4) && k.kind !== 'bars' && k.kind !== 'mill' ? [colour, a, colour, b] : r() < .5 ? [0, 1, 2, 3] : [0, 2, 1, 3], v = { ring: 1.45, bars: 135, square: 1.3, double: 1.2, mill: 1.1, small: 1.8 }[k.kind] * pace(i), dir = r() < .5 ? 1 : -1;
    out.push({ i, kind: k.kind, y, half: k.half, gem, colour, parts, v: v * dir, a: r() * TAU, x: k.kind === 'mill' ? (r() < .5 ? 77 : -77) : 0, star: y + (k.kind === 'bars' ? k.half + 34 : 0), safe: y + k.half + (k.kind === 'bars' ? 44 : 0) + 30 });
  }
  return out;
}
/** How long a race may be, and how many seconds there are for it: enough for nearly everyone to get there. */
export const RACES = { 8: 120, 12: 180, 16: 240 };
/** A race that's been finished is a score above this: the less time it took, the higher. Below it, a score is how many they've passed. */
const TOP = 100000, won = sc => sc > 1000, past = list => list.filter(v => v > 0);
/** Tenths of a second as 1:07.3 */
export const clock = n => `${Math.floor(n / 600)}:${String(Math.floor(n / 10) % 60).padStart(2, '0')}.${n % 10}`;
export const course = {
  id: 'bounce', secs: cfg => RACES[cfg?.race] ?? 120, shots: null, max: cfg => cfg?.race ? TOP : 400, cap: 50, mins: 3, build,
  clean: cfg => cfg.mode === 'race' ? { mode: 'race', race: RACES[cfg.race] ? cfg.race : 12 } : {}, /** Which way it's played, for the words. */ way: cfg => cfg?.mode === 'race' ? 'race' : undefined,
  seed: rnd => Math.floor(rnd() * 1e6), show: sc => won(sc) ? clock(TOP - sc) : sc, /** When somebody reached the top, in tenths, or null. */ time: sc => won(sc) ? TOP - sc : null,
  add: (list, cfg) => { if (!cfg?.race) return Math.max(0, ...list); const l = past(list); return l.length >= cfg.race ? TOP - int(l[cfg.race - 1], 1, 9999, 9999) : l.length; },
  done: (list, cfg) => !!cfg?.race && past(list).length >= cfg.race, /** For the others: the best so far, or how many are passed. */ place: (list, cfg) => [cfg?.race ? Math.min(cfg.race, past(list).length) : Math.max(0, ...list)],
  so: (sc, n, where, g) => g.cfg.race ? { worth: sc, show: String(won(sc) ? clock(TOP - sc) : sc), at: [won(sc) ? g.cfg.race : sc, g.cfg.race] } : null,
  /** Everyone who got to the top has more than half, and the quicker the more. The rest have a share for what they passed. */
  points: (sc, cfg) => !cfg.race ? sc : won(sc) ? 60000 + Math.round(40000 * Math.max(0, 1 - (TOP - sc) / RACES[cfg.race] / 10)) : Math.round(50000 * sc / cfg.race),
  /** In a race nobody passes more than there is without reaching the top: an older copy of the app plays Endless, and sends its stars. */ fit: (sc, cfg) => cfg.race && sc >= cfg.race && !won(sc) ? cfg.race - 1 : sc,
  shot: (rnd, n, cfg, list = []) => cfg?.race ? rnd() < .3 ? 0 : Math.min(9999, (list.length + 1) * 80 + Math.floor(rnd() * 20)) : Math.floor(-Math.log(1 - rnd() * .97) * 5), titles: { bounce: ['Light as a feather', 'خفة الريشة'] },
};
