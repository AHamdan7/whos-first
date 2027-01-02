// Charades and Forehead: whose turn, who is sent the word, what counts once, people leaving, and running out of words.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const { Room } = await import('../../src/rules/room.js'), { CHARADES, KINDS } = await import('../../src/rules/content/charades.js'), { FOREHEAD, KINDS: FK } = await import('../../src/rules/content/forehead.js'), { seatOf } = await import('../../src/rules/seats.js'), { nextWord } = await import('../../src/rules/turns.js');
const room = (n, seed = 1) => { let t = 1e6, x = seed; const r = new Room({ hostId: 'p0', now: () => t, rnd: () => (x = (x * 16807) % 2147483647) / 2147483647 }); r.pass = (ms, here = () => true) => { for (let i = 0; i < ms; i += 500) { t += 500; for (const p of r.players) if (here(p.id)) r.hear(p.id); r.tick(); } }; for (let i = 0; i < n; i++) r.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); return r; };
const begin = (r, id, cfg) => { r.start(id, cfg); if (r.step === 'intro') r.advance(); return r.G; };
const act = (r, id, a) => r.act(id, r.tok, a), told = (r, all = r.players) => all.filter(p => r.mine(p.id)?.w).map(p => p.id);

test('the lists: enough words, all in a language, no repeats', () => {
  for (const [W, K, least] of [[CHARADES, KINDS, 400], [FOREHEAD, FK, 300]]) {
    assert.ok(W.length >= least, String(W.length)); for (const i of [0, 1]) { const all = W.map(w => w[i].toLowerCase()).filter(Boolean); assert.equal(new Set(all).size, all.length, all.find((x, n) => all.indexOf(x) !== n)); }
    for (const w of W) { assert.ok(w[0] || w[1]); assert.ok(K.includes(w[2])); assert.ok([0, 1, 2].includes(w[3])); assert.ok(!/[\u0600-\u06FF]/.test(w[0]) && !/[a-z]/i.test(w[1]), w.join()); assert.equal(w[0], w[0].trim()); assert.equal(w[1], w[1].trim()); }
    for (const k of K) for (const l of [0, 1, 2]) assert.ok(W.some(w => w[2] === k && w[3] === l), k + l);
  }
});
test('charades: only the actor is sent the word, everyone acts once, and the points are right', () => {
  const r = room(5), G = begin(r, 'charades', {}), acted = []; assert.equal(G.of, 5);
  for (let n = 1; n <= 5; n++) {
    assert.equal(r.step, 'ready'); const up = G.up, o = r.players.find(p => p.id !== up).id; acted.push(up); assert.deepEqual(told(r), []); assert.ok(!act(r, o, { go: 1 })); act(r, up, { go: 1, l: 'ar' }); assert.equal(r.step, 'act'); assert.deepEqual(told(r), [up]); assert.ok(!JSON.stringify(r.pub()).includes(r.mine(up).w[1]));
    const w = r.mine(up); assert.equal(w.n, 1); assert.ok(!act(r, o, { by: o, n: 1 })); act(r, up, { got: 1, n: 1 }); assert.equal(r.mine(up).wait, 1); act(r, up, { by: o, n: 1 }); act(r, up, { by: o, n: 1 }); assert.equal(G.done.length, 1, 'the same tap twice counts once'); assert.equal(r.mine(up).n, 2); assert.ok(!act(r, up, { by: up, n: 2 }));
    act(r, up, { pass: 1, n: 2 }); act(r, up, { pass: 1, n: 3 }); assert.ok(!act(r, up, { pass: 1, n: 4 }), 'two passes'); assert.ok(!('list' in r.pub().g)); act(r, up, { got: 1, n: 4 }); r.pass(61000); assert.equal(r.step, 'late', 'time was up while choosing who said it'); act(r, up, { by: o, n: 4 }); assert.equal(r.step, 'sum'); assert.equal(G.plus[up], 4); assert.equal(G.plus[o], 6); assert.equal(r.pub().g.list.length, 4); r.advance();
  }
  assert.equal(new Set(acted).size, 5); assert.notEqual(r.phase, 'game'); assert.equal(new Set(G.had).size, G.had.length, 'no word comes twice in a game');
});
test('charades in sides: only their own guess, every one is a point each, and the sides take turns', () => {
  const r = room(7, 5), G = begin(r, 'charades', { teams: 1 }); assert.ok(G.seats.length >= 2); assert.equal(G.of, G.seats.length * Math.max(...G.seats.map(s => s.who.length))); let was = -1;
  for (let n = 0; n < G.of; n++) { const s = seatOf(G.seats, G.up), mate = G.seats[s].who.find(id => id !== G.up), foe = r.players.find(p => seatOf(G.seats, p.id) !== s).id; assert.notEqual(s, was); was = s; act(r, G.up, { go: 1 }); const before = G.pts[mate] ?? 0; assert.ok(!act(r, G.up, { by: foe, n: 1 })); act(r, G.up, { by: mate, n: 1 }); act(r, G.up, { by: mate, n: 2 }); r.pass(61000); assert.equal(r.step, 'sum'); for (const id of G.seats[s].who) assert.equal(G.plus[id], 2); assert.equal(G.pts[mate], before + 2); assert.ok(!G.plus[foe]); r.advance(); }
  assert.notEqual(r.phase, 'game');
});
test('charades: a mistake can be taken back, a turn can be refused, and nobody guessing is fine', () => {
  const r = room(4), G = begin(r, 'charades', { secs: 45 }), shy = G.up; act(r, shy, { no: 1 }); assert.notEqual(G.up, shy); assert.equal(r.step, 'ready'); const up = G.up, o = r.players.find(p => p.id !== up).id; act(r, up, { go: 1 }); const first = G.w;
  act(r, up, { by: o, n: 1 }); act(r, up, { undo: 1, n: 2 }); assert.equal(G.w, first); assert.equal(G.done.length, 0); assert.equal(G.n, 3); act(r, up, { pass: 1, n: 3 }); act(r, up, { undo: 1, n: 4 }); assert.equal(G.pass, 2); act(r, up, { got: 1, n: 5 }); act(r, up, { oops: 1, n: 5 }); assert.equal(G.wait, 0); r.pass(46000); assert.equal(r.step, 'sum'); assert.deepEqual(G.plus, {}); assert.ok(r.pub().g.miss);
});
test('the actor’s phone goes: what they did counts, or they get their turn later', () => {
  const r = room(5), G = begin(r, 'charades', {}), a = G.up === 'p0' ? (act(r, 'p0', { no: 1 }), G.up) : G.up; act(r, a, { go: 1 }); r.pass(25000, id => id !== a); assert.notEqual(G.up, a); assert.ok(!G.did[a]); assert.equal(G.round, 1);
  r.pass(1000); const seen = []; while (r.phase === 'game') { if (r.step === 'ready') { seen.push(G.up); act(r, G.up, { go: 1 }); } if (r.step === 'act') act(r, G.up, { by: r.players.find(p => p.on && p.id !== G.up).id, n: 1 }); r.advance(); } assert.ok(seen.includes(a), 'their turn comes back once the phone does'); assert.equal(new Set(seen).size, 5);
  const q = room(5, 9), H = begin(q, 'charades', {}), b = H.up === 'p0' ? (act(q, 'p0', { no: 1 }), H.up) : H.up; act(q, b, { go: 1 }); act(q, b, { by: q.players.find(p => p.id !== b).id, n: 1 }); q.pass(22000, id => id !== b); assert.equal(q.step, 'sum'); assert.equal(H.plus[b], 2);
});
test('fifteen people: half of them act, and houses take turns', () => {
  const r = room(15), G = begin(r, 'charades', { half: 1 }); assert.equal(G.of, 8); const q = room(9, 3); q.places = [{ id: 'a', c: 'a', name: 'A' }, { id: 'b', c: 'b', name: 'B' }]; q.teamsOn = true; q.players.forEach((p, i) => { p.team = i < 5 ? 'a' : 'b'; }); const H = begin(q, 'charades', {}), line = []; while (q.phase === 'game') { if (q.step === 'ready') line.push(q.players.find(p => p.id === H.up).team); q.advance(); } assert.equal(line.join(''), 'ababababa');
});
test('words run out without a hitch, and come back', () => {
  const G = { had: [] }, env = { used: {}, rnd: Math.random }, L = [['a', 'ا', 'x', 0], ['b', 'ب', 'x', 1], ['', 'ج', 'x', 2], ['d', '', 'x', 0]]; const ar = [0, 1, 2, 3].map(() => nextWord('k', L, G, env, { lang: 'ar' })); assert.deepEqual([...ar].slice(0, 3).sort(), [0, 1, 2]); assert.ok(ar[3] !== null && ar[3] !== ar[2], 'then the ones from longest ago'); assert.equal(nextWord('k', L, { had: [] }, env, { kinds: ['none'] }), null); const H = { had: [] }; assert.ok([0, 1].includes(nextWord('k', L, H, env, {})), 'without a language, only words in both'); assert.ok(nextWord('k', L, { had: [] }, env, { lang: 'en' }) !== 2);
  const r = room(3), C = begin(r, 'charades', { easy: 1, kinds: ['person'], secs: 120 }); act(r, C.up, { go: 1, l: 'en' }); const o = r.players.find(p => p.id !== C.up).id; const all = CHARADES.filter(w => w[2] === 'person').length; for (let n = 1; n < all + 6; n++) act(r, C.up, { by: o, n }); assert.equal(r.step, 'act'); assert.equal(C.done.length, all + 5); assert.equal(new Set(C.done.slice(0, all).map(x => x.w)).size, all, 'every word once before any comes again'); r.advance(); assert.equal(r.step, 'sum'); r.advance(); act(r, C.up, { go: 1, l: 'en' }); assert.equal(r.step, 'act'); r.pass(121000); assert.equal(r.step, 'sum');
});
test('forehead on the call: everyone but the guesser is sent the word, and only the helper decides', () => {
  const r = room(5), G = begin(r, 'forehead', {}), up = G.up; act(r, up, { mode: 'call' }); assert.equal(r.pub().g.mode, 'call'); const h = G.help; assert.notEqual(h, up); act(r, h, { not: 1 }); assert.notEqual(G.help, h); assert.notEqual(G.help, up); act(r, up, { go: 1 }); assert.equal(told(r).length, 4); assert.ok(!told(r).includes(up)); const w = r.mine(G.help).w; assert.ok(!JSON.stringify(r.pub()).includes(w[0]));
  assert.ok(!act(r, up, { right: 1, n: 1 })); act(r, G.help, { right: 1, n: 1 }); act(r, G.help, { right: 1, n: 1 }); assert.equal(G.done.length, 1); act(r, G.help, { pass: 1, n: 2 }); act(r, G.help, { right: 1, n: 3 }); r.pass(61000); assert.equal(r.step, 'sum'); assert.deepEqual(G.plus, { [up]: 2 }); assert.equal(r.pub().g.list.length, 3);
});
test('forehead on the forehead: the guesser’s phone shows it and decides; someone watching may see it too', () => {
  const r = room(5), all = r.players.map(p => p.id); r.ask('forehead', {}); for (const id of all) r.say(id, id !== 'p4'); r.begin(); if (r.step === 'intro') r.advance(); const G = r.G, up = G.up; act(r, up, { mode: 'head', go: 1 }); assert.equal(told(r).length, 5); assert.ok(!act(r, all.find(id => id !== up && id !== 'p4'), { right: 1, n: 1 })); act(r, up, { right: 1, n: 1 }); act(r, up, { pass: 1, n: 2 }); assert.equal(G.done.length, 2); assert.equal(r.pub().g.right, 1);
});
test('forehead: the helper’s phone goes, and somebody else helps; in sides the helper is from another one', () => {
  const r = room(6, 4), G = begin(r, 'forehead', { teams: 1 }); assert.notEqual(seatOf(G.seats, G.help), seatOf(G.seats, G.up)); while (G.help === 'p0') act(r, 'p0', { not: 1 }); const h = G.help; act(r, G.up, { mode: 'call', go: 1 }); r.pass(20000, id => id !== h); assert.equal(r.step, 'go'); assert.notEqual(G.help, h); assert.ok(r.mine(G.help)?.w); act(r, G.help, { right: 1, n: 1 }); assert.equal(G.done.length, 1);
});
test('one kind of word and many people: words come round again rather than run out, and never twice close together', () => {
  const G = { had: [] }, env = { used: {}, rnd: Math.random }, L = Array.from({ length: 12 }, (_, i) => ['w' + i, 'ك' + i, i < 8 ? 'job' : 'film', i % 3]), got = Array.from({ length: 60 }, () => nextWord('k', L, G, env, { kinds: ['job'] })); assert.ok(got.every(i => i !== null && i < 8)); assert.equal(new Set(got.slice(0, 8)).size, 8); got.forEach((x, i) => assert.ok(!got.slice(Math.max(0, i - 3), i).includes(x), i + ''));
});
test('charades: one person who heard something only gets a "no talking", most of them together take the word out, and nobody can do it alone', () => {
  const r = room(6), G = begin(r, 'charades', {}), up = G.up, o = r.players.map(p => p.id).filter(id => id !== up), cheat = (id, n = G.n) => act(r, id, { cheat: 1, n }); assert.ok(!cheat(o[0]), 'not before it begins'); act(r, up, { go: 1 }); act(r, up, { by: o[0], n: 1 }); const w = G.w;
  assert.ok(!cheat(up)); assert.ok(!cheat(o[0], 1), 'too late for the last one'); assert.ok(cheat(o[0])); assert.ok(!cheat(o[0]), 'once each'); assert.equal(G.w, w); assert.deepEqual([r.pub().g.call, r.pub().g.need], [1, 3]); assert.ok(!JSON.stringify(r.pub().g.call).includes('p'), 'never who');
  act(r, up, { got: 1, n: 2 }); assert.ok(cheat(o[1])); assert.ok(cheat(o[2])); assert.notEqual(G.w, w); assert.equal(G.wait, 0); assert.equal(G.n, 3); assert.equal(r.pub().g.out, 1); assert.ok(!r.pub().g.call, 'a new word, a new count'); assert.equal(G.pass, 2, 'it isn’t one of their passes');
  assert.ok(!act(r, up, { by: o[0], n: 2 }), 'no point for it'); assert.ok(!r.mine(up).back); assert.ok(!act(r, up, { undo: 1, n: 3 }), 'and it can’t be taken back'); act(r, up, { by: o[3], n: 3 }); assert.ok(!r.pub().g.out); assert.ok(act(r, up, { undo: 1, n: 4 })); act(r, up, { by: o[3], n: 5 });
  r.advance(); const g = r.pub().g; assert.equal(g.step, 'sum'); assert.deepEqual(g.list.map(x => x.t ?? 0), [0, 1, 0]); assert.equal(g.plus[up], 4);
});
test('charades: talking, in sides and when time is up', () => {
  const r = room(8, 5), G = begin(r, 'charades', { teams: 1 }); act(r, G.up, { go: 1 }); const all = r.players.map(p => p.id).filter(id => id !== G.up), own = all.filter(id => seatOf(G.seats, id) === seatOf(G.seats, G.up)), far = all.filter(id => !own.includes(id)), w = G.w;
  for (const id of far) act(r, id, { cheat: 1, n: 1 }); assert.equal(G.w, w, 'the other side can’t do it by itself'); act(r, own[0], { cheat: 1, n: 1 }); assert.notEqual(G.w, w, 'somebody of their own heard it too');
  const q = room(3), H = begin(q, 'charades', {}), x = q.players.map(p => p.id).filter(id => id !== H.up); act(q, H.up, { go: 1 }); act(q, H.up, { got: 1, n: 1 }); q.advance(); assert.equal(q.step, 'late'); for (const id of x) act(q, id, { cheat: 1, n: 1 }); assert.equal(q.step, 'sum'); assert.equal(H.w, null); assert.ok(!Object.keys(H.plus).length);
});

