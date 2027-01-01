// Letter Rush and Secret Words on 15 phones, from start to end. Everything a phone is sent is read for what it shouldn't know: other people's answers, and whose words are whose.
import { ok, part, table, until, wait } from './phones.mjs';
const { openJson } = await import('../../src/net/lock.ts'), { LETTERS } = await import('../../src/rules/content/letters.js');
await part('wordgames', async () => {
  const T = await table(), h = await T.host(), rest = await Promise.all(Array.from({ length: 14 }, (_, i) => T.join('P' + i))), r = h.s.room, all = T.all, k = h.s.at.key, seen = n => until(() => all.every(p => p.deaf || p.g?.tok === r.tok && p.g.tv === r.tv), n), by = id => all.find(p => p.me.id === id);
  const read = f => { for (const p of rest) for (const [to, x] of p.got) { const m = openJson(k, x); if (m) f(p, m, to); } };
  // Letter Rush: fifteen people type as people do, one loses the signal, one finishes first
  r.start('letters', { rounds: 2, only: ['B', 'M'] }); if (r.step !== 'spin') r.advance(); let wrong = 0, secret = 0;
  for (let round = 1; round <= 2; round++) {
    await until(() => r.step === 'spin' && r.G.round === round, 'the letter'); await seen('the letter everywhere'); r.advance(); await seen('writing'); const l = r.G.L.en, cats = r.G.cats, want = {}; rest.forEach(p => { p.got.length = 0; });
    for (const [i, p] of all.entries()) { const d = {}; for (const [j, c] of cats.entries()) { d[c] = `${l}o${i % 3 === 0 ? 'same' : 'x' + i}zq ${j}`; p.s.act({ d: { ...d } }, 'd'); } want[p.me.id] = d; }
    const lost = rest[5]; T.kill(lost); await wait(400); T.wake(lost); lost.s.net.list.forEach(x => x.up || x.open?.()); await until(() => all.every(p => cats.every(c => r.G.ans[p.me.id]?.[c] === want[p.me.id][c])), 'every answer', 6000);
    const first = rest[2]; first.s.act({ d: want[first.me.id], stop: 1 }, 'd'); await until(() => r.G.stop === first.me.id, 'the first to finish'); await seen('hearing who finished'); ok(all.every(p => p.g.end - p.s.now() < 10100 && p.g.stop === first.me.id), 'everyone has ten seconds left once someone has finished');
    // With the space: the locked spare copy is random letters, and now and then those say "zq" too
    read((p, m) => { const t = JSON.stringify(m); if (/zq \d/.test(t)) secret++; });
    for (const p of all) p.s.act({ d: want[p.me.id], stop: 1 }, 'd'); await until(() => r.step === 'hold' || r.step === 'check', 'all done', 5000); for (const p of all) p.s.act({ d: want[p.me.id] }, 'd'); await until(() => r.step === 'check', 'checking', 5000);
    for (let c = 0; c < cats.length; c++) {
      await until(() => r.step === 'check' && r.G.ci === c, 'box ' + c); await seen('the box everywhere'); const rows = rest[0].g.rows; if (rows.length !== 15 || rows.some(x => x.t !== want[x.id][cats[c]] || x.p !== (all.findIndex(p => p.me.id === x.id) % 3 === 0 ? 5 : 10))) wrong++;
      if (c === 1) { const bad = all[1].me.id, n = rest[0].g.need; for (const p of all.slice(4, 4 + n)) p.s.act({ doubt: bad, on: 1 }, 'doubt'); await until(() => rest[9].g.rows.find(x => x.id === bad).p === 0, 'ruling one out'); h.s.act({ fix: bad, p: 10 }, 'fix'); await until(() => rest[9].g.rows.find(x => x.id === bad).p === 10, 'the host settling it'); }
      await wait(720); h.s.act({ ok: 1 });
    }
    await until(() => r.step === 'tally', 'the points'); await seen('the points everywhere'); if (all.some((p, i) => rest[3].g.gain[p.me.id] !== (i % 3 === 0 ? 5 : 10) * cats.length)) wrong++; r.advance();
  }
  ok(!wrong, '15 phones, two letters: every answer and every point is right', wrong); ok(!secret, 'nobody is sent anyone’s words while they’re being written', secret); await until(() => h.S.phase !== 'game', 'results');

  // Secret Words: played to the end by people who know what they're doing
  for (const [sides, who] of [[2, 'any'], [4, 'cap']]) {
    rest.forEach(p => { p.got.length = 0; }); r.start('words', { sides, who }); if (r.step === 'intro') r.advance(); await seen('the cards'); const keys = new Set(r.G.seats.map(s => s.giver)), G = r.G; let clues = 0, swapped = 0;
    await until(() => all.every(p => !!p.s.mine?.key === keys.has(p.me.id)), 'the colours reaching those who give clues');
    while (r.step !== 'end' && clues < 60) {
      if (r.step === 'clue') {
        const seat = G.seats[G.turn], own = G.key.flatMap((x, i) => x === G.turn && G.open[i] === null ? [i] : []);
        if (!swapped && clues >= 1 && seat.giver !== h.me.id) {       // the clue-giver's phone goes: someone on their side takes over, and only then hears the colours
          const gone = by(seat.giver), mate = by(seat.who.find(id => id !== seat.giver && id !== h.me.id)); ok(!mate.s.mine, 'a teammate knows nothing'); T.kill(gone); r.seen[gone.me.id] = Date.now() - 20000; await until(() => mate.g.seats && mate.S.players.find(p => p.id === gone.me.id).on === false, 'noticing they have gone'); mate.s.act({ lead: 1 }, 'lead'); await until(() => mate.s.mine?.key, 'the colours going to the new one'); ok(seat.giver === mate.me.id, 'a teammate takes over giving the clues'); keys.add(mate.me.id); swapped = 1; continue;
        }
        by(seat.giver).s.act({ clue: 'Zq' + 'abcdefghij'[clues % 10] + 'klmno'[Math.floor(clues / 10)], n: Math.min(3, own.length) }, 'clue'); await until(() => r.step === 'guess', 'the clue'); await seen('the clue everywhere'); clues++;
      } else {
        const team = G.seats[G.turn], list = team.who.filter(id => id !== team.giver && r.players.find(p => p.id === id).on), own = G.key.findIndex((x, i) => x === G.turn && G.open[i] === null), t = r.tok, n = G.picks;
        for (const id of list) by(id).s.act({ tip: own }, 'tip'); await until(() => list.every(id => G.sug[id] === own) || r.tok !== t, 'suggestions'); const pick = who === 'cap' && list.includes(team.cap) ? team.cap : list[0];
        if (who === 'cap' && list.length > 1 && pick === team.cap) { by(list.find(id => id !== pick)).s.act({ pick: own }, 'pick'); await wait(150); if (G.picks !== n) ok(false, 'only the captain turns a card over'); }
        by(pick).s.act({ pick: own }, 'pick'); await until(() => G.picks !== n || r.tok !== t, 'the card turning'); await seen('the card everywhere'); if (r.step === 'guess' && r.tok === t && G.picks === 2 && clues < 4) { by(pick).s.act({ stop: 1 }, 'pick'); await until(() => r.tok !== t, 'stopping there'); await seen('the next side everywhere'); }
      }
    }
    await seen('the end'); ok(r.step === 'end' && G.won !== null && rest.filter(p => !p.deaf).every(p => p.g.won === G.won && p.g.key?.length === G.grid.length), `${sides} sides: played to the end, and then everyone sees whose they were`, `${clues} clues`); ok(swapped === 1, 'with one clue-giver lost on the way');
    let leaks = 0, notes = 0; const mine = new Map(rest.map(p => [p, 0])); read((p, m, to) => { const find = o => { if (!o || typeof o !== 'object') return false; return Array.isArray(o.key) && o.key.length === G.grid.length && !('won' in o) || Object.values(o).some(find); }; if (!find(m)) return; notes++; mine.set(p, mine.get(p) + 1); if (!keys.has(p.me.id)) leaks++; });
    ok(!leaks && notes > 0, 'the colours were only ever sent to those who give clues', `${notes} notes, ${leaks} elsewhere`); ok(rest.every(p => keys.has(p.me.id) || p.deaf || !p.s.mine), 'and nobody else has them now');
    const back = rest.filter(p => p.deaf); for (const p of back) { T.wake(p); p.s.net.list.forEach(x => x.up || x.open?.()); } r.advance(); await until(() => r.phase !== 'game', 'results'); await until(() => all.every(p => p.S && p.S.phase !== 'game'), 'everyone back', 9000);
  }
  T.close();
});
