// Charades: getting ready, acting, who said it, time running out while choosing, guessing, and the other side's turn.
import { game } from '../help/game.mjs';
import { turnOf } from '../help/turn.mjs';

const HIT = `((r, id) => { const G = r.G, n = G.n; r.act(G.up, r.tok, { got: 1, n }); return r.act(G.up, r.tok, { by: id, n }); })`;
export const acting = (more = {}) => game('charades', { crowd: 7, before: turnOf('me'), steps: 5, as: 'charades-act', watch: false, rest: 800, play: () => undefined, mid: { act: [`r => { ${HIT}(r, 'c1'); ${HIT}(r, 'c4'); }`, `r => { for (let i = 0; i < 2; i++) r.act('me', r.tok, { pass: 1, n: r.G.n }); }`, `r => r.act('me', r.tok, { got: 1, n: r.G.n })`] },
  each: async ({ p, name, ok, snap }) => {
    const L = await p.evaluate(() => document.documentElement.lang), T = L === 'ar' ? { got: 'عرفوها' } : { got: 'Got it' };
    if (name !== 'act') return; const size = await p.evaluate(() => { const w = gn.session.mine.w; return Math.max(...[...document.querySelectorAll('#root *')].filter(e => w.includes(e.textContent)).map(e => parseFloat(getComputedStyle(e).fontSize))); }); ok('the word can be read from across a room: ' + size, size >= 44);
    await p.waitForTimeout(600); const n = await p.evaluate(() => gn.session.room.G.n); await p.getByRole('button', { name: T.got }).first().click(); await p.waitForTimeout(700); await snap('charades-who-' + L);
    const box = await p.getByText('Farah', { exact: true }).first().boundingBox(); ok('everyone’s face is in view: ' + Math.round(box?.y ?? -1), box && box.y + box.height < p.viewportSize().height); await p.getByText('Farah', { exact: true }).first().click(); await p.waitForTimeout(500);
    ok('one tap on a face, and that word is done', await p.evaluate(n => gn.session.room.G.n > n && gn.session.room.G.done.at(-1)?.by === 'c3', n));
  }, ...more });
const guessing = game('charades', { crowd: 7, before: turnOf('c1'), steps: 4, as: 'charades-guess', rest: 900, play: () => undefined, mid: { act: [`r => { ${HIT}(r, 'c3'); ${HIT}(r, 'me'); }`] } });
const teams = up => game('charades', { crowd: 7, cfg: { teams: 1 }, before: turnOf(up), steps: 4, as: 'charades-teams-' + up, watch: false, rest: 800, play: () => undefined });
export default async o => { await acting()(o); await guessing(o); for (const up of ['me', 'c0', 'c1']) await teams(up)(o); };
