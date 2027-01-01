// Odd One Out: the countdown, the easiest and the hardest page, a wrong tap, time's up, and who found the most.
import { oddGrid } from '../../src/rules/games/odd.js';
import { game } from '../help/game.mjs';
const at = (left, n) => `(r, me) => { const now = r.now(); r.endAt = now + ${left}; r.tv++; ${n ? `r.act(me, r.tok, { n: ${n} });` : ''} r.touch(); }`;
export default game('odd', { crowd: 6, cfg: { rounds: 1 }, steps: 6, rest: 500, play: () => undefined, mid: { play: [at(24900), at(24000)] },
  each: async ({ p, role, name, ok, snap }) => {
    if (name !== 'play-mid') return; if (role !== 'player') return; const n = () => p.evaluate(() => +document.querySelector('[data-testid=found]').textContent), room = () => p.evaluate(() => gn.session.room.G.hits.me ?? 0), was = await n(); if (was > 4) return;
    // Plays it: the right one is known from the same sums every phone does.
    const tap = async right => { const q = oddGrid(...await p.evaluate(() => [gn.session.S.g.seed, +document.querySelector('[data-testid=found]').textContent])), k = right ? q.at : (q.at + 1) % (q.side * q.side); await p.getByRole('button', { name: new RegExp(`(Number|رقم) ${k + 1}$`) }).click({ force: true }); await p.waitForTimeout(160); return q.side; };
    await tap(false); await snap('odd-wrong'); ok('a wrong tap counts for nothing', await n() === was); await p.waitForTimeout(650); for (let i = 0; i < 4; i++) await tap(true); ok('four found in a moment: ' + await n(), await n() === was + 4); for (let i = 0; i < 6; i++) await tap(true); await p.waitForTimeout(200); await snap('odd-small'); ok('ten found, and the host has all of them: ' + await room(), await n() === was + 10 && await room() === was + 10); ok('36 to choose from by then', await p.getByRole('button', { name: /(Number|رقم) 36$/ }).count() === 1);
  } });
