// Who's First?: the host's card, the bell, who was first and how much later the others were, a tie, and the point.
import { game } from '../help/game.mjs';
const ring = (...who) => `r => { for (const [i, id] of ${JSON.stringify(who)}.entries()) r.act(id, r.tok, { t: r.now() - 400 + i * 130, e: 5 }); }`;
// The room stands still here, so the moment after the first ring is ended by hand.
export const on = `const adv = r.advance.bind(r); r.advance = () => r.G?.step === 'open' && r.G.shut ? r.go('answer') : adv();`;
const host = game('buzz', { crowd: 6, cfg: { rounds: 3 }, before: `r => { ${on} }`, steps: 7, rest: 700, play: () => undefined,
  mid: { open: [ring('c2', 'c0', 'c3', 'c5')], answer: ['r => { r.G.q.forEach((x, i) => x.t = 1000 + i * 9); r.touch(); }', 'r => { r.G.q.forEach((x, i) => x.t = 1000 + i * 130); r.touch(); }'] } });
// Somebody else asks, and this person has the bell.
const bell = game('buzz', { crowd: 6, cfg: { rounds: 3, turns: 1 }, before: `r => { r.rnd = () => 0; ${on} }`, steps: 7, rest: 700, as: 'buzz-bell', watch: false, play: () => undefined,
  each: async ({ p, name, ok, snap }) => {
    if (name !== 'open') return; const b = await p.getByRole('button', { name: /Ring the bell|اقرع الجرس/ }).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.evaluate(() => { window.at = 0; addEventListener('mousedown', () => { window.at = gn.session.now(); }, { once: true, capture: true }); }); await p.mouse.down(); await p.waitForTimeout(90); await snap('buzz-down'); await p.mouse.up(); await p.waitForTimeout(200); await snap('buzz-rings');
    const r = await p.evaluate(() => [window.at, gn.session.room.G.q.find(x => x.id === 'me')?.t]); ok(`what counts is the moment the finger came down: ${Math.round(Math.abs(r[0] - r[1]))} ms out`, Math.abs(r[0] - r[1]) < 12);
  } });
// Nobody knew.
const none = game('buzz', { crowd: 4, cfg: { rounds: 3 }, steps: 3, rest: 500, as: 'buzz-none', watch: false, play: () => undefined, mid: { open: [`r => { r.act('me', r.tok, { none: 1 }); }`] } });
export default async o => { await host(o); await bell(o); await none(o); };
