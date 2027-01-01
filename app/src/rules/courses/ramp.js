// Nine balls up a ramp and into the rings. The ninth is gold and counts double, so a thousand is the best there is.
import { int } from '../util.js';
export const course = {
  id: 'ramp', secs: 90, shots: 9, max: 1000, cap: 50, mins: 2, seed: rnd => Math.floor(rnd() * 1e6),
  /** The last one is gold. */ gold: n => n === 8, worth: (ring, n) => ring * (n === 8 ? 2 : 1),
  add: list => list.reduce((a, b) => a + b, 0), show: sc => sc,
  shot: (rnd, n) => { const r = rnd(); return int([10, 20, 20, 30, 30, 30, 40, 40, 50, 100][Math.floor(r * 10)], 0, 100, 10) * (n === 8 ? 2 : 1); },
  titles: { ramp: ['Top of the ramp', 'ملك المنحدر'] },
};
