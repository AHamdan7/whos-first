// Made-up people who toss a ball at ten glasses for a minute and a half. `side`: how far off they aim, in radians. `hard`: how uneven their flicks are. `every`: seconds between throws. `low`: how often they bounce it off the table.
import { near, noPen, world } from './play.mjs';
const { Garden } = await import('../../src/games/cups/World.ts'), { toHop, HAND, TALL } = await import('../../src/games/cups/toss.ts'), { course } = await import('../../src/rules/courses/cups.js');
/** The same people as at basketball. */ export const WHO = { first: { side: .11, hard: .28, every: 2.3, low: 0 }, usual: { side: .07, hard: .19, every: 1.9, low: .1 }, good: { side: .045, hard: .13, every: 1.55, low: .15 }, bouncer: { side: .045, hard: .13, every: 1.55, low: 1 } };
/** A flick towards a glass, as a finger does it: along the line from the ball to the glass, and quicker for further. */
export function flick(g, cup, { low = false, side = 0, hard = 0, T = 0 } = {}) { const c = g.cam; c.see(cup.tx, TALL, cup.tz); const gx = c.px, gy = c.py; c.see(HAND.x, HAND.y, HAND.z); const x = c.px, y = c.py, a = Math.atan2(gx - x, y - gy) + side, v = 1500 * Math.exp(((low ? toHop(cup.tz) : cup.tz) - g.mid) / g.further + hard); g.down(x, y, T); for (let i = 1; i <= 7; i++) g.move(x + Math.sin(a) * v * i * .012, y - Math.cos(a) * v * i * .012, T + i * 12); g.up(T + 85); }
export function go(seed, q, { easy = false, each } = {}) {
  const { g, said, rnd, wait, play } = world(Garden, course, { seed, easy }), mine = q.odd ?? near(rnd) * .2; g.draw(noPen()); let next = .8 + rnd() * .5, cleared = null, first = 0; const was = said.shots;
  for (let t = 0; t < 90; t += 1 / 30) {
    wait(1 / 30); each?.(g, t); if (!cleared && g.racks) cleared = t; if (!g.racks && !cleared) first = was.filter(v => v > 0).length; if (t < next || g.up_ < .6 || !g.cups.length || g.wait) continue; next = t + q.every * (.8 + rnd() * .5); const cup = g.cups[Math.floor(rnd() * g.cups.length)];
    flick(g, cup, { low: rnd() < q.low, side: near(rnd) * q.side, hard: mine + near(rnd) * q.hard, T: t * 1000 });
  }
  play.locked = true; wait(3); return { total: course.add(said.shots), cups: said.shots.filter(v => v > 0).length, n: said.shots.length, cleared, said, g, play };
}
