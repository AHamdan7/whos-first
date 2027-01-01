// A whole game of cards on four real pages: a master, two players and someone watching, with two computer players. Nobody is ever sent anyone else's cards, and a phone that lost its line comes back to the right table.
import { ok, part, until, wait } from './phones.mjs';
import { openBrowser, phone } from '../../tools/browser.mjs';
import { APP, serve } from '../../tools/lib.mjs';
import path from 'node:path';
import { room } from '../help/room.mjs';

// Each page plays for itself, from what it was sent. It also writes down every card number it ever sees.
const play = `(() => { const s = gn.session, seen = globalThis.seen = { mine: new Set(), early: 0, was: '' }; let said = '';
  setInterval(() => { const g = s.S?.g, m = s.mine; if (!g || g.id !== 'cards') return; if (g.hands && g.step !== 'over' || JSON.stringify(g).includes('"deck"')) seen.early++; for (const x of m?.hand ?? []) seen.mine.add(g.round + '.' + x.i);
    const me = g.seats?.findIndex(x => x.who.includes(s.me)) ?? -1; if (g.step !== 'turn' || g.turn !== me || !m?.hand) return; const key = g.tok + g.drew + g.col; if (said === key) return; said = key;
    const fits = m.hand.filter(x => m.drew !== null ? x.i === m.drew : g.pend ? false : x.c === 4 || x.c === g.col || x.v === g.top.v); setTimeout(() => s.act(g.col === 4 ? { col: 1 } : fits.length ? { play: fits[0].i, c: 2, call: 1 } : m.drew !== null ? { pass: 1 } : { draw: 1 }), 60); }, 40); })()`;
await part('cards-web', async () => {
  const site = await serve(path.join(APP, 'dist')), b = await openBrowser(), all = [], R = await room(async (at = '', first, given) => { const one = await phone(b, {}); all.push(one); if (first) await one.p.addInitScript(first, given); await one.p.goto(site.url + at); return one; });
  const h = await R.host('Karim'), [y, s, w] = await Promise.all([R.join('Yara'), R.join('سلمى', { L: 'ar' }), R.join('Omar')]), P = [h, y, s, w];
  await until(() => R.run(r => r.players.length === 4), 'everyone'); await R.run(r => { r.pace = 'quick'; r.ask('cards', { bots: 2, rounds: 1 }); for (const x of r.players) r.say(x.id, x.name !== 'Omar'); r.begin(); });
  await Promise.all(P.map(x => x.p.waitForFunction(() => gn.session.S.g?.step === 'deal'))); ok(await R.run(r => r.G.seats.length) === 5, 'five hands'); await Promise.all(P.map(x => x.p.evaluate(play)));
  // The computer players don't stop to think, so the whole game fits in a minute. What was in each hand is kept for afterwards.
  await R.run(r => { globalThis.held = r.G.seats.map(() => new Set()); const note = () => r.G?.hands?.forEach((l, i) => l.forEach(x => held[i].add(r.G.round + '.' + x.i))); note(); const touch = r.touch.bind(r); r.touch = () => { note(); touch(); };       // at every change, not now and then: a card can be taken and played within a tenth of a second
    setInterval(() => { const G = r.G; if (r.step === 'turn') { if (!G.seats[G.turn].who.length) { const go = r.logic.deed(G, G.turn, null, r.logic.think(G, G.turn, r.env), r.env); if (go) { go.go ? r.go(go.go) : r.touch(); } } } }, 120); });
  await wait(6000); const turn = await R.run(r => r.stepNo); ok(turn > 8, 'it moves along', turn + ' steps');
  // Every page shows the same table.
  const same = async () => { const t = await Promise.all(P.map(x => x.p.evaluate(() => { const g = gn.session.S.g; return JSON.stringify([g.tok, g.top, g.count, g.col]); }))); return t.every(x => x === t[0]); }; await until(same, 'the same on every page'); ok(true, 'the same table on every page');
  // Yara loses the line in the middle, and comes back to how it is by then.
  if (await R.run(r => r.step) === 'turn') { await y.p.context().setOffline(true); await wait(3000); await y.p.context().setOffline(false); await until(() => y.p.evaluate(() => gn.session.status === 'on' && !gn.session.catching), 'the line back', 12000); await until(same, 'back to the right table', 12000); ok(true, 'after losing the line, straight to how it is now'); }
  await until(() => R.run(r => r.step === 'over' || r.phase !== 'game'), 'the end of the game', 70000); await Promise.all(P.map(x => x.p.waitForFunction(() => gn.session.S.g?.step === 'over'))); await wait(700);
  const cards = await Promise.all(P.map(x => x.p.evaluate(() => [gn.session.me, [...seen.mine], seen.early]))), held = await R.run(r => r.G.seats.map((s, i) => [s.who[0] ?? null, [...held[i]], r.G.hands[i].map(x => r.G.round + '.' + x.i)]));
  for (const [me, mine, early] of cards) { const own = held.find(x => x[0] === me); ok(!early && (own ? mine.every(x => own[1].includes(x) || own[2].includes(x)) : !mine.length), own ? 'only ever sent their own cards' : 'someone watching is never sent a card', `${mine.length}${early ? ', everyone’s too early' : ''} ${own ? mine.filter(x => !own[1].includes(x) && !own[2].includes(x)) : ''}`); }
  ok((await Promise.all(P.map(x => x.p.locator('[data-testid=now]').innerText()))).every(t => /won|الفوز|فزت/i.test(t)), 'every page says who won');
  const wrong = all.flatMap(x => x.errors).filter(e => !/ERR_INTERNET_DISCONNECTED|WebSocket/.test(e)); ok(!wrong.length, 'no errors', wrong.slice(0, 3).join(' | ')); await b.close(); site.close(); R.close();
});
