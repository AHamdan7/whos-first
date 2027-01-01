// Two tables and a final: 15 people, from who sits where to who won, for someone who gets to the final, someone who doesn't, and someone watching.
import { faults } from '../help/game.mjs';
import { set } from '../help/room.mjs';
import { OVERLAP } from './cards.mjs';

const ready = `(() => { const r = gn.session.room; while (gn.session.bots.length) r.remove(gn.session.bots.pop().id); r.gone = {}; ['Karim', 'سلمى', 'Abdulrahman Aziz', 'Farah', 'زياد', 'Lina', 'Omar', 'Noor', 'Sami', 'هدى', 'Rami', 'Dana', 'Tala', 'Jad'].forEach((name, i) => r.join({ id: 'c' + i, name, av: 202 + i * 2 })); r.on.forEach(id => r.seen[id] = 1e15); r.tick = () => {}; r.rnd = (n => () => (n = n * 48271 % 2147483647) / 2147483647)(91);
  const T = k => r.G['t' + k], who = (k, s) => r.G.seats[T(k).chairs[s]].who[0]; Object.assign(globalThis, { T, who,
    begin: play => { r.G = null; r.step = ''; r.phase = 'lobby'; r.ask('cards', {}); for (const x of r.players) r.say(x.id, play || x.id !== 'me'); r.begin(); },
    my: () => [0, 1].find(k => T(k).chairs.some(i => r.G.seats[i].who.includes('me'))), seat: k => T(k).chairs.findIndex(i => r.G.seats[i].who.includes('me')),
    deal: () => { r.advance(); for (const k of [0, 1]) r.logic.nudge(r.G, k, r.env); r.touch(); },
    // Seat s goes out, and 'me' is left with little or a lot.
    out: (k, s, little) => { const t = T(k), i = seat(k), card = t.hands[s].find(x => typeof x.v === 'number') ?? t.deck.find(x => typeof x.v === 'number'); t.deck.push(...t.hands[s].filter(x => x !== card)); t.deck = t.deck.filter(x => x !== card); t.hands[s] = [card]; if (i >= 0 && i !== s && little) { t.deck.push(...t.hands[i]); t.hands[i] = [t.deck.splice(t.deck.findIndex(x => x.v === 1), 1)[0]]; } Object.assign(t, { turn: s, pend: 0, dare: null, open: null, drew: null, top: { ...t.top, v: card.v }, col: card.c }); return r.act(who(k, s), r.tok, { play: card.i, no: t.no }); },
    // The winners' moment is over.
    done: k => { T(k).done = 1; const go = r.logic.tick(r.G, { ...r.env }); go?.go ? r.go(go.go) : r.touch(); } }); })()`;

export default async function ({ open, ok, dark, width }) {
  const L = dark === (width > 350) ? 'en' : 'ar', kind = dark ? 'dark' : 'light';
  const start = async () => { const { p } = await open('?relay=ws://127.0.0.1:1', ...set({ L, me: { id: 'me', name: 'Yara', av: 201 } })); p.setDefaultTimeout(8000); await p.getByText(L === 'ar' ? 'العب وحدك' : 'Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S); await p.evaluate(ready); return p; };
  const look = async (p, what, ms = 900) => { await p.waitForTimeout(ms); await p.screenshot({ path: `test/shots/out/tables-${what}-${width}-${kind}.png` }); const bad = await faults(p, { small: OVERLAP, off: OVERLAP }); ok(`${what}: ${bad.join(' · ')}`, !bad.length); }, says = async (p, what, en, ar) => { const t = await p.locator('#root').innerText(); ok(`${what} says ${en}`, t.includes(L === 'en' ? en : ar)); };
  await Promise.all([
    (async () => {       // all the way to winning it
      const p = await start(), run = f => p.evaluate(`(${f})(gn.session.room)`); await p.evaluate(() => { const r = gn.session.room; r.ask('cards', {}); for (const x of r.players) r.say(x.id, true); }); await p.waitForTimeout(300); await says(p, 'before', 'two tables, then a final', 'طاولتان ثم نهائي'); await look(p, 'who');
      await run(() => begin(true)); await look(p, 'split', 1300); await run(() => deal()); await look(p, 'play', 1200); await says(p, 'play', `Table ${await run(() => 2 - my())}`, 'الطاولة');
      await run(() => { const k = my(), s = (seat(k) + 2) % T(k).chairs.length; out(k, s, true); }); await look(p, 'over', 2600); await run(() => done(my())); await look(p, 'done'); await says(p, 'done', 'You’re in the final!', 'وصلت إلى النهائي!');
      await p.getByRole('button', { name: L === 'en' ? /^Watch table/ : /^شاهد الطاولة/ }).click(); await look(p, 'other', 1100); await run(() => { const k = 1 - my(); out(k, 1); done(k); }); ok('on to the final four', await run(r => r.step === 'mid')); await look(p, 'mid', 1500);
      await run(r => { r.advance(); r.logic.nudge(r.G, 2, r.env); r.touch(); }); await look(p, 'final', 1700); await run(() => out(2, T(2).chairs.findIndex(i => gn.session.room.G.seats[i].who.includes('me')))); await look(p, 'won', 3000); ok('the last word', await run(r => r.step === 'over')); await run(r => r.advance()); await look(p, 'results', 2600);
    })(),
    (async () => {       // third at their table, then watching; the other table runs out of time
      const p = await start(), run = f => p.evaluate(`(${f})(gn.session.room)`); await run(() => begin(true)); await run(() => deal()); await run(() => { const k = 1 - my(); out(k, 1); }); await p.waitForTimeout(300); await run(() => done(1 - my())); await look(p, 'limit'); await says(p, 'limit', 'left here', 'بقي هنا');
      await run(() => { const k = my(), s = (seat(k) + 1) % T(k).chairs.length; out(k, s); done(k); }); await look(p, 'mid-out', 1500); await says(p, 'mid-out', 'Now the final', 'الآن النهائي'); await run(r => { r.advance(); r.logic.nudge(r.G, 2, r.env); r.touch(); }); await look(p, 'final-out', 1500);
    })(),
    (async () => {       // not playing at all
      const p = await start(), run = f => p.evaluate(`(${f})(gn.session.room)`); await run(() => begin(false)); await look(p, 'w-split', 1300); await run(() => deal()); await look(p, 'w-play', 1100); const one = await run(() => T(1).no); void one; await p.getByRole(width > 350 ? 'radio' : 'button', { name: L === 'en' ? 'Table 2' : 'الطاولة 2' }).click(); await look(p, 'w-two', 900);
      const here = await p.evaluate(() => [...document.querySelectorAll('[aria-label]')].map(e => e.ariaLabel).join(' ')), names = await run(r => T(1).chairs.slice(1).map(i => r.G.seats[i].n)); ok('the other table is shown', names.filter(n => here.includes(n)).length === names.length);
      await run(() => { out(1, 1); done(1); }); await p.waitForTimeout(500); const now = await p.evaluate(() => [...document.querySelectorAll('[aria-label]')].map(e => e.ariaLabel).join(' ')), first = await run(r => T(0).chairs.slice(1).map(i => r.G.seats[i].n)); ok('when that one is done, on to the other', first.every(n => now.includes(n)));
    })(),
  ]);
}
