// Ten-pin bowling: five frames, or ten. A shot is how many pins one ball knocked down, and the scoring is the real one.
import { int } from '../util.js';
/** The frames so far: which balls are in each, what it adds up to with what's known by now, and whether it's finished. `sum` is the running total, or null while balls are still owed to it. */
export function sheet(list, frames = 5) {
  const out = []; let i = 0, sum = 0, known = true;
  for (let f = 0; f < frames; f++) {
    const last = f === frames - 1, a = list[i], b = list[i + 1], strike = a === 10, spare = !strike && a + b === 10, n = last ? strike || spare ? 3 : 2 : strike ? 1 : 2, balls = list.slice(i, i + n), need = strike || spare ? 3 : 2, got = list.slice(i, i + need);
    const whole = got.length === need; known &&= whole; const pts = got.reduce((x, y) => x + y, 0); sum += i < list.length ? pts : 0; out.push({ balls, strike, spare, done: balls.length === n, sum: known ? sum : null, pts }); i += balls.length; if (balls.length < n) i = list.length;
  }
  return out;
}
/** Which frame is being played, which ball of it, and how many pins are standing. In the last frame the pins are set again after a strike or a spare. */
export function turn(list, frames = 5) {
  const s = sheet(list, frames), f = s.findIndex(x => !x.done); if (f < 0) return null; const b = s[f].balls, left = b.reduce((n, v) => { const r = n - v; return r || 10; }, 10); return { frame: f, ball: b.length, left: b.length ? left : 10, fresh: !b.length || left === 10 && b[b.length - 1] !== 0 };
}
export const course = {
  id: 'bowling', secs: cfg => cfg?.frames === 10 ? 330 : 180, shots: null, max: 300, cap: 50, mins: 3,
  clean: cfg => ({ frames: cfg.frames === 10 ? 10 : 5, bumpers: cfg.bumpers ? 1 : 0 }),
  seed: rnd => int(rnd() * 1e9, 0, 1e9, 1),
  add: (list, cfg) => sheet(list, cfg?.frames).reduce((n, f) => n + (f.balls.length ? f.pts : 0), 0),
  done: (list, cfg) => !turn(list, cfg?.frames),
  /** For the scene, which may not fetch anything from here itself. */ turn, sheet,
  show: sc => sc,
  shot: (rnd, n, cfg, list = []) => { const t = turn(list, cfg?.frames); if (!t) return 0; const k = (rnd() + rnd()) / 2; return t.left === 10 ? rnd() < .16 ? 10 : Math.min(9, Math.round(4 + k * 6)) : rnd() < .33 ? t.left : Math.floor(rnd() * t.left); },
  titles: { bowling: ['Pin crusher', 'ساحق القوارير'] },
};
