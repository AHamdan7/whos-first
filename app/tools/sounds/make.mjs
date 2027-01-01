// node tools/sounds/make.mjs: makes every sound the app plays, from sums. Nothing is recorded or borrowed, so there's no licence to think about.
// Soft, woody and warm: struck wood (a few sines that die away at different speeds) and brushed cloth (filtered noise). Never beeps.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const OUT = path.join(import.meta.dirname, '../../assets/sounds'), SR = 22050, TAU = Math.PI * 2; mkdirSync(OUT, { recursive: true });
let seed = 7; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };      // the same every time
const blank = secs => new Float64Array(Math.round(secs * SR)), add = (to, x, at = 0, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < x.length && s + i < to.length; i++) to[s + i] += x[i] * g; return to; };
/** Struck wood. parts: [times the pitch, how loud, how long it rings in seconds]. */
const struck = (secs, hz, parts, soft = .0015) => { const o = blank(secs); for (const [k, g, d] of parts) for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += g * Math.sin(TAU * hz * k * t) * Math.exp(-t / d) * Math.min(1, t / soft); } return o; };
const bar = (hz, secs, ring = .22) => struck(secs, hz, [[1, 1, ring], [3.93, .22, ring / 5], [9.3, .05, ring / 14]], .002);      // a marimba's bar
/** Noise through a band: f is a pitch, or a pitch for every moment from 0 to 1. */
const brushed = (secs, f, q, shape) => {
  const o = blank(secs); let lo = 0, bd = 0;
  for (let i = 0; i < o.length; i++) { const x = i / o.length, hz = typeof f === 'function' ? f(x) : f, c = 2 * Math.sin(Math.PI * Math.min(hz, SR / 6.5) / SR); lo += c * bd; const hi = rnd() * 2 - 1 - lo - q * bd; bd += c * hi; o[i] = bd * shape(x, i / SR); }
  return o;
};
const puff = (rise, fall) => (x, t) => Math.min(1, t / rise) * Math.exp(-Math.max(0, t - rise) / fall), swell = x => Math.sin(Math.PI * x) ** 2;

