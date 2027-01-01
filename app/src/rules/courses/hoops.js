// Sixty seconds of shooting. A shot is worth what it added to the score: nothing, or 2, 3 for nothing but net, one more when you're hot, and twice that in the last ten seconds.
import { int } from '../util.js';
/** When the hoop starts to move, when it's quicker, and when everything counts double. Seconds. */
export const MOVES = 15, FASTER = 35, DOUBLE = 50, /** So many in a row, and the ball glows. */ HOT = 3;
const WIDE = .52, SLOW = 2 * Math.PI / 9.5, QUICK = 2 * Math.PI / 6.4;
export const course = {
  id: 'hoops', secs: 60, shots: null, max: 999, cap: 50, mins: 2, MOVES, FASTER, DOUBLE, HOT,
  /** Which way it goes first, and how wide. */ seed: rnd => ({ d: rnd() < .5 ? -1 : 1, w: 90 + Math.floor(rnd() * 21) }),
  /** Where the middle of the hoop is, in metres from the middle of the court, so many seconds after play began. The same on every phone. */
  hoop: (t, seed) => { if (t <= MOVES) return 0; const a = Math.min(t, FASTER) - MOVES, b = Math.max(0, t - FASTER), up = Math.min(1, a / 3); return seed.d * seed.w / 100 * WIDE * up * up * (3 - 2 * up) * Math.sin(a * SLOW + b * QUICK); },
  /** What a basket is worth. `run`: how many in a row before it. */
  worth: (clean, run, t) => ((clean ? 3 : 2) + (run >= HOT ? 1 : 0)) * (t >= DOUBLE ? 2 : 1),
  add: list => list.reduce((a, b) => a + b, 0), show: sc => sc,
  shot: (rnd, n) => rnd() < .5 ? (rnd() < .4 ? 3 : 2) + int(Math.floor(rnd() * 2), 0, 1, 0) + 4 : 3,
  titles: { hoops: ['Nothing but net', 'ملك السلة'] },
};
