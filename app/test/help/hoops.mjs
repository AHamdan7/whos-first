// Made-up people who shoot at a hoop for a minute, with a finger that isn't quite sure. `side`: how far off they aim, in radians. `hard`: how uneven their flicks are. `every`: seconds between shots. `lead`: how much of the hoop's way they allow for.
import { near, noPen, world } from './play.mjs';
const { Court } = await import('../../src/games/hoops/World.ts'), { course } = await import('../../src/rules/courses/hoops.js');
export const WHO = { first: { side: .11, hard: .28, every: 2, lead: .3 }, usual: { side: .07, hard: .19, every: 1.6, lead: .6 }, good: { side: .045, hard: .13, every: 1.35, lead: .85 } };
export function minute(seed, q, { easy = false, each } = {}) {
  const { g, said, rnd, wait, play } = world(Court, course, { seed, easy }), mine = q.odd ?? near(rnd) * .25; g.draw(noPen()); if (!each) /* nobody's looking: leave the net alone, for speed */ g.strings = () => {}; let next = .8 + rnd() * .5;
  for (let t = 0; t < 60; t += 1 / 30) {
    wait(1 / 30); each?.(g, t); if (t < next || g.up_ < .6) continue; next = t + q.every * (.8 + rnd() * .5); const c = g.cam; c.see(course.hoop(t + 1.1 * q.lead, play.seed), 3.05, 4.2); const hx = c.px, hy = c.py; c.see(0, 1.3, 0); const x = c.px, y = c.py;
    const a = (q.straight ? 0 : Math.atan2(hx - x, y - hy)) + near(rnd) * q.side, v = Math.min(9000, 1500 * Math.exp(mine + near(rnd) * q.hard)), T = t * 1000; g.down(x, y, T); for (let i = 1; i <= 7; i++) g.move(x + Math.sin(a) * v * i * .012, y - Math.cos(a) * v * i * .012, T + i * 12); g.up(T + 85);
  }
  play.locked = true; wait(3); return { total: course.add(said.shots), shots: said.shots, said, g, play };
}
