// Two ways to play Bounce without a person: one that looks ahead and never tires, to prove the course can be climbed, and made-up people.
import { near } from './play.mjs';
const { Hop, close, BALL } = await import('../../src/games/bounce/hop.ts'), { course } = await import('../../src/rules/courses/bounce.js');
export const fresh = (seed, race = 0) => { const all = []; return new Hop(n => { if (all.length < n) all.splice(0, all.length, ...course.build(seed, n)); return all; }, race); };
/** Tries many taps at once, and keeps those that are still alive: is there a way up? Every one of them is the same number of seconds in, so a state is only where the ball is and how fast it goes. */
export function climbs(seed, to, most = 260, keep = 26) {
  let l = [fresh(seed)]; l[0].tap(); const spare = []; for (let t = 0; t < most; t += 1 / 15) {
    const seen = new Map(); for (const h of l) for (let tap = 0; tap < 2; tap++) { if (tap && h.since < .1) continue; const c = spare.pop() ?? h.copy(); c.y = h.y; c.v = h.v; c.T = h.T; c.top = h.top; c.score = h.score; c.colour = h.colour; c.next = h.next; c.gems = h.gems; c.since = h.since; c.parts = h.parts; c.on = true; c.dead = ''; if (tap) c.tap(); for (let i = 0; i < 4 && !c.dead; i++) c.step(1 / 60); const k = c.dead ? 0 : Math.round(c.y / 9) * 100 + Math.round(c.v / 110); if (c.dead || seen.has(k)) { spare.push(c); continue; } if (c.score >= to) return { t: c.T, score: c.score }; seen.set(k, c); }
    const all = [...seen.values()].sort((a, b) => b.y - a.y), gap = Math.ceil(all.length / keep * 2), next = all.length > keep ? all.filter((h, i) => i < keep / 2 || i % gap === 0) : all; if (!next.length) return { t, score: 0 }; const on = new Set(next); for (const h of l) if (!on.has(h)) spare.push(h); for (const h of all) if (!on.has(h)) spare.push(h); l = next;
  } return { t: most, score: Math.max(...l.map(h => h.score)) };
}
/** `off`: how wrong they are about when something will be open, in seconds. `slip`: how late or early a tap comes. `lapse`: how often, a second, they're simply not looking. */
export const WHO = { first: { off: .1, slip: .05, lapse: .06, care: .045 }, usual: { off: .06, slip: .035, lapse: .025, care: .05 }, good: { off: .035, slip: .02, lapse: .006, care: .06 } };
/** The height of every wall on the way, and how thick it is: what must be crossed. */
const walls = o => o.kind === 'ring' ? [-98, 98] : o.kind === 'small' ? [-70, 70] : o.kind === 'double' ? [-112, 112] : o.kind === 'square' ? [-84, 84] : [0];
const thick = o => o.kind === 'double' ? 44 : o.kind === 'bars' ? 51 : o.kind === 'mill' ? 150 : o.kind === 'square' ? 44 : 15;
/** One go by a made-up person. They hover below the next wall, and go when it looks open for long enough. `care`: how long is long enough. */
export function goBy(seed, q, rnd, each, h = fresh(seed), most = 130) {
  let due = .3, plan = [], lazy = 0; for (let t = 0; t < most && !h.dead && !h.won; t += 1 / 60) {
    h.step(1 / 120); h.step(1 / 120); each?.(h); if (plan.length) { if (t >= plan[0]) { h.tap(); plan.shift(); } continue; } if (t < due) continue; if (rnd() < q.lapse / 60) lazy = t + .3; if (t < lazy) continue;
    let wall = null, o = null, under = -99; for (let i = Math.max(0, h.next - 1); i <= h.next + 1 && !o; i++) for (const w of walls(h.parts[i])) { const at = h.parts[i].y + w, d = thick(h.parts[i]) / 2; if (at > h.y + 6) { wall = at; o = h.parts[i]; break; } under = at + d; }
    const d = thick(o) / 2, top = wall - d - BALL, low = under + BALL, level = Math.max(low + 8, Math.min(top - 62 - 16, h.y > low ? 1e9 : 0)), over = wall + d + BALL + 3;
    if (h.y > top - 78 && h.v < 160) { const miss = near(rnd) * q.off, late = near(rnd) * q.slip, fine = (e, gap) => { const c = h.copy(); c.T += miss + e; c.tap(); let taps = 1; for (let s = 1 / 60; s < 1.1; s += 1 / 60) { c.step(1 / 120); c.step(1 / 120); if (c.dead) return 0; if (c.y > over) return taps; if (c.since >= gap) { c.tap(); taps++; } } return 0; }; let gap = 0, n = 0; for (const g of wall === o.y && o.kind === 'mill' ? [.24, .31, .19] : [.24]) if ((n = fine(0, g)) && fine(-q.care, g) && fine(q.care, g)) { gap = g; break; } if (gap) { h.tap(); plan = Array.from({ length: n - 1 }, (_, i) => t + gap * (i + 1) + late * .4); due = t + gap * (n - 1) + .12; continue; } }
    if (h.y < level + near(rnd) * 160 * q.slip && h.v <= 0) { h.tap(); due = t + .08; }
  } return h;
}
/** Two minutes of goes: the best one. */
export function evening(seed, q, rnd) { let best = 0, n = 0; for (let t = 0; t < 120;) { let s = 0, got = 0; goBy(seed, q, rnd, x => { s = x.T; if (t + s <= 120) got = x.score; }); best = Math.max(best, got); t += s + 1.1; n++; } return { best, n }; }

/** A race: how long it took, how many falls, and how many they passed. */
export function raceBy(seed, q, rnd, race, most) { const h = fresh(seed, race); let falls = 0; while (!h.won && h.T < most) { goBy(seed, q, rnd, null, h, most - h.T); if (h.dead) { falls++; h.back(); for (let i = 0; i < 60; i++) h.step(1 / 120); } } return { t: h.T, falls, n: h.score }; }
