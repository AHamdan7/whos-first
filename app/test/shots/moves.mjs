// Sounds and movement, in the gallery: every button plays something, sixty cards stay smooth on a slow phone, and off means silent.
import { set } from '../help/room.mjs';
import { title } from './gallery.mjs';
export const phones = 2;
export default async function ({ open, ok, dark }) {
  const { p, snap } = await open('?gallery', ...set({})); await title(p, 'en').waitFor(); await p.evaluate(() => { globalThis.heard = []; }); const chip = n => p.getByRole('button', { name: n, exact: true });
  await chip('tap').scrollIntoViewIfNeeded(); await chip('tap').click(); await p.waitForTimeout(900);
  for (const k of ['tap', 'pick', 'deal', 'flip', 'good', 'bad', 'turn', 'tick', 'win', 'hit', 'whoosh', 'cup', 'net']) { await chip(k).click(); await p.waitForTimeout(60); }
  ok('every sound can be played', await p.evaluate(() => new Set(heard.filter(x => x[1]).map(x => x[0])).size) === 13);
  for (const k of ['Flip', 'Fly', 'Count', 'Nudge', 'Burst', 'Arrive']) { await chip(k).click(); await p.waitForTimeout(k === 'Burst' ? 300 : 120); if (k === 'Burst') await snap('burst'); } await p.waitForTimeout(1100); await snap('after');
  if (dark) {
    const s = await p.context().newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await chip('Sixty cards at once').click();
    const mid = await p.evaluate(() => new Promise(r => { const l = []; let was = performance.now(); const go = t => { l.push(t - was); was = t; l.length < 110 ? requestAnimationFrame(go) : r(l.slice(8).sort((a, b) => a - b)[50]); }; requestAnimationFrame(go); })); ok(`sixty cards at once on a slow phone: ${mid.toFixed(1)} ms a picture`, mid < 20); await s.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  await p.evaluate(() => localStorage.setItem('gn2-sound', 'false')); await p.reload(); await title(p, 'en').waitFor(); await p.evaluate(() => { globalThis.heard = []; globalThis.made = 0; const A = AudioContext; globalThis.AudioContext = class extends A { constructor(...a) { super(...a); made++; } }; }); await chip('win').scrollIntoViewIfNeeded(); await chip('win').click(); await p.waitForTimeout(300); ok('off means silent', await p.evaluate(() => heard.every(x => !x[1]) && made === 0));
}