const all = {
  tap: () => struck(.06, 540, [[1, 1, .014], [2.3, .4, .007]]),
  pick: () => bar(659, .2, .07),
  tick: () => struck(.06, 980, [[1, 1, .011], [1.52, .5, .007]]),
  good: () => add(bar(587, .5, .13), bar(880, .41, .16), .085),
  bad: () => add(add(blank(.36), struck(.3, 233, [[1, 1, .07], [2.1, .3, .03]], .004)), struck(.25, 196, [[1, 1, .08], [2.1, .25, .03]], .004), .11),
  turn: () => add(bar(392, .6, .2), bar(587, .46, .22), .13),
  win: () => { const o = blank(2); [[392, 0], [494, .12], [587, .24], [784, .38]].forEach(([f, at]) => add(o, bar(f, 1.2, .3), at, .8)); [392, 587, 784, 988].forEach((f, i) => add(o, bar(f, 1.3, .42), .66 + i * .018, .62)); return add(o, brushed(.9, 4200, .9, swell), .6, .05); },
  deal: n => add(add(blank(.17), brushed(.13, 2100 + n * 260, .7, puff(.02 + n * .003, .028)), 0, 1), struck(.09, 150 + n * 9, [[1, 1, .018], [2.6, .3, .009]]), .045 + n * .004, .55),
  flip: n => add(add(blank(.15), brushed(.07, 2900 + n * 330, .6, puff(.006, .016))), struck(.07, 330 + n * 24, [[1, .8, .014], [3.1, .4, .006]]), .05, .9),
  hit: n => add(struck(.3, 410 * [1, 1.09, .93, 1.17][n], [[1, 1, .05], [2.43, .6, .034], [4.1, .35, .02], [6.3, .2, .012]], .0007), brushed(.05, 2600, .9, puff(.001, .008)), 0, .5),
  cup: n => add(struck(.24, 610 * [1, 1.12, .9][n], [[1, 1, .03], [1.83, .7, .022], [3.4, .3, .012]], .001), struck(.2, 240 * [1, 1.1, .94][n], [[1, 1, .045]], .004), .02, .8),
  whoosh: () => brushed(.4, x => 420 + 1500 * Math.sin(Math.PI * x) ** 1.5, .5, swell),
  net: () => brushed(.34, 3200, .8, (x, t) => Math.min(1, t / .012) * Math.exp(-t / .085) * (.62 + .38 * Math.sin(TAU * 31 * t) ** 2)),
  // Low, like a heavy ball on boards. It goes round without a seam: the end is mixed back into the beginning.
  roll: () => { const secs = 1.3, over = .2, raw = brushed(secs + over, 125, .5, (x, t) => .8 + .2 * Math.sin(TAU * t * 3 / secs)), low = brushed(secs + over, 420, 1.1, () => .22), o = blank(secs), n = Math.round(over * SR); for (let i = 0; i < o.length; i++) { const w = Math.min(1, i / n), at = j => raw[j] + low[j]; o[i] = at(i) * Math.sqrt(w) + (w < 1 ? at(o.length + i) * Math.sqrt(1 - w) : 0); } return o; },
  // A brass bell on a hotel's desk: the only thing here that rings.
  bell: () => add(struck(.8, 1568, [[1, 1, .25], [1.006, .5, .28], [2.71, .5, .16], [5.18, .22, .06]], .0008), brushed(.03, 3600, .9, puff(.001, .005)), 0, .3),
  // Ten wooden pins going over: many small knocks, close together and then further apart.
  pins: () => { const o = add(blank(.6), struck(.16, 190, [[1, 1, .03], [2.2, .5, .016]], .001), 0, 1.1); for (let i = 0; i < 17; i++) { const at = Math.min(.46, .01 + (i / 17) ** 1.5 * .44 + rnd() * .02), hz = 520 + rnd() * 560; add(o, struck(.13, hz, [[1, 1, .022], [2.43, .55, .013], [4.1, .25, .007]], .0006), at, (1 - i / 22) * (.5 + rnd() * .5)); } return o; },
  // A full, soft ball on a wooden floor.
  bounce: () => add(struck(.2, 92, [[1, 1, .045], [1.9, .5, .025], [3.6, .18, .012]], .002), brushed(.05, 900, .8, puff(.001, .01)), 0, .35),
  // A putter and a small hard ball.
  putt: () => add(struck(.09, 1240, [[1, 1, .012], [1.7, .5, .008], [2.9, .25, .005]], .0005), struck(.07, 320, [[1, 1, .012]], .001), 0, .5),
  // Something small falling into water: a slap, and two drops after it that rise in pitch.
  splash: () => { const o = add(blank(.42), brushed(.3, x => 1900 - 1100 * x, .7, puff(.006, .06))); for (const [at, hz, g] of [[.05, 420, .5], [.17, 620, .34], [.26, 760, .2]]) { const d = blank(.12); for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(TAU * hz * t * (1 + t * 5)) * Math.exp(-t / .028) * Math.min(1, t / .003); } add(o, d, at, g); } return o; },
  // A tap that sends a small ball up: soft and short, because it comes three times a second.
  hop: () => { const o = blank(.075); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = Math.sin(TAU * (330 + 1900 * t) * t) * Math.min(1, t / .003) * Math.exp(-t / .02); } return o; },
  // A star: two plucked notes, the second higher.
  star: () => add(add(blank(.2), struck(.2, 988, [[1, 1, .045], [2.01, .35, .025]], .001)), struck(.14, 1480, [[1, 1, .045], [2.01, .3, .02]], .001), .055, .9),
  // A glass ball on a stone floor.
  break: () => { const o = add(blank(.2), brushed(.05, 3200, .9, puff(.001, .012)), 0, .8); for (let i = 0; i < 9; i++) add(o, struck(.07, 1900 + rnd() * 2900, [[1, 1, .012], [1.6, .4, .008]], .0005), rnd() * .11, .34); return o; },
};
const HOW_MANY = { deal: 4, flip: 3, hit: 4, cup: 3 }, LOUD = { hop: .085, star: .12, break: .13, bell: .15, tap: .1, tick: .12, pick: .15, roll: .13, win: .2 };
/** The loudest 30 ms. That's what an ear calls loud, more than the highest peak. */
export const loudness = x => { const n = Math.round(.03 * SR); let best = 0, sum = 0; for (let i = 0; i < x.length; i++) { sum += x[i] * x[i]; if (i >= n) sum -= x[i - n] * x[i - n]; if (i >= n - 1) best = Math.max(best, sum / n); } return Math.sqrt(best || sum / x.length); };
let total = 0;
for (const k in all) for (let n = 0; n < (HOW_MANY[k] ?? 1); n++) {
  const x = all[k](n), loop = k === 'roll', g0 = (LOUD[k] ?? .17) / loudness(x), peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0), g = Math.min(g0, .85 / peak), fade = Math.round(.006 * SR), b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g * (loop ? 1 : Math.min(1, (x.length - 1 - i) / fade, (i + 1) / 8)))) * 32767), 44 + i * 2);
  const name = k + (HOW_MANY[k] ? n + 1 : '') + '.wav'; writeFileSync(path.join(OUT, name), b); total += b.length; console.log(name.padEnd(12), (x.length / SR).toFixed(2) + ' s', (b.length / 1024).toFixed(0).padStart(4) + ' KB', 'loudness', loudness(x.map(v => v * g)).toFixed(3), 'peak', (peak * g).toFixed(2));
}
console.log('together', (total / 1024).toFixed(0), 'KB');
