// Finding each other: by link, by code, a wrong code, a locked room, the master away from the door, and nothing readable on the relay.
import { ok, part, table, until, wait } from './phones.mjs';
await part('meet', async () => {
  const T = await table({ relays: 2 }), h = await T.host('Karim-Secret'); T.relays.forEach(r => { r.keep = true; });
  const a = await T.join('Yara-Secret'), b = await T.join('سلمى', 'code');
  ok(a.took < 2000, 'in by link', a.took + ' ms'); ok(b.took < 2000, 'in by code', b.took + ' ms');
  await until(() => T.same(h), 'everyone sees the same'); ok(h.S.players.length === 3 && b.S.players.some(p => p.name === 'Yara-Secret'), 'all three are there');
  ok(b.s.key === h.s.key && b.s.before.key === h.s.key, 'the one with the code now has the key too');
  // The clock
  await until(() => a.s.clock.list.length >= 5 && b.s.clock.list.length >= 5, 'clocks'); ok([a, b].every(p => Math.abs(p.s.now() - h.s.now()) < 5), 'one clock', [a, b].map(p => (p.s.now() - h.s.now()).toFixed(1)).join(' '));
  // Nothing readable on the relay
  const seen = T.relays.flatMap(r => r.seen), all = Buffer.concat(seen.flatMap(x => [Buffer.from(x.topic), x.b])), key = Buffer.from(h.s.key, 'base64url');
  ok(seen.length > 20 && !['Secret', 'سلمى', h.s.code, h.me.id, a.me.id, '"k"'].some(w => all.includes(w) && w !== a.me.id && w !== h.me.id) && !all.includes(key), 'nothing readable on the relay', seen.length + ' messages');
  // A wrong code, and a pause after six
  const w = T.phone('Lost'), wrong = h.s.code === '123456' ? '123457' : '123456', t = Date.now(); w.store.set('tries', { n: 5, until: 0 }); w.s.join(w.me, wrong);
  await Promise.all([
    until(() => w.s.trouble, 'no such room', 9500).then(() => { ok(w.s.trouble === 'none' && Date.now() - t < 8600, 'a wrong code says so', Date.now() - t + ' ms'); w.s.join(w.me, h.s.code); ok(w.s.trouble === 'wait' && w.s.waitFor > 25, 'six wrong codes: a pause'); }),
    (async () => {
      // Reactions: at most one a second each
      const got = []; h.s.onReact = r => got.push(r); a.s.react(2); a.s.react(3); await until(() => got.length, 'a reaction'); ok(got.length === 1 && got[0].id === a.me.id && got[0].k === 2, 'a reaction reaches the others');
      // The master is away from the door: someone else answers after 3 seconds
      await until(() => h.S.next.length === 2, 'steady phones'); const c = T.phone('Nour'); h.deaf = true; const un = h.s.knocked; h.s.knocked = () => {}; const t0 = Date.now(); h.s.net.unlisten((await import('../../src/net/lock.ts')).doorOf(h.s.code));
      c.s.join(c.me, h.s.code); await until(() => c.s.key, 'another phone answering'); ok(Date.now() - t0 > 2500 && c.s.key === h.s.key, 'another phone opens the door', Date.now() - t0 + ' ms'); h.deaf = false; await until(() => c.s.joined, 'then in');
      // Sent out, and locked
      h.s.kick(c.me.id); await until(() => c.s.trouble === 'out', 'sent out'); c.s.join(c.me, h.s.link); await until(() => c.s.trouble === 'out', 'and not let back'); ok(!h.S.players.some(p => p.id === c.me.id), 'someone sent out stays out'); h.s.room.letBack(c.me.id);
      c.s.join(c.me, h.s.link); await until(() => c.s.joined, 'let back'); ok(true, 'unless the master lets them back');
    })(),
  ]);
  h.s.room.lock = true; h.s.room.touch(); await until(() => a.S.lock && b.S.lock, 'locked'); const d = T.phone('Late'); d.s.join(d.me, h.s.code); const e = T.phone('Cousin'); e.s.join(e.me, h.s.link);
  await until(() => e.s.joined, 'by link'); ok(true, 'a locked room still lets in someone with the link'); await wait(3500); ok(!d.s.key, 'and nobody answers the door'); d.s.stop();
  // The night is ended for everyone
  h.s.end(); await until(() => a.s.trouble === 'ended' && b.s.trouble === 'ended', 'the end'); ok(!a.s.before && !h.s.before, 'the end, for everyone'); T.close();
});
