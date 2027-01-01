// Charades and Forehead on 15 phones, with a fifth of all messages lost: the word goes only where it may, every tap counts once, and a turn survives a phone going away.
import { ok, part, table, until, wait } from './phones.mjs';
const { openJson } = await import('../../src/net/lock.ts'), { CHARADES } = await import('../../src/rules/content/charades.js'), { FOREHEAD } = await import('../../src/rules/content/forehead.js'), { seatOf } = await import('../../src/rules/seats.js');
await part('acting', async () => {
  const T = await table(), h = await T.host(), rest = await Promise.all(Array.from({ length: 14 }, (_, i) => T.join('P' + i))), r = h.s.room, all = T.all, k = h.s.at.key, by = id => all.find(p => p.me.id === id), seen = n => until(() => all.every(p => p.deaf || p.g?.tok === r.tok), n, 20000);
  /** Everything a phone has been sent, opened. */
  const sent = p => p.got.map(([, x]) => { const m = openJson(k, x); return m ? JSON.stringify(m) : ''; }), told = (p, w) => sent(p).some(s => [w[0], w[1]].some(x => x && s.includes(`"${x}"`))), clear = () => rest.forEach(p => { p.got.length = 0; });
  const begin = async (id, cfg) => { r.start(id, cfg); if (r.step === 'intro') r.advance(); await seen('the game'); clear(); };

  for (const teams of [0, 1]) {
    await begin('charades', { teams }); const G = r.G, up = by(G.up), name = teams ? 'charades in teams' : 'charades'; up.s.act({ l: 'ar' }, 'ready'); up.s.act({ go: 1, l: 'ar' }, 'ready'); await until(() => r.step === 'act', 'acting'); await seen('acting everywhere'); T.lose(.2, [0, 30]);
    const words = [], may = all.filter(p => p !== up && (G.all || !teams || seatOf(G.seats, p.me.id) === seatOf(G.seats, G.up)));
    for (let i = 0; i < 6; i++) { await until(() => up.s.mine?.w && up.s.mine.n === G.n, 'the next word', 9000); const n = up.s.mine.n; words.push(CHARADES[G.w]); if (i === 3) { up.s.act({ pass: 1, n }, 't'); } else { up.s.act({ got: 1, n }, 't'); await wait(20); const who = may[i % may.length]; up.s.act({ by: who.me.id, n }, 't'); up.s.act({ by: who.me.id, n }, 't'); } await until(() => r.G.n > n, 'word ' + i + ' counted', 9000); }
    ok(G.done.length === 6 && G.done.filter(x => x.x).length === 1, name + ': six words, each counted once, with a fifth of the messages lost'); T.lose(0); await wait(900); ok(words.every(w => rest.every(p => p === up || !told(p, w))), name + ': nobody but the actor was sent a word');
    ok(rest.every(p => p === up || p.g.hits.length === 5), 'and everyone sees how many were found'); r.advance(); await seen('the list'); ok(rest[3].g.list.length === 6 && words.every(w => told(rest.find(p => p !== up), w)), 'afterwards everyone sees the words'); const plus = Object.values(r.G.plus); ok(teams ? plus.every(n => n === 5) : r.G.plus[up.me.id] === 10 && plus.reduce((a, b) => a + b, 0) === 25, 'and the points are right', JSON.stringify(r.G.plus).replace(/[a-z0-9]{6,}/gi, 'x'));
    r.advance(); await until(() => r.step === 'ready' && r.G.up !== up.me.id, 'somebody else’s turn'); r.finishGame(); await until(() => h.S.phase !== 'game', 'the end');
  }

  for (const mode of ['call', 'head']) {
    await begin('forehead', {}); const G = r.G; let up = by(G.up); while (up === h) { up.s.act({ no: 1 }, 'ready' + G.round); await until(() => G.up !== h.me.id, 'somebody else'); up = by(G.up); } await seen('ready everywhere'); clear(); up.s.act({ mode }, 'ready'); await until(() => G.mode === mode, 'the way to play');
    if (mode === 'call') { const was = G.help; by(was).s.act({ not: 1 }, 'not'); await until(() => G.help !== was && rest[0].g.help === G.help, 'another helper'); ok(G.help !== G.up, 'the helper can say "not me"'); }
    up.s.act({ mode, go: 1 }, 'ready'); await until(() => r.step === 'go', 'guessing'); await seen('guessing everywhere'); T.lose(.2, [0, 30]); const tap = by(mode === 'call' ? G.help : G.up), words = [];
    for (let i = 0; i < 6; i++) { await until(() => tap.s.mine?.n === G.n, 'the next word', 9000); words.push(FOREHEAD[G.w]); await until(() => all.every(p => mode === 'call' && p === up || p.deaf || p.s.mine?.n === G.n), 'the word with everyone who helps', 9000); const n = G.n, a = { [i === 2 ? 'pass' : 'right']: 1, n }; tap.s.act(a, 't'); tap.s.act(a, 't'); await until(() => G.n > n, 'counted', 9000); }
    ok(G.done.length === 6 && G.done.filter(x => x.x).length === 1, `forehead, ${mode}: six words, each counted once`); T.lose(0); await wait(900);
    if (mode === 'call') ok(words.every(w => !told(up, w)) && !up.s.mine, 'on the call, the guesser’s phone was never sent a word'); else ok(words.every(w => told(up, w)), 'on the forehead, their own phone shows it');
    if (mode === 'call') { const go = by(G.help); T.cut?.(go); const was = G.help; r.players.find(p => p.id === was).on = false; r.seen[was] = 0; r.tick(); await until(() => G.help !== was, 'the helper’s phone going away', 9000); ok(G.help && G.help !== G.up, 'if the helper’s phone goes away, somebody else has the buttons'); }
    r.advance(); await seen('the list'); ok(rest[5].g.list.length === 6 && r.G.plus[up.me.id] === 5, 'five points for five words'); r.finishGame(); await until(() => h.S.phase !== 'game', 'the end');
  }
  T.close();
});
