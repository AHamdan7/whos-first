// Blind Draw: drawing with a real pointer and seeing nothing stay, voting, and who drew what. With few people, and with fifteen.
import { game } from '../help/game.mjs';
import { scribble } from './sketch.mjs';
const top = p => p.evaluate(() => { const c = document.querySelectorAll('[data-testid=ink] canvas')[1], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 40) n++; return n; });
const draw = crowd => game('draw', { rest: crowd > 9 ? 700 : 2900, crowd, cfg: { rounds: 1, only: [1] }, steps: 5, as: 'draw' + crowd, play: r => r.step === 'draw' ? null : r.step === 'vote' ? { v: r.G.show.findIndex(id => id !== 'me') } : undefined, mid: { vote: r => r.G.show.length > 3 ? (r.G.vote.c1 = r.G.show.indexOf('c0'), r.G.vote.c2 = r.G.vote.c1, false) : false },
  each: crowd > 9 ? undefined : async ({ p, role, name, ok, snap }) => {
    if (role !== 'player' || name !== 'draw') return; await p.evaluate(() => { const r = gn.session.room; r.got = r.got.filter(x => x !== 'me'); delete r.G.art.me; r.touch(); }); await p.waitForTimeout(300);
    await scribble(p, [[.2, .2, .5, .7, .8, .3]]); const now = await top(p); await p.waitForTimeout(700); ok(`the line is there at first, ${now}, and gone afterwards, ${await top(p)}`, now > 20 && await top(p) === 0);
    await p.locator('[role=radio]').nth(3).click(); await scribble(p, [[.3, .5, .6, .5], [.5, .2, .5, .8]]); await snap('draw-blind'); const art = await p.evaluate(() => gn.session.room.G.art.me); ok('three lines arrived with their colours: ' + JSON.stringify(art?.map(l => [l.length % 2, l[0]])), art?.length === 3 && art[0][0] === 0 && art[2][0] === 3 && art.every(l => l.length % 2));
    const ar = await p.evaluate(() => document.documentElement.lang) === 'ar', tap = async t => { await p.waitForTimeout(600); await p.locator(`[aria-label="${t}"]`).first().click(); await p.waitForTimeout(500); }, n = () => p.evaluate(() => gn.session.room.G.art.me?.length ?? 0); await tap(ar ? 'امسح الورقة' : 'Clear the paper'); ok('the paper is clear', await n() === 0); await snap('draw-clear'); await p.getByText(ar ? 'تراجع' : 'Undo', { exact: true }).click(); await p.waitForTimeout(500); ok('and one tap brings all of it back', await n() === 3);
  } });
export default async o => { await draw(5)(o); await draw(14)(o); };
