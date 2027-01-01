// A bad night: 15 phones, and one message in five never arrives. Everyone still has to see the right thing within 3 seconds of each change.
import { ok, part, table, until, wait } from './phones.mjs';
await part('lose', async () => {
  const T = await table(), h = await T.host(); T.lose(.2, [20, 120]);
  const t0 = Date.now(), rest = await Promise.all(Array.from({ length: 14 }, (_, i) => T.join('P' + i, i % 4 ? 'link' : 'code'))); ok(h.S.players.length === 15, '15 phones came in', Date.now() - t0 + ' ms, the slowest');
  const took = []; for (let i = 0; i < 12; i++) { h.s.room.pace = ['calm', 'quick'][i % 2]; h.s.room.touch(); const seq = h.S.seq; took.push(...await Promise.all(rest.map(p => until(() => p.S.seq >= seq, 'change ' + i, 6000)))); await wait(60); }
  took.sort((a, b) => a - b); ok(took.at(-1) < 3000, 'every change reaches everyone', `usually ${took[took.length >> 1]} ms, the slowest of ${took.length} ${took.at(-1)} ms`);
  // A card game: everyone's own hand reaches them, and every move made once counts once
  h.s.room.start('cards', { bots: 0 }); await until(() => T.same(h), 'the game', 5000);
  ok(rest.every(p => p.g.id === 'cards'), 'everyone is in the game'); h.s.room.advance(); await until(() => rest.every(p => p.g.step === 'deal'), 'the tables', 5000); h.s.room.advance(); await until(() => rest.every(p => p.g.step === 'tables' && p.s.mine?.hand.length), 'hands', 5000);
  ok(rest.every(p => JSON.stringify(p.s.mine.hand) === JSON.stringify(h.s.room.mine(p.me.id).hand)), 'everyone has their own cards');
  const all = h.s.room.G; let moves = 0; await until(() => all.t0.step === 'turn' && all.t1.step === 'turn', 'both tables', 9000);
  for (let i = 0; i < 12; i++) {       // 15 people are two tables: a move at one, then at the other
    const k = i % 2, G = all['t' + k], p = T.all.find(x => x.me.id === all.seats[G.chairs[G.turn]].who[0]), n = G.no, a = G.col === 4 ? { col: 1 } : { draw: 1 }; await until(() => p.S.seq === h.S.seq && p.g.tabs[k].no === n, 'their turn', 5000);
    p.s.act({ ...a, no: n }); const ms = await until(() => G.no > n || G.col < 4 && a.col !== undefined || G.drew !== null, 'the move', 4000); moves = Math.max(moves, ms); if (G.drew !== null) { p.s.act({ pass: 1, no: n }); await until(() => G.no > n, 'pass', 4000); }
  }
  ok(moves < 3000, 'every move arrives', `the slowest ${moves} ms`); await until(() => rest.every(p => p.S.seq === h.S.seq), 'level', 4000);
  ok(rest.every(p => [0, 1].every(k => p.g.tabs[k].turn === all['t' + k].turn && p.g.tabs[k].count.join() === all['t' + k].hands.map(x => x.length).join())), 'everyone sees the same tables');
  await until(() => rest.every(p => p.s.clock.list.length >= 5), 'clocks', 6000); const off = rest.map(p => Math.abs(p.s.now() - h.s.now())); ok(Math.max(...off) < 40, 'one clock, on a slow line', `worst ${Math.max(...off).toFixed(0)} ms`);
  T.close();
});
