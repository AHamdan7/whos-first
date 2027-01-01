// A made-up person for a sport's scene: no screen, no drawing. `world(World, course, more)` gives a scene and what it said.
import { rng } from '../../src/rules/util.js';
export function world(World, course, { seed = 1, cfg = {}, easy = false, w = 390, h = 844, room = { x: 0, y: 190, w: 390, h: 470 } } = {}) {
  const rnd = rng(seed), said = { hud: {}, shots: [], paths: [], ranks: [], feels: [], at: [] }, c = course.clean?.(cfg) ?? {};
  const play = { course, seed: course.seed(rnd, c), cfg: c, list: [], locked: false, done: false, dark: true, rtl: false, easy, calm: false, look: { table: '#27418A', wood: '#6A4630', deep: '#3E2617', bg: '#111111', acc: '#C79A45', trim: '#C79A45' }, start: 0, others: [], keep(m) { play.mark = m; }, now: () => said.ms ?? 0,
    shot(v, path, rank) { said.ranks.push(rank); said.shots.push(v); said.paths.push(path); play.list = [...play.list, v]; play.done = course.done ? course.done(play.list, c) : !!course.shots && play.list.length >= course.shots; }, at: a => said.at.push(a), hud: h => Object.assign(said.hud, h), feel: k => said.feels.push(k), rolling: () => () => {} };
  const g = new World(play); g.size(w, h, room); return { g, play, said, rnd, /** Lets time pass: seconds. */ wait(s, each) { for (let t = 0; t < s; t += 1 / 60) { said.ms = (said.ms ?? 0) + 1000 / 60; g.run(1 / 60); if (each?.(t)) return t; } return s; } };
}
/** A number that's usually near 0, and rarely more than three. */
export const near = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
/** A pen that draws nothing, but counts. */
export const noPen = () => { const n = { n: 0 }; return new Proxy(n, { get: (t, k) => k === 'n' ? t.n : k === 'still' ? (_, f) => f() : k === 'put' ? (...a) => a[5]() : k === 'clip' ? (...a) => a[4]() : k === 'inside' ? (_, f) => f() : (...a) => { t.n++; for (const x of a) if (typeof x === 'number' && !Number.isFinite(x)) throw Error(`${k} was given ${x}`); } }); };