test('the shelf says how long a game takes for the people here and the settings chosen', async () => {
  const { GAMES } = await import('../../src/rules/games.js'), c = GAMES.charades.long;
  assert.deepEqual([c(5), c(12), c(12, { half: 1 }), c(8, { half: 1 }), c(12, { secs: 90 }), c(1)], [7, 16, 8, 11, 22, 3]); assert.equal(GAMES.forehead.long(12), 16);
  assert.deepEqual([GAMES.bounce.long(5, { mode: 'race', race: 16 }), GAMES.bounce.long(5, { mode: 'endless', race: 16 }), GAMES.golf.long(5, { holes: 6 }), GAMES.golf.long(5, { holes: 3 }), GAMES.bowling.long(5, { frames: 10 }), GAMES.bowling.long(5)], [4, 3, 6, 3, 6, 3]);
});

test('charades: a side can’t throw out its own hard words, three sides don’t need nearly everyone, and nothing shows who said it', () => {
  const sides = (n, seed) => { const r = room(n, seed), G = begin(r, 'charades', { teams: 1 }); act(r, G.up, { go: 1 }); const all = r.players.map(p => p.id).filter(id => id !== G.up), own = all.filter(id => seatOf(G.seats, id) === seatOf(G.seats, G.up)); return { r, G, own, far: all.filter(id => !own.includes(id)), all }; };
  for (const n of [4, 8, 12, 15]) for (let seed = 1; seed < 6; seed++) {
    const { r, G, own, far, all } = sides(n, seed), w = G.w, half = Math.max(2, (all.length >> 1) + 1); for (const id of own) act(r, id, { cheat: 1, n: 1 }); assert.equal(G.w, w, `${n}: not by themselves`); assert.ok(r.pub().g.need > r.pub().g.call);
    for (const id of far) if (G.w === w) act(r, id, { cheat: 1, n: 1 }); assert.notEqual(G.w, w); const b = sides(n, seed), x = b.G.w; let k = 0; for (const id of [b.own[0], ...b.far]) if (b.G.w === x) { act(b.r, id, { cheat: 1, n: 1 }); k++; } assert.equal(k, half, `${n}: more than half is enough`);
    assert.ok(!Object.keys(b.G.in).some(id => id !== b.G.up), 'it isn’t playing, so it can’t be seen there');
  }
});
test('charades: a turn that was begun by an older copy of the app goes on', () => {
  const r = room(5), G = begin(r, 'charades', {}); act(r, G.up, { go: 1 }); delete G.call; delete G.out; assert.ok(r.pub().g.n); const o = r.players.map(p => p.id).filter(id => id !== G.up); assert.ok(act(r, o[0], { cheat: 1, n: G.n })); assert.equal(r.pub().g.call, 1);
});
