// The five question games: changing your mind, the double, the master's "next", and nothing that gives an answer away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../src/rules/room.js';
import { QUIZ, PACKS } from '../../src/rules/content/quiz.js';
import { PROVERBS } from '../../src/rules/content/proverbs.js';
import { FORECAST } from '../../src/rules/content/forecast.js';
const setup = (n, seed = 7) => { const c = { t: 1e6 }; let x = seed; const room = new Room({ hostId: 'p0', now: () => c.t, rnd: () => (x = x * 48271 % 2147483647) / 2147483647 }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); return { c, room }; };
const VOTE = { name: 'P1', list: [{ q: 'Tea or coffee?', k: 'vote', o: ['Tea', 'Coffee'] }, { q: 'Who sings best?', k: 'vote', who: 1 }] }, FAMILY = { name: 'P1', list: [{ q: 'How many?', k: 'num', a: 12 }, { q: 'Which?', o: ['Yes', 'No', 'Maybe'] }] };

for (const id of ['quiz', 'proverb']) test(`${id}: an answer changes until time is up, and the double with it`, () => {
  const { c, room } = setup(3); room.start(id, { rounds: 3 }); room.advance(); const G = room.G, right = G.c, other = (right + 1) % G.o.length, say = (p, a) => room.act(p, room.tok, a);
  assert.ok(say('p1', { c: right, ms: 1000 })); assert.ok(say('p1', { c: other, ms: 2000 })); assert.equal(G.pick.p1.c, other); assert.ok(say('p1', { c: right, ms: 2500, x2: 1 })); assert.deepEqual(room.mine('p1'), { c: right, x2: 1 });
  assert.ok(say('p2', { c: right, x2: 1, ms: 900 })); assert.ok(say('p2', { c: right, ms: 1500 }), 'the double can be taken back'); assert.equal(G.dbl.p2, undefined); assert.ok(say('p0', { c: other, ms: 800 }));
  // Everyone's in: two and a half seconds to change a slip, and a change in them counts
  const left = room.timer(); assert.ok(left > 2000 && left <= 2500, String(left)); c.t += 2000; assert.ok(say('p0', { c: right, ms: 5000 })); c.t += 600; room.tick(); assert.equal(room.step, 'reveal');
  assert.deepEqual(G.pts, { p0: 10, p1: 20, p2: 10 }); assert.deepEqual([...G.right].sort(), ['p0', 'p1', 'p2']);
  assert.equal(say('p1', { next: 1 }), false, 'only the master moves on'); assert.ok(say('p0', { next: 1 })); assert.equal(room.step, 'ask'); assert.equal(G.round, 2); assert.equal(say('p0', { next: 1 }), false, 'never while people are answering');
  assert.ok(say('p1', { c: G.c, x2: 1, ms: 5 })); assert.ok(say('p2', { c: G.c, x2: 1, ms: 5 })); room.advance(); assert.equal(G.pts.p1, 30, 'the double was used'); assert.equal(G.pts.p2, 30);
});
test('forecast: both picks can change until time is up', () => {
  const { room } = setup(3); room.start('forecast', { rounds: 2 }); room.advance(); const say = (p, a) => room.act(p, room.tok, a);
  assert.equal(say('p1', { me: 0 }), false, 'both are needed'); assert.ok(say('p1', { me: 0, them: 1, ms: 10 })); assert.ok(say('p1', { me: 2, them: 2, ms: 20 })); assert.equal(say('p1', { me: 3, them: 3, ms: 15 }), false, 'an older one');
  say('p0', { me: 2, them: 0, ms: 9 }); say('p2', { me: 1, them: 2, ms: 9 }); assert.deepEqual(room.mine('p1'), { me: 2, them: 2 }); room.advance(); assert.deepEqual(room.G.n, [0, 1, 2, 0]); assert.deepEqual(room.G.right, ['p1', 'p2']);
});
test('nothing anybody is sent gives the answer away, and nobody’s vote is sent anywhere', () => {
  for (const [id, quiz] of [['quiz'], ['proverb'], ['forecast'], ['family', FAMILY], ['votes', VOTE]]) {
    const { room } = setup(5); if (quiz) assert.ok(room.setQuiz(quiz, 'p1', id === 'votes')); room.start(id, { rounds: 2 }); room.advance();
    for (let n = 0; n < 12 && room.phase === 'game'; n++) {
      if (room.step === 'ask' || room.step === 'read') {
        for (const p of room.players) { const a = room.logic.bot(room.G, p.id, room.env); if (a && !room.G.sit.includes(p.id)) room.act(p.id, room.tok, a); }
        const g = room.pub().g; for (const k of ['c', 'right', 'pick', 'n', 'top', 'near', 'won', 'a', 'list', 'note']) assert.ok(!(k in g), `${id} sends ${k} at ${g.step}`); if (g.step === 'read') assert.ok(!('o' in g));
      }
      const all = JSON.stringify(room.pub()); assert.ok(!all.includes('"pick"'), id); if (id === 'votes') for (const p of room.players) assert.equal(room.mine(p.id), null, 'not even their own'); room.advance();
    }
  }
});
test('the master who wrote the quiz, and isn’t playing, can move on', () => {
  const { room } = setup(4); room.setQuiz(FAMILY, 'p0'); room.start('family', {}); room.advance(); assert.ok(room.G.sit.includes('p0')); assert.equal(room.step, 'read'); assert.ok(room.act('p0', room.tok, { next: 1 })); assert.equal(room.step, 'ask'); room.advance(); assert.equal(room.step, 'reveal'); assert.ok(room.act('p0', room.tok, { next: 1 })); assert.equal(room.G.round, 2);
});
test('the questions: enough of them, whole in both languages, and none twice', () => {
  assert.ok(QUIZ.length >= 160 && PROVERBS.length >= 40 && FORECAST.length >= 50); const two = x => Array.isArray(x) && x.length === 2 && x.every(s => typeof s === 'string' && s.trim() === s && s), ar = s => /[\u0600-\u06ff]/.test(s);
  for (const [p, q, o] of QUIZ) { assert.ok(PACKS[p] && two(q) && ar(q[1]) && o.length === 4 && o.every(two), q[0]); for (const L of [0, 1]) assert.equal(new Set(o.map(x => x[L])).size, 4, q[0]); }
  for (const p in PACKS) assert.ok(QUIZ.filter(q => q[0] === p).length >= 20, p);
  for (const [q, o, m] of PROVERBS) { assert.ok(two(q) && two(m) && q.every(x => x.endsWith('…')) && o.length === 4 && o.every(x => two(x) && x.every(s => s.startsWith('…'))), q[0]); assert.equal(new Set(o.map(x => x[1])).size, 4); }
  for (const [q, o] of FORECAST) assert.ok(two(q) && o.length === 4 && o.every(x => x.length === 3 && ar(x[2])), q[0]);
  for (const l of [QUIZ.map(q => q[1]), PROVERBS.map(q => q[0]), FORECAST.map(q => q[0])]) for (const L of [0, 1]) assert.equal(new Set(l.map(q => q[L])).size, l.length);
});
test('no repeats, even on other nights, until nearly all have been asked', () => {
  const { room } = setup(2), seen = []; for (let n = 0; n < 15; n++) { room.start('quiz', { rounds: 10 }); room.advance(); for (const q of room.G.list) seen.push(q[1][0]); room.cancel?.(); room.finishGame(); room.lobby(); const back = Room.load(room.dump(), { now: () => 1e6 }); room.used = back.used; }
  assert.equal(new Set(seen).size, seen.length, 'the first 150 are all different');
});
