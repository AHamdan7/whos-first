// A whole game night with fifteen phones, ten times as fast as life: every game once, on lines that get worse and better, with people coming, going, watching,
// losing their signal for half a minute in every game, and the master's phone dying twice. At the end every score has to add up, on every phone.
import { K, spent } from '../help/fast.mjs';
import { ok, part, table, until, wait } from './phones.mjs';
import { FAMILY, VOTES } from '../help/quizzes.mjs';
const { GAMES } = await import('../../src/rules/games.js'), { openJson } = await import('../../src/net/lock.ts'), { uid } = await import('../../src/rules/util.js');
const hex = n => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join(''), pick = l => l[Math.floor(Math.random() * l.length)];
const PLAN = (process.env.ONLY?.split(',') ?? ['count', 'quiz', 'letters', 'archery', 'family', 'words', 'blink', 'cards', 'bowling', 'sketch', 'odd', 'proverb', 'golf', 'charades', 'votes', 'draw', 'hoops', 'baby', 'buzz', 'ramp', 'forehead', 'forecast', 'cups', 'bounce']);
// What happens at which game. `AT=11` with `ONLY=proverb` plays one game with what belongs to the twelfth.
const SHIFT = Number(process.env.AT ?? 0);
const LINES = { 1: ['one message in five is lost', T => T.lose(.2, [20, 120])], 4: ['everything takes 400 ms more', T => T.lose(0, [400, 400])], 7: ['a good line', T => T.lose(0, [10, 60])], 10: ['one message in five, and slow', T => T.lose(.2, [100, 400])], 14: ['a good line', T => T.lose(0, [10, 60])] }, DIES = [5, 15];
await part('night', async () => {
  const T = await table({ relays: 2 }), h = await T.host(), people = [h]; T.lose(0, [10, 60]); let boss = () => people.find(p => p.s.isMaster && !p.dead) ?? null;
  const quiet = new Set(), sent = [], pts = {}, notes = []; let joins = 0;
  const meet = async (name, by, id) => { const p = await T.join(name, by, boss()); people.push(p); joins++; return p; };
  await Promise.all(['Yara', 'سلمى', 'Abdulrahman', 'Farah', 'Omar', 'Noor', 'زياد', 'Lina', 'Sami', 'Huda', 'Rami'].map((n, i) => meet(n, i % 3 ? 'link' : 'code'))); ok(h.S.players.length === 12, 'twelve people at the start');
  // Each person looks at their own phone about once a second, and does what somebody would do there. What they do goes through their own phone and the relay.
  const n = new Map(), act = p => { const S = p.S, m = boss(); if (p.dead || p.off || !m || !S || S.phase !== 'game' || S.g.paused) return; const r = m.s.room, g = S.g, k = g.tok; if (!r?.G || r.tok !== k) return; if (n.get(p)?.k !== k) n.set(p, { k, n: 0, at: Date.now() + 500 + Math.random() * 3500 }); const x = n.get(p); if (Date.now() < x.at) return; x.n++; x.at = Date.now() + 900 + Math.random() * 1500;
    if (g.step === 'who') { if (!g.yes.includes(p.me.id) && !g.no.includes(p.me.id)) p.s.act({ in: quiet.has(p) ? 0 : 1 }); return; } if (g.sit.includes(p.me.id)) { if (p.wants && g.late) p.s.act({ join: 1 }); return; } if (g.step === 'intro') return void (g.got.includes(p.me.id) || p.s.act({ ok: 1 }));
    if (g.got.includes(p.me.id) && g.id !== 'cards') return; const a = GAMES[g.id].bot?.(r.G, p.me.id, r.env, x.n); if (g.id === 'letters' && a?.d) for (const c in a.d) a.d[c] ||= Math.random() < .5 ? pick([g.L.en, ...g.L.ar].filter(Boolean)) + pick(['ana', 'oro', 'ili', 'umu']) : '';       // pretend players have words for five letters only
    if (a) p.s.act(a); else if (r.logic.tap?.includes(g.step) && p === m) p.s.act({ next: 1 }); };
  const life = setInterval(() => people.forEach(act), 250);
  // Whoever is host by now: one who was away may be stepping down.
  const level = async what => { const on = people.filter(p => !p.dead && !p.off); await until(() => { const m = boss(); return !!m?.S && on.every(p => p.S?.seq === m.S.seq && p.S.epoch === m.S.epoch && p.S.host === m.me.id); }, what, 20000); };
  for (const [k, id] of PLAN.entries()) { const i = k + SHIFT;
    const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0), said = []; if (LINES[i]) { LINES[i][1](T); said.push(LINES[i][0]); }
    if (i === 2) { await meet('Dana', 'code'); said.push('someone new in the lobby'); } if (i === 9) { const p = people.find(p => p.me.name === 'Sami'); p.s.leave(); people.splice(people.indexOf(p), 1); said.push('someone went to bed'); }
    let m = boss(), r = m.s.room; quiet.clear(); const others = () => people.filter(p => !p.s.isMaster && !p.dead && !p.off); if (i % 3 === 1) { const p = pick(others()); quiet.add(p); said.push(p.me.name + ' watches'); }
    if (id === 'family') ok(pick(others()).s.giveQuiz({ name: 'X', secs: 20, t: Date.now(), list: FAMILY.map(({ p, ...q }) => q) }) !== false, 'a quiz from a guest'), await until(() => r.fq, 'the quiz', 9000); if (id === 'votes') { pick(others()).s.giveQuiz({ name: 'X', secs: 20, t: Date.now(), list: VOTES }, true); await until(() => r.vq, 'the votes', 9000); }
    if (id === 'baby') for (const p of people.slice(0, 5)) { p.s.act({ baby: { p: hex(16), pk: 'A'.repeat(22) + '==' } }); await wait(300); } if (id === 'baby') await until(() => r.photos().length >= 4, 'baby photos', 9000);
    const nights = r.night.length, before = Object.fromEntries(r.players.map(p => [p.id, p.pts])); r.ask(id, id === 'cards' ? { bots: 0 } : {}); await until(() => boss()?.s.room?.G && !['who', 'intro'].includes(boss().s.room.step), id + ' beginning', 70000);
    // In every game: one person has no signal for 30 seconds
    const gone = pick(others().filter(p => !quiet.has(p))); gone.dead = true; T.kill(gone); const back = wait(30000).then(async () => { T.wake(gone); gone.dead = false; }); if (quiet.size && i % 2) wait(6000).then(() => { for (const p of quiet) p.wants = 1; });
    if (i === 6) { meet('Tala', 'link').then(p => { p.wants = 1; }); said.push('someone new in the middle'); } if (i === 12) { meet('Jad', 'code'); said.push('someone new in the middle'); }
    if (i === 8) { T.relays[0].deaf = true; T.relays[0].cut(); said.push('one relay down'); } if (i === 11) { T.relays[1].deaf = true; T.relays[1].cut(); wait(20000).then(() => { T.relays.forEach(x => { x.deaf = false; }); }); said.push('both down for 20 s'); }
    let dead = null; if (DIES.includes(i)) { await wait(9000); dead = boss(); dead.dead = true; T.kill(dead); const t = Date.now(); await until(() => boss(), 'someone taking over', 25000); said.push(`the master’s phone died: ${boss().me.name} carried on after ${((Date.now() - t) / 1000).toFixed(1)} s`); ok(boss().s.room.G?.id === (id === 'votes' ? 'family' : id) || boss().s.room.phase === 'board', 'the same game carries on', boss().s.room.G?.id ?? boss().s.room.phase); wait(20000).then(() => { T.wake(dead); dead.dead = false; }); }
    const ms = await until(() => boss()?.s.room?.phase === 'board', `${id} ending (${boss()?.s.room?.step} ${boss()?.s.room?.G?.round}/${boss()?.s.room?.G?.of})`, 1500000); await back; if (dead) await until(() => !dead.dead, 'the old master', 30000);
    await until(() => people.every(p => p.s.net.up > 0), 'everyone’s line', 30000); await level('everyone seeing the results of ' + id); ok(people.filter(p => p.s.isMaster).length === 1, `${i + 1}. ${id}`, `${at()} s${said.length ? '. ' + said.join(', ') : ''}`);
    r = boss().s.room; const last = r.last; for (const p of r.players) { const g = last.gain[p.id] ?? 0; if (p.pts !== (before[p.id] ?? 0) + g) ok(false, `${p.name}’s score after ${id}`, `${before[p.id]} + ${g} is not ${p.pts}`); pts[p.id] = (pts[p.id] ?? 0) + g; } if (r.night.length !== nights + 1 && Object.keys(last.gain).length) ok(false, 'one game more in the evening', `${nights} → ${r.night.length}`); if (!Object.keys(last.gain).length && id !== 'votes') notes.push(id + ' gave nobody anything');
    people.forEach(p => { p.wants = 0; }); await wait(1500);
  }
  clearInterval(life); const r = boss().s.room; r.finish(); await level('the end'); ok(people.every(p => p.S.phase === 'final' && p.S.players.every(x => x.pts === (pts[x.id] ?? 0))), 'every score adds up, on every phone', r.players.map(p => p.pts).join(' '));
  ok(new Set(r.players.map(p => p.id)).size === r.players.length && r.players.length === joins + 1, 'nobody is there twice, and nobody is lost', r.players.length + ' people'); ok(r.night.length === PLAN.length - (PLAN.includes('votes') ? 1 : 0), 'every game is in the evening’s list', r.night.length); ok(Object.keys(r.titles).length === r.players.length, 'everyone has a title'); if (notes.length) console.log('note ', notes.join(', '));
  ok(JSON.stringify(boss().s.room.pub()).length < 40000, 'the whole evening is still a small message', JSON.stringify(boss().s.room.pub()).length + ' letters'); console.log(`note  ${(performance.now() / 60000).toFixed(0)} minutes of evening in ${spent().toFixed(0)} s, ${K} times as fast`); T.close();
});
