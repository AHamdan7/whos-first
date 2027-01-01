// Bowling: every page of it, then a game bowled with a finger, with a pause in the middle.
import '../load.mjs';
import { world } from '../help/play.mjs';
import { sport } from '../help/sport.mjs';
const { course } = await import('../../src/rules/courses/bowling.js'), { Alley } = await import('../../src/games/bowling/World.ts');
const made = (() => { for (let s = 1; ; s++) { const { g, said, wait, play } = world(Alley, course, { seed: s }); g.send(0, .14, 7.5, -2); wait(12, () => g.phase === 'ready'); if (play.list[0] === 10) return said.paths[0]; } })();
export default sport('bowling', { best: 1010, sc: 20, path: made, cfg: { frames: 5, bumpers: 0 }, live: async ({ p, w, h, ok, ready }) => {
  const flick = async (dx, bend = 0) => { await ready(); await p.evaluate(([x, y, dx, bend]) => { const W = sport.world; W.down(x, y, 1000); for (let i = 1; i <= 8; i++) W.move(x + dx * i / 8 + Math.sin(i / 8 * Math.PI) * bend, y - 260 * i / 8, 1000 + i * 16); W.up(1130); }, [w / 2, h * .78, dx, bend]); await p.waitForFunction(() => sport.world.phase !== 'roll'); };
  await p.mouse.click(w / 2, h * .7); ok('a tap sends nothing', await p.evaluate(() => sport.world.phase === 'ready')); await p.mouse.move(w / 2, h * .7); await p.mouse.down(); await p.mouse.move(w / 2 + 60, h * .7, { steps: 4 }); await p.mouse.up(); ok('a finger slides the ball', await p.evaluate(() => sport.world.x > .1));
  await flick(-12, 30); await flick(10); const two = await p.evaluate(() => sport.play.list); ok(`two balls count: ${two}`, two.length >= 2); await ready(); await p.waitForTimeout(1300); ok('the master has the total', await p.evaluate(() => gn.session.room.G.p.me.n === sport.play.list.length));
  await p.evaluate(() => gn.session.room.pause()); await p.waitForTimeout(500); await p.evaluate(() => { delete globalThis.sport; gn.session.room.pause(); }); await p.waitForFunction(() => globalThis.sport); ok('a pause loses nothing', await p.evaluate(n => sport.play.list.length === n, two.length)); ok('and the same pins are standing', await p.evaluate(() => sport.world.pins.filter(Boolean).length === sport.play.course.turn(sport.play.list, 5).left));
  for (let i = 0; i < 12 && !await p.evaluate(() => sport.play.done); i++) await flick(i * 7 % 40 - 20, i % 3 * 14); const r = await p.evaluate(() => ({ l: sport.play.list, me: gn.session.room.G.p.me, sum: sport.play.course.add(sport.play.list, { frames: 5 }) })); ok(`five frames, and it knows it’s the end: ${r.l}, ${r.sum}`, r.me.done === 1 && r.me.sc === r.sum);
  await p.getByTestId('standings').waitFor(); await p.evaluate(() => { globalThis.seldom = .5; }); await p.screenshot({ path: 'test/shots/out/bowling-live-390-dark.png' });
} });
