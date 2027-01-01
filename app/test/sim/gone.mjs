// The master's phone disappears in the middle of a game. Someone carries on with everything as it was, and nobody could have peeked.
import { ok, part, table, until, wait } from './phones.mjs';
const { GAMES } = await import('../../src/rules/games.js'), { openJson } = await import('../../src/net/lock.ts'), { from64 } = await import('../../src/net/bytes.ts');
// A game with one step of three minutes, like the sports: scores creep up, the step never changes.
GAMES.long = { cap: 50, first: 'play', paced: [], init: () => ({ of: 1, sc: {} }), enter: () => 180000, next: () => 'round', act(G, id, a) { G.sc[id] = a.sc; return true; }, view: G => ({ sc: G.sc }), bot: () => null };
const start = async (n, name = 'Karim') => { const T = await table(), h = await T.host(name); const rest = await Promise.all(Array.from({ length: n }, (_, i) => T.join('P' + i))); await until(() => h.S.next.length === Math.min(3, n), 'steady phones'); return [T, h, rest]; };
const look = room => JSON.stringify([room.G.hands, room.G.turn, room.G.deck, room.G.top, room.G.col, room.G.score, room.players.map(p => p.pts), room.night.length]);

const cards = async () => {
  const [T, h, rest] = await start(4); h.s.room.players[2].pts = 70; h.s.room.start('cards', { bots: 0 }); h.s.room.advance(); h.s.room.advance(); await until(() => T.same(h), 'the deal'); await wait(1600);
  const was = look(h.s.room), hands = h.s.room.G.hands, turn = h.g.turn, mine = Object.fromEntries(rest.map(p => [p.me.id, JSON.stringify(p.s.mine.hand)])), left = h.g.end - h.s.now();
  // What each phone could read: its own hand and nobody else's, and nobody holds both halves of the spare copy
  const copy = rest.find(p => p.s.half.copy), key = rest.find(p => p.s.half.shard); ok(copy && key && copy !== key && !copy.s.half.shard && !key.s.half.copy, 'the spare copy and its key are on two phones');
  const k = h.s.at.key, odd = []; for (const p of rest) for (const [to, b] of p.got) { const m = openJson(k, b); if (!m) continue; const t = JSON.stringify(m); if (m.k === 'mine' && m.v && t.includes('"hand"') && !JSON.stringify(m.v.hand).startsWith('[')) odd.push(m); if (m.k === 'mine' && to !== 'p') odd.push(m); if (/"hands"|"deck"/.test(t)) odd.push(m.k); if (m.k === 'mine' && m.v?.hand && !hands.some((x, s) => h.s.room.G.seats[s].who[0] === p.me.id && x.some(c => m.v.hand.some(y => y.i === c.i)))) odd.push('another’s hand'); }
  ok(!odd.length, 'no phone was sent anyone else’s cards', odd.slice(0, 3).join()); ok(copy.s.half.copy.list.every(b => !openJson(k, from64(b))), 'the copy can’t be opened with the room’s key');
  const t = Date.now(); T.kill(h); const ms = await until(() => rest.every(p => p.S.host !== h.me.id), 'someone taking over', 12000); const n = rest.find(p => p.s.isMaster);
  ok(ms < 10000, 'someone takes over', ms + ' ms'); ok(n === copy && look(n.s.room) === was, 'every card, turn and score as it was'); await until(() => rest.every(p => p.s.mine?.hand), 'hands again');
  ok(rest.every(p => JSON.stringify(p.s.mine.hand) === mine[p.me.id]) && rest.every(p => p.g.turn === turn), 'everyone still has their own hand'); const now = n.g.end - n.s.now(); ok(now > left - 3500 && now <= left + 2500, 'and the time they had', `${(left / 1000).toFixed(1)} then, ${(now / 1000).toFixed(1)} now`);
  // The old master wakes up: one room, and they're back in their seat
  T.wake(h); await until(() => !h.s.isMaster && h.s.joined && h.S.epoch === n.S.epoch, 'the old master stepping down', 5000); await until(() => h.s.mine?.hand, 'their hand'); ok(h.s.mine.hand.length === hands[h.g.seats.findIndex(s => s.who[0] === h.me.id)].length, 'the old master is a player again, with the same cards');
  await wait(1200); ok(T.all.filter(p => p.s.isMaster).length === 1 && T.all.every(p => p.S.host === n.me.id), 'nothing splits in two');
  h.s.askCrown(); await until(() => h.s.isMaster && T.all.every(p => p.S.host === h.me.id), 'the crown back'); ok(look(h.s.room) === was || h.s.room.G.turn !== turn, 'and can have the crown back, in the middle of the game'); await wait(1000); ok(T.all.filter(p => p.s.isMaster).length === 1, 'still one master'); T.close();
};
const long = async () => {
  const [T, h, rest] = await start(3); h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play');
  for (let i = 1; i < 30; i++) { rest.forEach((p, k) => p.s.act({ sc: i * (k + 1) })); await wait(90); } await wait(1700); const sc = JSON.stringify(h.s.room.G.sc), end = h.g.end; T.kill(h); const ms = await until(() => rest.every(p => p.S.host !== h.me.id), 'taking over', 12000), n = rest.find(p => p.s.isMaster);
  ok(ms < 10000 && JSON.stringify(n.s.room.G.sc) === sc && n.g.step === 'play', 'the same in a game with one long step', ms + ' ms'); ok(Math.abs(n.g.end - end) < 10500, 'the clock waited'); T.close();
};
const all = async () => {       // every relay stops for everybody at once, in the middle of a game: when they're back, so is the game, with the same master
  const [T, h, rest] = await start(3); h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play'); await wait(1500); const count = h.s.room.count; T.relay.deaf = true; T.relay.cut(); await wait(14000); T.relay.deaf = false; await until(() => T.all.every(p => p.s.net.up), 'lines back', 12000); await until(() => T.same(h), 'level', 9000); await wait(6000);
  ok(h.s.isMaster && T.all.filter(p => p.s.isMaster).length === 1 && T.all.every(p => p.S.host === h.me.id) && h.s.room.G?.id === 'long' && h.s.room.count === count, 'no signal for anyone for 14 seconds: the same game goes on, with the same master'); T.close();
};
const both = async () => {      // the master and the phone with the copy go together: the scores are kept and the game ends
  const [T, h, rest] = await start(3); h.s.room.players[1].pts = 40; h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play'); await wait(1500); const copy = rest.find(p => p.s.half.copy); T.kill(h); T.kill(copy); const left = rest.filter(p => p !== copy), t = Date.now();
  await until(() => left.every(p => ![h.me.id, copy.me.id].includes(p.S.host)), 'somebody else', 30000); ok(left[0].S.phase !== 'game' && left[0].S.players.some(p => p.pts === 40), 'with the spare copy gone too, the scores are kept', Date.now() - t + ' ms'); T.close();
};
const short = async () => {     // a quick look at another app, or a call
  const [T, h, rest] = await start(2), a = rest[0]; a.away(); await until(() => !h.S.players.find(p => p.id === a.me.id).on, 'back soon'); ok(true, 'leaving the app says so at once'); a.home(); const ms = await until(() => h.S.players.find(p => p.id === a.me.id).on, 'back'); ok(ms < 1500, 'and coming back', ms + ' ms');
  T.relay.cut(); await until(() => !a.s.net.up, 'cut'); const t = await until(() => T.all.every(p => p.s.net.up), 'lines back'); h.s.room.pace = 'quick'; h.s.room.touch(); await until(() => T.same(h), 'the same again'); ok(true, 'the line drops for everyone and comes back', t + ' ms');
  const s = await T.phone('Karim', h.store); h.away(); h.s.stop(); await wait(300); s.me = { ...h.me }; s.s.back(s.me); await until(() => s.s.isMaster && rest.every(p => p.S.epoch === s.S.epoch), 'the master’s page opened again'); ok(s.S.players.length === 3 && s.S.pace === 'quick', 'the master refreshes and nothing is lost');
  s.s.leave(); await until(() => rest.some(p => p.s.isMaster), 'handing over'); await until(() => rest.every(p => rest.some(q => q.me.id === p.S.host)), 'both know'); ok(rest[0].S.players.length === 3, 'the master leaves and someone else has the room'); T.close();
};
const early = async () => {     // one game has ended and the next is only just starting: the old one must not come back
  const [T, h, rest] = await start(3); h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play'); await wait(1300); h.s.room.finishGame(); await wait(1500); const nights = h.s.room.night.length; h.s.room.start('cards', { bots: 0 }); await until(() => rest.every(p => p.g?.id === 'cards'), 'the new game'); await wait(40); T.kill(h);
  await until(() => rest.every(p => p.S.host !== h.me.id), 'someone carrying on', 30000); const n = rest.find(p => p.s.isMaster); ok(n.s.room.G ? n.s.room.G.id !== 'long' && n.g.id === 'cards' : n.s.room.night.length === nights, 'a game that has ended never comes back', n.s.room.G ? 'the new one goes on' : 'the scores are kept'); T.close();
};
const half = async () => {      // the phone with the key was opened again, and then has no line for 6 seconds just when the master goes. The game still carries on
  const [T, h, rest] = await start(3); h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play'); await wait(1500); const key = rest.find(p => p.s.half.shard); key.s.half.drop(); await until(() => key.s.half.shard, 'the key again', 8000); ok(true, 'a phone that was opened again gets its key back');
  rest.find(p => p !== key).s.act({ sc: 7 }); await wait(1800); T.kill(h); T.kill(key); await wait(6000); T.wake(key); await until(() => rest.every(p => p.S.host !== h.me.id), 'taking over', 20000); const n = rest.find(p => p.s.isMaster); ok(n.s.room.G?.id === 'long' && Object.values(n.s.room.G.sc).join() === '7', 'the game carries on though the key came late'); T.close();
};
const alone = async () => {     // the master comes back to the app with no signal for a while: the clock waits for them
  const [T, h, rest] = await start(2); h.s.room.start('long'); h.s.room.advance(); await until(() => T.same(h), 'play'); await wait(1500); const room = h.s.room, left = room.timer(); T.relay.deaf = true; T.relay.cut(); await until(() => !h.s.net.up, 'no line'); h.s.return(3000); await wait(5000); ok(!h.s.room || room.stepNo === h.s.room.stepNo, 'it waits'); T.relay.deaf = false; await until(() => T.all.every(p => p.s.net.up), 'lines', 12000); await wait(2500);
  ok(h.s.isMaster && h.s.room.timer() > left - 4500, 'nobody lost the time', `${(left / 1000).toFixed(1)} then, ${(h.s.room?.timer() / 1000).toFixed(1)} now`);
  // Someone leaves and comes back without opening the page again: what they do still counts
  const a = rest[0]; for (let i = 1; i < 6; i++) { a.s.act({ sc: i }); await wait(40); } const link = h.s.link; a.s.leave(); await wait(200); a.s.join(a.me, link); await until(() => a.s.joined && a.g?.step === 'play', 'back in'); a.s.act({ sc: 50 }); await until(() => h.s.room.G.sc[a.me.id] === 50, 'the first move after coming back', 3000); ok(true, 'someone who left and came back is heard at once'); T.close();
};
const pretend = async () => { const [T, h] = await start(1); h.s.pretend(1); ok(h.s.room.test && h.S.players.length === 3, 'with a pretend player nothing counts'); h.s.kick(h.s.bots[0].id); ok(!h.s.room.test && !h.s.bots.length && h.s.room.players.length === 2, 'and when the last one is sent out, it does again');
  const r = h.s.room, end = () => { let n = 0; while (r.phase === 'game' && n++ < 60) r.advance(true); return !!r.night.at(-1)?.x; };
  h.s.pretend(1); r.start('count'); h.s.kick(h.s.bots[0].id); r.G.pts = { [h.me.id]: 2 }; ok(end(), 'a game that began as practice stays practice, though they left halfway');
  r.start('count'); r.G.pts = { [h.me.id]: 2 }; ok(!end(), 'and the next one counts');
  r.test = r.trying = true; h.s.pretend(1); h.s.kick(h.s.bots[0].id); ok(r.test, 'turned on by hand, it stays on after they’ve gone'); T.close(); };
await part('gone', () => Promise.all([cards(), long(), all(), both(), short(), early(), half(), alone(), pretend()]));
