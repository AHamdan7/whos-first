// Made-up people who roll nine balls. `side`: how far off they aim, in radians; `hard`: how uneven their flicks are; `plan(n, last)`: where they'd like ball n to go; `odd`: what they have to learn about how hard to flick, and `learn`: how quickly they do.
import { near, noPen, world } from './play.mjs';
const { Fair } = await import('../../src/games/ramp/World.ts'), { course } = await import('../../src/rules/courses/ramp.js'), { place, START } = await import('../../src/games/ramp/roll.ts');
export const AT = { 40: [0, .5], 50: [0, .84], 100: [.29, .92] };
export const WHO = { first: { side: .1, hard: .25, learn: .25, odd: .45 }, usual: { side: .065, hard: .17, learn: .4, odd: .35 }, good: { side: .036, hard: .1, learn: .7, odd: .12 } };
export function nine(seed, q, { easy = false, goal = 40 } = {}) {
  const { g, said, rnd, wait, play } = world(Fair, course, { seed, easy, room: { x: 0, y: 250, w: 390, h: 520 } }); g.draw(noPen()); let odd = near(rnd) * q.odd, tries = 0;
  while (!play.done && tries++ < 30) {
    wait(3, () => g.phase === 'ready' && g.up_ >= .7); const [u, v] = AT[typeof goal === 'function' ? goal(play.list.length) : goal], c = g.cam; c.see(0, .04, START); const x = c.px, y = c.py; c.see(...place(u, v)); const a = Math.atan2(c.px - x, y - c.py) + near(rnd) * q.side, s = Math.min(9000, 1500 * Math.exp((v - .5) / .62 + odd + near(rnd) * q.hard)), T = tries * 9000; odd *= 1 - q.learn;
    g.down(x, y, T); for (let i = 1; i <= 7; i++) g.move(x + Math.sin(a) * s * i * .012, y - Math.cos(a) * s * i * .012, T + i * 12); g.up(T + 85); wait(6, () => g.phase !== 'roll');
  }
  return { total: course.add(said.shots), shots: said.shots, said, g, play };
}
