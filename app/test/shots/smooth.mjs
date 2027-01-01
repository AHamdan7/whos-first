// The card table with eight people, on a phone four times slower than this computer: dealing, then a card played every half second.
import { set } from '../help/room.mjs';
export const phones = 1;
export default async function ({ open, ok }) {
  const { p } = await open('?relay=ws://127.0.0.1:1', ...set({ me: { id: 'me', name: 'Yara', av: 201 } })); await p.getByText('Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S);
  await p.evaluate(() => { const r = gn.session.room; while (gn.session.bots.length) r.remove(gn.session.bots.pop().id); r.gone = {}; ['Karim', 'سلمى', 'Abdul', 'Farah', 'زياد', 'Lina', 'Omar'].forEach((name, i) => r.join({ id: 'c' + i, name, av: 206 + i * 4 })); r.on.forEach(id => r.seen[id] = 1e15); });
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const pace = n => p.evaluate(n => new Promise(r => { const l = []; let was = performance.now(); const go = t => { l.push(t - was); was = t; l.length < n ? requestAnimationFrame(go) : r(l.slice(6).sort((a, b) => a - b)); }; requestAnimationFrame(go); }), n), say = l => `${l[l.length >> 1].toFixed(1)} ms in the middle, ${l[Math.floor(l.length * .95)].toFixed(0)} ms at worst but for 1 in 20`;
  await p.evaluate(() => { const r = gn.session.room; r.ask('cards', { bots: 0 }); for (const x of r.players) r.say(x.id, true); r.begin(); }); await p.waitForFunction(() => gn.session.S.g.step === 'deal'); const deal = await pace(150); ok(`dealing to eight: ${say(deal)}`, deal[deal.length >> 1] < 20); console.log('dealing to eight: ' + say(deal));
  await p.waitForFunction(() => gn.session.S.g.step === 'turn'); await p.evaluate(() => { const r = gn.session.room; setInterval(() => { const G = r.G; if (r.step !== 'turn') return; const id = G.seats[G.turn].who[0], a = r.logic.think(G, G.turn, r.env); if (a) r.act(id, r.tok, a); }, 500); });
  const play = await pace(240); ok(`playing with eight: ${say(play)}`, play[play.length >> 1] < 20); console.log('playing with eight: ' + say(play));
}
