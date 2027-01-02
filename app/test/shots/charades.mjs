// Charades: getting ready, acting, who said it, time running out while choosing, guessing, and the other side's turn.
import { game } from '../help/game.mjs';
import { turnOf } from '../help/turn.mjs';

const HIT = `((r, id) => { const G = r.G, n = G.n; r.act(G.up, r.tok, { got: 1, n }); return r.act(G.up, r.tok, { by: id, n }); })`;
export const acting = (more = {}) => game('charades', { crowd: 7, before: turnOf('me'), steps: 5, as: 'charades-act', watch: false, rest: 800, play: () => undefined, mid: { act: [`r => { for (const c of ['c1', 'c2']) r.act(c, r.tok, { cheat: 1, n: r.G.n }); }`, `r => { for (const c of ['c3', 'c4']) r.act(c, r.tok, { cheat: 1, n: r.G.n }); }`, `r => { ${HIT}(r, 'c1'); ${HIT}(r, 'c4'); }`, `r => { for (let i = 0; i < 2; i++) r.act('me', r.tok, { pass: 1, n: r.G.n }); }`, `r => r.act('me', r.tok, { got: 1, n: r.G.n })`] },
  each: async ({ p, name, ok, snap }) => {
    const L = await p.evaluate(() => document.documentElement.lang), T = L === 'ar' ? { got: 'عرفوها', not: 'ليس هذه المرة', stay: 'لا، سألعب' } : { got: 'Got it', not: 'Not this time', stay: 'No, I’ll do it' };
    if (name === 'ready') { const up = () => p.evaluate(() => gn.session.room.G.up); await p.getByText(T.not, { exact: true }).click(); await p.waitForTimeout(500); await snap('charades-sure-' + L); ok('“Not this time” asks first', await up() === 'me'); await p.getByText(T.stay, { exact: true }).click(); await p.waitForTimeout(400); ok('and no is no', await up() === 'me' && await p.getByText(T.not, { exact: true }).count() === 1); }
    if (name !== 'act') return; const size = await p.evaluate(() => { const w = gn.session.mine.w; return Math.max(...[...document.querySelectorAll('#root *')].filter(e => w.includes(e.textContent)).map(e => parseFloat(getComputedStyle(e).fontSize))); }); ok('the word can be read from across a room: ' + size, size >= 44);
    await p.waitForTimeout(600); const n = await p.evaluate(() => gn.session.room.G.n); await p.getByRole('button', { name: T.got }).first().click(); await p.waitForTimeout(700); await snap('charades-who-' + L);
    const box = await p.getByText('Farah', { exact: true }).first().boundingBox(); ok('everyone’s face is in view: ' + Math.round(box?.y ?? -1), box && box.y + box.height < p.viewportSize().height); await p.getByText('Farah', { exact: true }).first().click(); await p.waitForTimeout(500);
    ok('one tap on a face, and that word is done', await p.evaluate(n => gn.session.room.G.n > n && gn.session.room.G.done.at(-1)?.by === 'c3', n));
  }, ...more });
const guessing = game('charades', { crowd: 7, before: turnOf('c1'), steps: 4, as: 'charades-guess', rest: 900, play: () => undefined, mid: { act: [`r => { ${HIT}(r, 'c3'); ${HIT}(r, 'me'); }`, `r => { for (const c of ['c2', 'c3']) r.act(c, r.tok, { cheat: 1, n: r.G.n }); }`] },
  each: async ({ p, name, ok, snap }) => { const b = p.getByRole('button', { name: /That’s cheating|هذا غش/ }); if (name !== 'act' || !await b.count()) return; await p.waitForTimeout(500); await b.click(); await p.waitForTimeout(500); await snap('charades-cheat-' + await p.evaluate(() => document.documentElement.lang)); ok('one person saying so changes nothing by itself', await p.evaluate(() => gn.session.room.G.call.join() === 'me' && !gn.session.room.G.out)); } });
const teams = up => game('charades', { crowd: 7, cfg: { teams: 1 }, before: turnOf(up), steps: 4, as: 'charades-teams-' + up, watch: false, rest: 800, play: () => undefined });
export default async o => { await acting()(o); await guessing(o); for (const up of ['me', 'c0', 'c1']) await teams(up)(o); };
