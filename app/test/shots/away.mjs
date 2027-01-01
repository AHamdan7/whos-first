// Leaving the app in the middle of a shot: it must wait, then carry on. One kind of phone is enough.
import { alone } from '../help/sport.mjs';
export const phones = 1;
export default async function ({ open, ok }) {
  const { p } = await alone(open, 'archery'), away = hidden => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  await p.waitForFunction(() => sport.world.phase === 'ready'); await p.mouse.move(195, 500); await p.mouse.down(); await p.waitForTimeout(900); await away(true); const t = await p.evaluate(() => sport.world.t); await p.waitForTimeout(6000); ok('the scene waits while the app is out of sight', await p.evaluate(t => sport.world.t - t < .2, t));
  await away(false); await p.waitForTimeout(1200); const more = await p.evaluate(t => sport.world.t - t, t); ok(`and carries on after, from where it was: ${more.toFixed(1)} s`, more > .8 && more < 2.6); await p.mouse.up(); await p.waitForFunction(() => sport.play.list.length === 1); ok('the arrow flies', true);
}
