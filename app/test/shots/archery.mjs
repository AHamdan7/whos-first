// Archery: every page of it, then six arrows shot with a finger, with the page closed and opened again in the middle.
import { sport } from '../help/sport.mjs';
export default sport('archery', { best: 101, sc: 90, path: { dt: 66, p: { shot: { f: 0, v: [4, 101, 0] }, aim: { f: 0, v: [120, 10, 100] } } }, live: async ({ p, w, h, ok, ready }) => {
  const shoot = async at => { await ready(); await p.mouse.move(w / 2, h * .6); await p.mouse.down(); await p.waitForTimeout(1200); const [x, y] = await p.evaluate(([a, b]) => { const r = sport.world, s = r.sight; return [(a - s.x) * r.zoom, -(b - s.y) * r.zoom]; }, at); await p.mouse.move(w / 2 + x, h * .6 + y, { steps: 5 }); await p.mouse.up(); await p.waitForFunction(() => sport.world.phase === 'stuck'); };
  await p.mouse.click(w / 2, h * .6); ok('a tap shoots nothing', await p.evaluate(() => !sport.play.list.length && sport.world.phase === 'ready'));
  await p.mouse.move(w / 2, h * .5); await p.mouse.down(); await p.waitForTimeout(900); await p.mouse.move(w / 2, h - 30, { steps: 4 }); await p.mouse.up(); ok('sliding right down lowers the bow', await p.evaluate(() => !sport.play.list.length && sport.world.phase === 'ready'));
  await shoot([0, 0]); await shoot([0, 0]); const two = await p.evaluate(() => sport.play.list); ok(`two arrows count: ${two}`, two.length === 2 && two.every(v => v > 0)); await ready(); await p.waitForTimeout(1300);
  ok('the master has the total', await p.evaluate(() => gn.session.room.G.p.me.sc === sport.play.list.reduce((a, b) => a + b, 0)));
  await p.evaluate(() => gn.session.room.pause()); await p.waitForTimeout(400); await p.evaluate(() => { delete globalThis.sport; gn.session.room.pause(); }); await p.waitForFunction(() => globalThis.sport); ok('a pause loses nothing', await p.evaluate(() => sport.play.list.length === 2));
  for (const at of [[9, 9], [0, 0], [-.3, .2], [0, 0]]) await shoot(at); const r = await p.evaluate(() => ({ l: sport.play.list, me: gn.session.room.G.p.me })); ok(`six arrows, and it knows it’s the end: ${r.l}`, r.l.length === 6 && r.me.done === 1 && r.me.sc === r.l.reduce((a, b) => a + b, 0)); ok('aimed past the target, it misses', r.l[2] === 0);
  await p.getByTestId('standings').waitFor(); await p.evaluate(() => { globalThis.seldom = .5; }); await p.screenshot({ path: 'test/shots/out/archery-live-390-dark.png' });
} });
