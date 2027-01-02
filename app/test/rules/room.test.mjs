// Plays whole evenings with pretend people and a pretend clock:  npm run check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room, newer, MAX } from '../../src/rules/room.js';
import { AVATARS, FOOD_NAMES, GROUPS, foodSvg } from '../../src/rules/art.js';
import { GAMES, oddGrid, cleanQuiz } from '../../src/rules/games.js';
import { QUIZ, FORECAST, COUNT, DRAW, CATS, LETTERS, SPARE_TITLES, TITLES } from '../../src/rules/content.js';
import { teamList, cleanPlaces } from '../../src/rules/teams.js';
import { records, ranking, people, merge, grouped } from '../../src/rules/results.js';
import { pack, unpack } from '../../src/rules/quizfile.js';
import { seatUp, seatOf } from '../../src/rules/seats.js';
import { deckOf, worth, fitsCard } from '../../src/rules/cards.js';
import { linesOf, guessed } from '../../src/rules/games2.js';
import { WORDS, PROVERBS, BOT_CLUES } from '../../src/rules/content2.js';
import { rng, norm, startsWith, digits, number } from '../../src/rules/util.js';
import { levelOf } from '../../src/rules/content/levels.js';

const SAMPLE = { name: 'Lina', secs: 20, t: 5, list: Array.from({ length: 20 }, (_, i) => ({ q: 'سؤال Q' + i, o: ['right' + i, 'b', i % 2 ? '' : 'c', ''] })) };
function setup(n, seed = 1) {
  const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t, rnd: rng(seed) });
  for (let i = 0; i < n; i++) assert.equal(room.join({ id: 'p' + i, name: 'P' + i }), 'ok');
  return { c, room };
}
const run = (c, room, ms, each) => { for (const end = c.t + ms; c.t < end && room.phase === 'game';) { c.t += 250; room.players.forEach(p => room.hear(p.id)); each?.(); room.tick(); } };
function bots(room, skip = []) {
  const calls = {};
  return () => {
    if (room.phase !== 'game') return;
    for (const p of room.players) {
      if (skip.includes(p.id) || room.got.includes(p.id) || room.rnd() > .15) continue;
      const tok = room.tok, k = tok + p.id; calls[k] = (calls[k] ?? 0) + 1;
      const a = room.G.step === 'intro' ? { ok: 1 } : room.logic.bot(room.G, p.id, room.env, calls[k]);
      if (a) room.act(p.id, tok, a);
      if (room.phase !== 'game') return;
    }
    if (room.G.id === 'family' && room.G.step === 'reveal') return room.skip();
    if (room.G.id === 'buzz' && room.G.step === 'answer') room.act(room.hostId, room.tok, room.rnd() < .6 ? { right: 1 } : { wrong: 1 });
  };
}

for (const n of [1, 2, 5, 10, 15]) test(`a whole evening with ${n}`, () => {
  const { c, room } = setup(n, n), step = bots(room);
  for (const id of Object.keys(GAMES)) {
    if (id === 'family') room.setQuiz(SAMPLE, 'p1');
    if (id === 'baby') { room.players.forEach((p, i) => room.setBaby(p.id, { p: String(i).padStart(16, 'a'), pk: 'A'.repeat(22) + '==' })); if (n < 2) { room.start(id); assert.notEqual(room.G?.id, 'baby'); continue; } }
    room.start(id, { only: ['B', 'M', 'S'] });
    const t0 = c.t; run(c, room, 45 * 60000, step);
    if (id === 'buzz' && room.phase === 'game') room.finishGame();
    assert.equal(room.phase, 'board', `${id} should finish, stuck on ${room.G?.step}`);
    assert.ok(Object.values(room.last.gain).every(g => g >= 0 && g <= GAMES[id].cap));
    if (process.env.TIMES) console.log(n, id, Math.round((c.t - t0) / 1000) + 's');
  }
  room.finish();
  assert.equal(Object.keys(room.titles).length, n);
  assert.equal(new Set(Object.values(room.titles).map(t => t[0])).size, n, 'titles are not shared');
});

test('games finish even if nobody touches their phone', () => {
  const { c, room } = setup(5);
  for (const id of Object.keys(GAMES)) if (id !== 'buzz' && id !== 'family') { room.start(id); run(c, room, 60 * 60000); assert.equal(room.phase, 'board', id); assert.deepEqual(room.last.gain, {}); }
});

test('the public copy never gives away an answer that is still in play', () => {
  const { c, room } = setup(5);
  room.start('quiz'); room.advance();
  assert.equal(room.pub().g.c, undefined);
  room.act('p1', room.tok, { c: 2 });
  assert.ok(!JSON.stringify(room.pub().g).includes('pick'));
  assert.deepEqual(room.pub().g.got, ['p1']);
  room.start('forecast'); room.advance(); room.act('p1', room.tok, { me: 1, them: 2 });
  for (const k of ['pick', 'n', 'top', 'right']) assert.equal(room.pub().g[k], undefined);
  room.start('blink'); room.advance(); room.advance();
  assert.equal(room.pub().g.scene, undefined); assert.equal(room.pub().g.c, undefined);
  room.start('letters'); room.advance(); room.advance(); room.act('p1', room.tok, { d: { food: 'secret' } });
  assert.ok(!JSON.stringify(room.pub()).includes('secret'));
  room.start('draw'); room.advance(); room.act('p1', room.tok, { s: [[1, 2, 3, 4]], fin: 1 }); room.act('p2', room.tok, { s: [[5, 6, 7, 8]], fin: 1 }); room.advance(); room.advance();
  assert.equal(room.G.step, 'vote'); assert.ok(room.pub().g.pics.every(p => !p.id));
});

test('letter game scores 10, 5 and 0, across alphabets', () => {
  const { room } = setup(5); room.start('letters', { script: 'both', only: ['B'] }); room.advance(); room.advance();
  const say = (id, d) => assert.ok(room.act(id, room.tok, { d }));
  say('p0', { food: 'Bread', country: 'Brazil', animal: 'Cat' }); say('p1', { food: 'bread ', country: 'البحرين' }); say('p2', { food: 'بطيخ', animal: 'بطة' }); say('p3', { food: 'البطيخ' });
  room.advance(); room.advance();
  const G = room.G, L = GAMES.letters, p = (c, id) => L.points(G, c, id, room.env);
  assert.deepEqual([p('food', 'p0'), p('food', 'p1'), p('food', 'p2'), p('food', 'p3')], [5, 5, 5, 5]);
  assert.deepEqual([p('country', 'p0'), p('country', 'p1'), p('animal', 'p0'), p('animal', 'p2'), p('city', 'p0')], [10, 10, 0, 10, 0]);
  assert.equal(G.cats[G.ci], 'animal');
  room.act('p1', room.tok, { doubt: 'p2' }); assert.equal(p('animal', 'p2'), 10, 'one doubt is not enough');
  assert.equal(room.act('p2', room.tok, { doubt: 'p2' }), false, 'no doubting yourself');
  room.act('p3', room.tok, { doubt: 'p2' }); assert.equal(p('animal', 'p2'), 0);
  assert.equal(room.act('p1', room.tok, { fix: 'p2', p: 10 }), false, 'only the master can set points');
  room.act('p0', room.tok, { fix: 'p2', p: 10 }); assert.equal(p('animal', 'p2'), 10);
});

test('Stop needs every box filled and leaves the others 10 seconds', () => {
  const { c, room } = setup(3); room.start('letters', { only: ['M'], cats: ['animal', 'food', 'city'] }); room.advance(); room.advance();
  room.act('p1', room.tok, { d: { animal: 'Monkey' }, stop: 1 }); assert.equal(room.G.stop, null);
  room.act('p1', room.tok, { d: { animal: 'Monkey', food: 'Mango', city: 'Madrid' }, stop: 1 });
  assert.equal(room.G.stop, 'p1'); assert.equal(room.timer(), 10000);
});

test('forecast: ties all count, and only right predictions score', () => {
  const { room } = setup(4); room.start('forecast', { rounds: 2 }); room.advance();
  [[0, 0], [0, 1], [1, 1], [1, 3]].forEach(([me, them], i) => room.act('p' + i, room.tok, { me, them }));
  room.advance();
  assert.deepEqual(room.G.n, [2, 2, 0, 0]); assert.deepEqual(room.G.right, ['p0', 'p1', 'p2']);
});

test('count: closest guess wins and ties share', () => {
  const { room } = setup(5); room.start('count', { rounds: 1 }); room.advance();
  [[2, 7], [0, 9], [4, 12], [1, 15], [3, 11]].forEach(([n, g], i) => room.act('p' + i, room.tok, { n, g }));
  room.advance();
  assert.equal(room.G.total, 10); assert.deepEqual(room.G.best.map(b => b.id), ['p1', 'p4']); assert.deepEqual(room.G.near.map(b => b.id), ['p2']);
});

test('quiz: the double works once', () => {
  const { room } = setup(2); room.start('quiz'); room.advance();
  room.act('p1', room.tok, { c: room.G.c, x2: true }); room.advance(); assert.equal(room.G.pts.p1, 20); room.advance();
  room.act('p1', room.tok, { c: room.G.c, x2: true }); room.advance(); assert.equal(room.G.pts.p1, 30);
});

test('buzzer: the earlier tap wins even if it arrives second, and near ties are flagged', () => {
  const { c, room } = setup(4); room.start('buzz'); room.advance(); c.t += 5000;
  room.act('p1', room.tok, { t: c.t - 100, e: 5 }); const t = c.t; c.t += 300; room.act('p2', room.tok, { t: t - 400, e: 5 }); c.t += 500; room.tick();
  assert.equal(room.G.step, 'answer'); assert.equal(room.pub().g.q[0].id, 'p2'); assert.deepEqual(room.pub().g.tied, []);
  assert.equal(room.act('p1', room.tok, { right: 1 }), false, 'only the master judges');
  room.act('p0', room.tok, { wrong: 1 }); assert.equal(room.pub().g.q[0].id, 'p1');
  room.act('p0', room.tok, { right: 1 }); assert.equal(room.G.pts.p1, 10);
  room.advance(); c.t += 3000; room.act('p1', room.tok, { t: c.t - 50, e: 20 }); room.act('p2', room.tok, { t: c.t - 40, e: 20 }); c.t += 800; room.tick();
  assert.deepEqual(room.pub().g.tied, ['p1', 'p2']); room.act('p0', room.tok, { again: 1 });
  assert.equal(room.act('p3', room.tok, { t: c.t }), false, 'only the tied pair can buzz again'); assert.ok(room.act('p1', room.tok, { t: c.t }));
});

test('repeats, late answers and strangers change nothing', () => {
  const { room } = setup(3); room.start('quiz'); room.advance(); const tok = room.tok;
  assert.ok(room.act('p1', tok, { c: 1, ms: 900 })); assert.equal(room.act('p1', tok, { c: 1, ms: 900 }), false, 'the same again'); assert.equal(room.act('p1', tok, { c: 2, ms: 400 }), false, 'an older one that arrives late'); assert.equal(room.G.pick.p1.c, 1);
  assert.equal(room.act('zz', tok, { c: 1 }), false); room.advance(); assert.equal(room.act('p2', tok, { c: 1 }), false);
});

test('a phone that goes quiet is not waited for, and can come back', () => {
  const { c, room } = setup(3); room.start('quiz'); room.advance(); room.act('p0', room.tok, { c: 0 }); room.act('p1', room.tok, { c: 0 });
  for (let i = 0; i < 80 && room.G.step === 'ask'; i++) { c.t += 250; room.hear('p0'); room.hear('p1'); room.tick(); }
  assert.equal(room.G.step, 'reveal'); assert.equal(room.players[2].on, false); room.hear('p2'); assert.equal(room.players[2].on, true);
});

test('room limits: full, sent out, same name, same picture', () => {
  const { room } = setup(MAX); assert.equal(room.join({ id: 'x', name: 'X' }), 'full'); room.remove('p3');
  room.lock = true; assert.equal(room.join({ id: 'x', name: 'X' }), 'ok', 'a locked room only closes the door to people with just the code'); room.remove('x'); assert.equal(room.join({ id: 'x', name: 'X' }), 'out', 'someone sent out stays out'); room.letBack('x'); assert.equal(room.join({ id: 'p1', name: 'P1' }), 'ok', 'returning players get in');
  room.lock = false; room.join({ id: 'x', name: 'P1', av: room.players[0].av });
  assert.equal(room.players.at(-1).name, 'P1 2'); assert.equal(new Set(room.players.map(p => p.av)).size, MAX);
});

test('refresh and take-over keep the scores', () => {
  const { c, room } = setup(5, 9); room.start('quiz'); run(c, room, 1e7, bots(room)); const pts = room.players.map(p => p.pts); assert.ok(pts.some(Boolean));
  room.start('count'); room.advance(); room.act('p1', room.tok, { n: 3, g: 9 });
  const back = Room.load(room.dump(), { now: () => c.t }); assert.equal(back.G.pick.p1.n, 3); assert.ok(back.timer() > 0); assert.ok(newer(back.pub(), room.pub()));
  const other = Room.takeOver(room.pub(), 'p2', { now: () => c.t }); assert.equal(other.phase, 'board'); assert.deepEqual(other.players.map(p => p.pts), pts);
  assert.ok(newer(other.pub(), room.pub())); assert.ok(!newer(room.pub(), other.pub()));
});

test('pausing stops the clock', () => {
  const { c, room } = setup(2); room.start('quiz'); room.advance(); const left = room.timer(); room.pause(); c.t += 60000; room.tick(); assert.equal(room.timer(), left); room.pause(); assert.equal(room.timer(), left);
  room.more(30000); assert.equal(room.timer(), left + 30000);
});

test('words, digits and grids', () => {
  assert.equal(norm('الأَسَد'), norm('اسد')); assert.equal(norm('Bananas'), norm('banana')); assert.equal(digits('٤٢ ۷'), '42 7');
  assert.ok(startsWith('الأردن', { en: 'A', ar: ['ا'] })); assert.ok(startsWith('École', { en: 'E' })); assert.ok(!startsWith('Cat', { en: 'B', ar: ['ب'] }));
  for (let i = 0; i < 40; i++) { const g = oddGrid(5, i); assert.notEqual(g.base, g.diff); assert.ok(g.at < g.side ** 2); }
});

test('content is complete in both languages', () => {
  const both = t => { assert.equal(t.length, 2); assert.ok(t.every(s => s.trim())); }, ar = /[\u0600-\u06ff]/;
  for (const [, q, o] of QUIZ) { both(q); assert.match(q[1], ar); assert.equal(o.length, 4); o.forEach(both); assert.equal(new Set(o.map(x => x[0])).size, 4); }
  for (const [q, o] of FORECAST) { both(q); assert.match(q[1], ar); assert.equal(o.length, 4); o.forEach(x => assert.equal(x.length, 3)); }
  for (const [q, max] of COUNT) { both(q); assert.ok(max > 0); } DRAW.forEach(both); Object.values(CATS).forEach(both); Object.values(TITLES).forEach(both);
  assert.ok(SPARE_TITLES.length >= MAX); assert.ok(LETTERS.both.every(l => l.en && l.ar.length));
});
test("when the master's phone freezes, nobody loses time or their seat", () => {
  const { c, room } = setup(3); room.start('quiz', { rounds: 3 }); room.skip(); assert.equal(room.G.step, 'ask');
  const left = room.timer(), tv = room.tv; c.t += 45000; room.slept(45000); room.tick();
  assert.equal(room.G.step, 'ask'); assert.equal(room.timer(), left); assert.ok(room.tv > tv); assert.ok(room.players.every(p => p.on));
  assert.ok(room.act('p1', room.tok, { c: 0 }));
});

test('letter game: a lone letter scores nothing, and checking waits for the master', () => {
  const { c, room } = setup(3); room.start('letters', { only: ['M'] }); room.advance(); room.advance();
  room.act('p0', room.tok, { d: { animal: 'M' } }); room.act('p1', room.tok, { d: { animal: 'م' } }); room.act('p2', room.tok, { d: { animal: 'Monkey' } }); room.advance(); room.advance();
  assert.equal(room.G.step, 'check'); const p = id => GAMES.letters.points(room.G, 'animal', id, room.env); assert.deepEqual([p('p0'), p('p1'), p('p2')], [0, 0, 10]);
  c.t += 600000; for (const x of room.players) room.hear(x.id); room.tick(); room.act('p1', room.tok, { ok: 1 }); room.act('p2', room.tok, { ok: 1 }); room.tick(); assert.equal(room.G.step, 'check');
  room.act('p0', room.tok, { fix: 'p2', p: 0 }); room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.step, 'tally'); assert.equal(room.G.gain.p2, 0);
});
test('family quiz: speed, streaks, a writer who sits out, and no leaks', () => {
  const { c, room } = setup(4); room.start('family', { secs: 20 }); assert.equal(room.phase, 'lobby', 'needs a quiz first');
  assert.ok(room.setQuiz(SAMPLE, 'p3')); assert.ok(!JSON.stringify(room.pub()).includes('right0')); room.start('family', { secs: 20 }); room.advance();
  assert.equal(room.G.of, 20); assert.equal(room.pub().g.o, undefined); room.advance(); assert.equal(room.pub().g.c, undefined);
  assert.equal(room.act('p3', room.tok, { c: 0 }), false, 'the writer cannot answer'); c.t += 10000;
  room.act('p0', room.tok, { c: room.G.c, ms: 0 }); room.act('p1', room.tok, { c: room.G.c, ms: 99999 }); assert.equal(room.got.length, 2); room.act('p2', room.tok, { c: (room.G.c + 1) % 2 });
  assert.ok(room.timer() <= 2500, 'nobody waits for the writer'); room.advance(); assert.deepEqual(room.G.won, { p0: 1000, p1: 750 });
  room.advance(); room.advance(); room.act('p0', room.tok, { c: room.G.c, ms: 0 }); room.advance(); assert.equal(room.G.won.p0, 1100);
  room.finishGame(); const r = records(room.pub()); assert.deepEqual(r[0].p.map(p => p.n), ['P0', 'P1', 'P2']); assert.equal(r[0].p[0].s, 100);
});
test('rankings: averages are fair to people who miss games', () => {
  const g = (id, cap, ...p) => ({ id, night: id[0], t: +id.slice(1), game: cap === 50 ? 'odd' : 'quiz', cap, p: p.map(([n, s, w]) => ({ n, av: 0, s, w })) });
  const list = merge([g('a1', 100, ['Ann', 100, 1], ['Bob', 50]), g('a2', 100, ['Ann', 60], ['Bob', 100, 1]), g('a3', 50, ['ann', 50, 1]), g('b4', 100, ['Bob', 60], ['Cy', 100, 1])], [g('a1', 100, ['Ann', 100, 1], ['Bob', 50])]);
  assert.equal(list.length, 4); const avg = ranking(list); assert.deepEqual(avg.map(r => [r.k, r.avg]), [['ann', 84], ['bob', 70]]);
  assert.deepEqual(ranking(list, 'pts').map(r => r.k), ['ann', 'bob', 'cy']); assert.deepEqual(ranking(list, 'avg', { when: 'last' }).map(r => r.k), ['cy', 'bob']); assert.equal(people(list, { game: 'odd' }).length, 1);
});
test('a quiz survives being turned into a link', async () => { const z = cleanQuiz(SAMPLE), s = await pack(z); assert.match(s, /^[zj][\w-]+$/); assert.deepEqual(cleanQuiz(await unpack(s)), z); });

test('family quiz extras: true or false, closest number, double points, pictures and stories', async () => {
  const P = { p: '0123456789abcdef', pk: 'AAAAAAAAAAAAAAAAAAAAAA==' };
  const z = cleanQuiz({ name: 'Zed', secs: 20, t: 1, list: [{ q: 'tf', k: 'tf', a: 1, ...P, blur: 1, note: 'why' }, { q: 'num', k: 'num', a: '١٩٨٤', x2: 1 }, { q: 'bad', k: 'num', a: 'x' }, { q: 'mc', o: ['r', 'w'], p: 'nope', pk: 'nope', blur: 1 }] });
  assert.equal(z.list.length, 3); assert.equal(z.list[1].a, 1984); assert.equal(z.list[2].p, undefined); assert.deepEqual(cleanQuiz(z), z);
  const noPics = { ...z, list: z.list.map(({ p, pk, blur, ...q }) => q) }; assert.deepEqual(cleanQuiz(await unpack(await pack(z))), noPics);
  const { c, room } = setup(5); room.test = true; room.setQuiz(z, null); assert.ok(!JSON.stringify(room.pub()).includes(P.pk), 'no picture key before its question');
  room.start('family', { secs: 20 }); room.advance(); assert.equal(room.pub().g.pk, P.pk); assert.equal(room.pub().g.note, undefined); room.advance();
  room.act('p0', room.tok, { c: 1, ms: 0 }); room.act('p1', room.tok, { c: 0, ms: 0 }); room.advance(); assert.deepEqual(room.G.won, { p0: 1000 }); assert.equal(room.pub().g.note, 'why'); assert.equal(room.timer(), 0, 'no clock while the family talks');
  room.advance(); room.advance(); assert.equal(room.pub().g.a, undefined);
  assert.equal(room.act('p4', room.tok, { v: 'abc' }), false);
  for (const [id, v] of [['p0', '1984'], ['p1', 1980], ['p2', '١٩٨٨'], ['p3', 1900], ['p4', 5]]) assert.ok(room.act(id, room.tok, { v })); assert.ok(!JSON.stringify(room.pub().g).includes('1980'));
  room.advance(); assert.deepEqual(room.G.won, { p0: 2100, p1: 1200, p2: 1200 }); assert.equal(room.pub().g.near.length, 3);
  room.finishGame(); assert.equal(room.night.length, 1); assert.deepEqual(records(room.pub()), [], 'a test run is never kept');
});

test('family quiz: answers can change until time is up, and the master alone moves on', () => {
  const { c, room } = setup(3); room.setQuiz(SAMPLE, null); room.start('family', { secs: 20 }); room.advance(); room.advance(); const right = room.G.c, wrong = right ? 0 : 1, tok = room.tok;
  c.t += 2000; assert.ok(room.act('p0', tok, { c: right, ms: 2000 })); c.t += 1000; assert.ok(room.act('p1', tok, { c: wrong, ms: 3000 }));
  c.t += 7000; assert.ok(room.act('p1', tok, { c: right, ms: 10000 })); assert.equal(room.act('p1', tok, { c: wrong, ms: 3000 }), false, 'an old message arriving late is ignored');
  assert.equal(room.act('p0', tok, { c: right, ms: 9000 }), false, 'tapping the same answer again costs nothing'); assert.equal(room.timer(), 10000, 'two answers in: still waiting');
  room.act('p2', tok, { c: right, ms: 10000 }); assert.equal(room.timer(), 2500); c.t += 1000; assert.ok(room.act('p2', tok, { c: wrong, ms: 11000 })); assert.equal(room.timer(), 1500, 'changing does not restart the clock');
  c.t += 1600; for (const p of room.players) room.hear(p.id); room.tick(); assert.equal(room.G.step, 'reveal'); assert.deepEqual(room.G.won, { p0: 950, p1: 750 }); assert.equal(room.act('p2', tok, { c: right, ms: 99999 }), false, 'too late');
  c.t += 3600000; for (const p of room.players) room.hear(p.id); room.tick(); assert.equal(room.G.step, 'reveal'); room.skip(); assert.equal(room.G.round, 2);
});

test('teams: names, choosing, remembering, and averages that are fair to any size', () => {
  assert.deepEqual(teamList(cleanPlaces([{ c: ' London ', k: 3 }, { c: 'london', k: 1 }, { c: 'دبي', k: 1 }, { c: '', k: 2 }])).map(x => x.name), ['London 1', 'London 2', 'London 3', 'دبي']);
  assert.equal(teamList(cleanPlaces(Array(9).fill(0).map((_, i) => ({ c: 'P' + i, k: 5 })))).length, 15);
  const { c, room } = setup(6); assert.equal(room.pub().teams, null); assert.equal(room.act('p1', '', { team: 'aa|1' }), false, 'teams are off');
  room.setTeams(true, [{ c: 'Aa', k: 2 }, { c: 'Bb', k: 1 }]); const put = { p0: 'aa|1', p1: 'aa|1', p2: 'aa|2', p3: 'bb|1', p4: 'bb|1' };
  for (const id in put) assert.ok(room.act(id, '', { team: put[id] })); assert.equal(room.act('p5', '', { team: 'zz|1' }), false);
  room.night = [{ id: 'quiz', cap: 100, t: 1, gain: { p0: 100, p1: 50, p2: 80, p3: 60, p5: 90 }, win: ['p0'], in: ['p0', 'p1', 'p2', 'p3', 'p5'], tm: { p0: ['Aa', 1], p1: ['Aa', 1], p2: ['Aa', 2], p3: ['Bb', 0], p4: ['Bb', 0] } }];
  const r = records(room.pub()), T = ranking(grouped(r, 'team'), 'avg', { when: 'last' }), P = ranking(grouped(r, 'place'), 'avg', { when: 'last' });
  assert.deepEqual(T.map(x => [x.n, x.avg, x.wins]), [['Aa 2', 80, 1], ['Aa 1', 75, 0], ['Bb', 60, 0]], 'a player who missed the game does not pull Bb down');
  assert.deepEqual(P.map(x => [x.n, x.avg]), [['Aa', 76.7], ['Bb', 60]]); assert.equal(ranking(r, 'avg', { when: 'last' })[0].n, 'P0', 'individual ranking is untouched');
  room.night = []; room.setQuiz(SAMPLE, null); room.start('family'); room.advance(); room.advance(); room.act('p0', room.tok, { c: room.G.c, ms: 0 }); room.advance(); room.finishGame(); assert.deepEqual(room.night[0].tm.p3, ['Bb', 0]);
  room.remove('p1'); room.join({ id: 'new', name: 'P1' }); assert.equal(room.players.find(p => p.id === 'new').team, 'aa|1', 'same name on a new phone goes back to its team');
  room.setTeams(true, [{ c: 'Aa', k: 1 }, { c: 'Bb', k: 1 }]); assert.equal(room.players.find(p => p.id === 'p2').team, null);
  const next = Room.takeOver(room.pub(), 'p3', { now: () => c.t }); assert.equal(next.pub().teams.length, 2); assert.equal(next.players.find(p => p.id === 'p3').team, 'bb|1');
  room.setTeams(false); assert.equal(room.pub().players[0].team, undefined);
});
test('the pictures in Odd One Out draw in all four moods', () => {
  assert.equal(AVATARS, FOOD_NAMES.length); assert.ok(AVATARS >= 115); assert.equal(GROUPS.reduce((a, g) => a + g.n, 0), AVATARS);
  assert.equal(new Set(FOOD_NAMES.map(n => n[0])).size, AVATARS); assert.equal(new Set(FOOD_NAMES.map(n => n[1])).size, AVATARS);
  for (let i = 0; i < AVATARS; i++) for (let m = 0; m < 4; m++) { const s = foodSvg(i, m); assert.ok(s.startsWith('<svg') && !/undefined|NaN|null/.test(s), FOOD_NAMES[i][0] + ' ' + m); }
});
test('everyone has a picture of their own, and a photo if they gave one', () => {
  const r = new Room({ hostId: 'h', rnd: () => .5 }), ph = '0123456789abcdef'; r.join({ id: 'h', name: 'A', av: 203, ph }); r.join({ id: 'b', name: 'B', av: 203 }); r.join({ id: 'c', name: 'C', av: 9 }); const av = r.players.map(p => p.av);
  assert.equal(av[0], 203); assert.equal(new Set(av).size, 3); assert.ok(av.every(n => n >= 200 && n < 240)); assert.equal(r.pub().players[0].ph, ph); assert.equal(r.pub().players[1].ph, undefined);
  r.join({ id: 'h', name: 'A', av: 210, ph: 'http://elsewhere' }); assert.equal(r.players[0].av, 210); assert.equal(r.players[0].ph, undefined, 'only the name of a picture is taken');
  for (let i = 0; i < 12; i++) r.join({ id: 'x' + i, name: 'N', av: 200 }); assert.equal(new Set(r.players.map(p => p.av)).size, 15);
});
test('another phone carries on with everything as it was', () => {
  const { c, room } = setup(5); room.players[3].pts = 40; room.start('cards', { bots: 0 }); room.advance(); room.advance(); const left = room.timer(), hands = JSON.stringify(room.G.hands), parts = room.parts();
  c.t += 9000; const next = Room.carry(parts, 'p2', { now: () => c.t }, { ms: 9000 }); assert.equal(next.hostId, 'p2'); assert.equal(JSON.stringify(next.G.hands), hands); assert.equal(next.timer(), left, 'nobody loses the time it took'); assert.ok(newer(next.pub(), room.pub()));
  assert.equal(next.players.find(p => p.id === 'p0').on, false); assert.equal(next.pub().players.find(p => p.id === 'p3').pts, 40); assert.deepEqual(next.mine('p1'), room.mine('p1')); const turn = next.G.seats[next.G.turn].who[0]; assert.ok(next.act(turn, next.tok, { draw: 1 }), 'and the game goes on');
  room.start('sketch'); for (let i = 0; i < 9 && room.G.step !== 'sketch'; i++) room.advance(); room.G.ops = [['c']]; assert.ok(!('G.ops' in room.parts())); assert.deepEqual(Room.carry(room.parts(), 'p1', { now: () => c.t }, { ops: [['c'], ['u']] }).G.ops, [['c'], ['u']]);
});
test('only people who took part are counted, and an empty sheet never wipes a full one', () => {
  const { room } = setup(4), words = w => Object.fromEntries(Object.keys(CATS).map(c => [c, w + c]));
  const to = s => { for (let i = 0; room.G && room.step !== s && i < 20; i++) room.advance(); };
  room.start('letters', { rounds: 1, only: ['B'] }); to('write'); room.act('p0', room.tok, { d: words('Ba') }); room.act('p2', room.tok, { d: words('Bo') });
  to('hold'); room.act('p0', room.tok, { d: {} }); room.act('p1', room.tok, { d: {} }); to('check'); room.act('p3', room.tok, { ok: 1 }); room.act('p3', room.tok, { doubt: 'p0' }); to('tally'); room.advance();
  assert.deepEqual(room.night[0].in.sort(), ['p0', 'p2']); assert.equal(room.night[0].gain.p0, 100);
  room.start('odd', {}); to('play'); room.act('p0', room.tok, { n: 3 }); to('hold'); room.act('p0', room.tok, { n: 3 }); room.act('p1', room.tok, { n: 0 }); to('reveal'); while (room.G && room.phase === 'game') room.advance();
  assert.deepEqual(room.night[1].in, ['p0']);
});
test('vote questions have no right answer: no points, streaks are left alone, and votes stay secret', async () => {
  const z = cleanQuiz({ name: 'x', secs: 20, t: 1, list: [{ q: 'mc', o: ['r', 'w'] }, { q: 'Best?', k: 'vote', o: ['a', '', 'b', 'c'], x2: 1 }, { q: 'Who?', k: 'vote', who: 1 }, { q: 'Fun', k: 'vote', o: ['a', 'b'], fun: 1, x2: 1 }, { q: 'mc2', o: ['r', 'w'] }, { q: 'bad', k: 'vote', o: ['only'] }] });
  assert.equal(z.list.length, 5); assert.deepEqual(z.list[1].o, ['a', 'b', 'c']); assert.equal(z.list[3].x2, undefined); assert.deepEqual(cleanQuiz(await unpack(await pack(z))), z);
  const { room } = setup(4), G = () => room.G;
  room.setQuiz(z, null); room.start('family'); while (room.step !== 'ask') room.advance(); for (const i of [0, 1]) room.act('p' + i, room.tok, { c: G().c, ms: 1 });
  while (room.G.round < 2 || room.step !== 'reveal') { if (room.step === 'ask' && room.G.round === 2) [0, 0, 1, null].forEach((c, i) => c !== null && room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); }
  assert.deepEqual(G().won, {}); assert.equal(room.G.in.p2, undefined); assert.deepEqual(room.pub().g.top, [0]); assert.deepEqual(room.pub().g.n, [2, 1, 0]); assert.ok(!JSON.stringify(room.pub().g).includes('pick'));
  room.advance(); assert.equal(G().o.length, 4); room.advance(); [3, 3, 2, 2].forEach((c, i) => room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); assert.deepEqual(G().won, {}); assert.deepEqual(G().top, [2, 3]);     // a tie: both are shown
  room.advance(); room.advance(); [0, 0, 1, 1].forEach((c, i) => room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); assert.deepEqual(G().won, {});
  room.advance(); room.advance(); room.act('p0', room.tok, { c: G().c, ms: 0 }); room.act('p2', room.tok, { c: G().c, ms: 0 }); room.advance(); assert.deepEqual(G().won, { p0: 1100, p2: 1000 });      // three votes later, p0's run is still alive
});
test('decimals are read the way people type them', () => {
  for (const [s, n] of [['3,5', 3.5], ['٣٫٥', 3.5], ['3.5', 3.5], ['1,984', 1984], ['١٬٩٨٤', 1984], ['1,234,567', 1234567], ['0,125', .125], ['12,5', 12.5], ['-2,5', -2.5], ['x', null]]) assert.equal(number(s), n, s);
});
test('extra time does not hand out extra speed points, and a double tap never skips a box', () => {
  const { c, room } = setup(3); room.setQuiz({ name: 'x', secs: 20, t: 1, list: [{ q: 'q', o: ['a', 'b'] }] }, null); room.start('family', { secs: 20 }); while (room.step !== 'ask') room.advance();
  c.t += 10000; room.act('p1', room.tok, { c: room.G.c, ms: 10000 }); room.more(); c.t += 10000; room.act('p2', room.tok, { c: room.G.c, ms: 20000 }); room.advance(); assert.deepEqual(room.G.won, { p1: 750, p2: 500 });
  room.finishGame(); room.start('letters', { rounds: 1, only: ['B'] }); while (room.step !== 'write') room.advance(); room.act('p1', room.tok, { d: Object.fromEntries(Object.keys(CATS).map(k => [k, 'Ba' + k])) }); room.advance(); room.advance();
  c.t += 1000; assert.equal(room.G.ci, 0); room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 1); c.t += 150; room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 1); c.t += 900; room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 2);
  room.finishGame(); room.start('buzz', {}); while (room.step !== 'open') room.advance(); assert.equal(room.act('p1', room.tok, { none: 1 }), false); room.act('p0', room.tok, { none: 1 }); assert.equal(room.step, 'won'); assert.equal(room.G.won, null);
});

// The newer games
const at = (room, s) => { for (let i = 0; room.G && room.step !== s && i < 60; i++) room.advance(); };
test('sides: solo seats for four, two to four fair teams for more, and the family’s own teams when they are on', () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 15]) for (const how of [{}, { solo: true }, { want: 4 }, { solo: true, want: 2 }]) {
    const { room } = setup(n), s = seatUp(room, how, rng(n)), sizes = s.map(x => x.who.length);
    assert.equal(s.flatMap(x => x.who).sort().join(), room.players.map(p => p.id).sort().join()); assert.ok(s.length <= 4 && Math.max(...sizes) - Math.min(...sizes) <= 1);
    if (how.solo && !how.want && n <= 4) assert.equal(s.length, n); else if (n > 3) assert.ok(s.length >= 2 && Math.min(...sizes) >= 2, `${n} ${JSON.stringify(how)}`);
  }
  const { room } = setup(12); room.setTeams(true, [{ c: 'London', k: 3 }, { c: 'Beirut', k: 2 }, { c: 'Dubai', k: 1 }]); const ids = ['london|1', 'london|2', 'london|3', 'beirut|1', 'beirut|2', 'dubai|1'];
  room.players.forEach((p, i) => i < 11 && room.setTeam(p.id, ids[i % 6]));
  const s = seatUp(room, {}, rng(1)); assert.deepEqual(s.map(x => x.n).sort(), ['Beirut', 'Dubai', 'London']); assert.equal(s.flatMap(x => x.who).length, 12);
  const two = setup(5).room; two.setTeams(true, [{ c: 'London', k: 1 }, { c: 'Dubai', k: 1 }]); ['london|1', 'london|1', 'london|1', 'london|1', 'dubai|1'].forEach((x, i) => two.setTeam('p' + i, x)); assert.ok(seatUp(two, {}, rng(1)).every(x => x.who.length > 1));       // a lone player can't be a team of two
});
test('sides can be changed on the rules screen, latecomers join the smallest, and leavers are replaced', () => {
  const { room } = setup(6); room.start('words'); const t = room.tok, G = room.G; assert.equal(G.seats.length, 2);
  const s = G.seats[0], other = s.who.find(x => x !== s.giver); room.act(other, t, { role: 'giver' }); assert.equal(room.G.seats[0].giver, other); assert.equal(room.act('p3', t, { mix: 1 }), false); assert.ok(room.act('p0', t, { mix: 1 }));
  room.join({ id: 'late', name: 'Late' }); assert.equal(seatOf(room.G.seats, 'late'), -1, 'watches first'); assert.ok(room.act('late', t, { join: 1 })); assert.ok(seatOf(room.G.seats, 'late') >= 0); const g = room.G.seats[1].giver; room.remove(g); assert.ok(room.G.seats[1].giver && room.G.seats[1].giver !== g);
});
test('secret words: only clue-givers get the key, and every kind of guess does the right thing', () => {
  const { room } = setup(6); room.start('words'); at(room, 'clue'); const G = room.G, giver = () => G.seats[G.turn].giver, mate = () => G.seats[G.turn].who.find(x => x !== giver()), find = o => G.key.findIndex((k, i) => k === o && G.open[i] === null);
  assert.ok(!('key' in room.pub().g) && !JSON.stringify(room.pub()).includes('"key"')); for (const p of room.players) assert.equal(!!room.mine(p.id), G.seats.some(s => s.giver === p.id));
  assert.equal(room.act(mate(), room.tok, { clue: 'Hello', n: 2 }), false); assert.equal(room.act(giver(), room.tok, { clue: 'two words', n: 2 }), false); assert.equal(room.act(giver(), room.tok, { clue: G.grid[0][0].toLowerCase(), n: 2 }), false); assert.equal(room.act(giver(), room.tok, { clue: G.grid[1][1].split(' ')[0], n: 2 }), G.grid[1][1].includes(' '));
  if (room.step === 'clue') assert.ok(room.act(giver(), room.tok, { clue: 'Yalla', n: 2 })); const me = G.turn; assert.equal(room.step, 'guess');
  assert.equal(room.act(giver(), room.tok, { pick: find(me) }), false); assert.equal(room.act(G.seats[1 - me].who[0], room.tok, { pick: find(me) }), false);
  room.act(mate(), room.tok, { tip: find(me) }); assert.equal(Object.keys(room.pub().g.sug).length, 1); room.act(mate(), room.tok, { pick: find(me) }); assert.equal(G.turn, me); assert.equal(room.step, 'guess');
  room.act(mate(), room.tok, { pick: find(-2) }); assert.equal(G.turn, 1 - me); assert.equal(room.step, 'clue'); room.act(giver(), room.tok, { clue: 'Teta', n: 1 }); room.act(mate(), room.tok, { pick: find(-1) }); assert.equal(G.turn, 1 - me, 'the side that hit the trap misses a turn');
  room.act(giver(), room.tok, { clue: 'Again', n: 6 }); while (room.step === 'guess') room.act(mate(), room.tok, { pick: find(1 - me) }); assert.equal(room.step === 'end' ? G.won : 1 - me, 1 - me); assert.equal(room.mine(giver()) === null, room.step === 'end');
});
// A table where every card is known: hands are given as [colour, value], and nobody holds anything else.
const table = (n, hands, { top = [0, 5], cfg = {}, col } = {}) => {
  const { c, room } = setup(n); room.start('cards', cfg); at(room, 'turn'); const G = room.G; let k = 1000; const card = ([c, v]) => ({ i: k++, c, v });
  Object.assign(G, { hands: hands.map(h => h.map(card)), top: card(top), col: col ?? top[0], turn: 0, dir: 1, pend: 0, dare: null, open: null, called: [], last: null }); room.go('turn');
  const id = s => G.seats[s].who[0], play = (s, k = 0, more) => room.act(id(s), room.tok, { play: G.hands[s][k].i, ...more });
  return { c, room, G, id, play, act: (s, a) => room.act(id(s), room.tok, a) };
};
const Z = [0, 9], many = n => Array(n).fill([1, 9]);
test('colour clash: the deck is the classic 108', () => {
  const d = deckOf(), n = f => d.filter(f).length; assert.equal(d.length, 108); assert.equal(new Set(d.map(x => x.i)).size, 108);
  for (let c = 0; c < 4; c++) { assert.equal(n(x => x.c === c), 25); assert.equal(n(x => x.c === c && x.v === 0), 1); for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 'nap', 'turn', 'two']) assert.equal(n(x => x.c === c && x.v === v), 2); }
  assert.equal(n(x => x.v === 'any'), 4); assert.equal(n(x => x.v === 'four'), 4); assert.deepEqual([0, 7, 'nap', 'turn', 'two', 'any', 'four'].map(worth), [0, 7, 20, 20, 20, 50, 50]);
});
test('colour clash: everyone gets a private hand of their own', () => {
  for (const n of [2, 5, 7, 8]) {
    const { room } = setup(n); room.start('cards'); at(room, 'turn'); const G = room.G; assert.equal(G.seats.length, n); assert.ok(!/hands|deck|"hand"|"had"/.test(JSON.stringify(room.pub().g)));
    for (const p of room.players) { const s = seatOf(G.seats, p.id); assert.deepEqual(G.seats[s].who, [p.id]); assert.deepEqual(room.mine(p.id).hand.map(x => x.i).sort(), G.hands[s].map(x => x.i).sort()); }
    assert.equal([G.top, ...G.gone, ...G.deck, ...G.hands.flat()].length, n > 10 ? 216 : 108);
  }
});
test('colour clash: matching, taking a card, and what each card does', () => {
  let t = table(3, [[[1, 7], [2, 5], [0, 1], Z], many(3), many(3)]); assert.equal(t.play(0, 0), false, 'neither colour nor number'); assert.ok(t.play(0, 1), 'same number'); assert.equal(t.G.col, 2); assert.equal(t.G.turn, 1); assert.equal(t.play(0, 0), false, 'not their turn');
  t = table(3, [[[0, 'nap'], Z, Z], many(3), many(3)]); t.play(0); assert.equal(t.G.turn, 2, 'skip'); assert.equal(t.G.last.skip, 1);
  t = table(3, [[[0, 'turn'], Z, Z], many(3), many(3)]); t.play(0); assert.equal(t.G.turn, 2, 'turn around'); assert.equal(t.G.dir, -1);
  t = table(2, [[[0, 'turn'], Z, Z], many(3)]); t.play(0); assert.equal(t.G.turn, 0, 'with two players it is a skip');
  t = table(3, [[[0, 'two'], Z, Z], many(3), many(3)]); t.play(0); assert.equal(t.G.hands[1].length, 5); assert.equal(t.G.turn, 2, 'takes two and misses the turn');
  t = table(2, [[[0, 'two'], Z, Z], many(3)]); t.play(0); assert.equal(t.G.turn, 0);
  t = table(3, [[[4, 'any'], Z, Z], many(3), many(3)]); assert.equal(t.play(0), false, 'needs a colour'); assert.ok(t.play(0, 0, { c: 2 }), 'fine even with a card that fits'); assert.equal(t.G.col, 2); assert.equal(t.G.turn, 1);
  t = table(3, [[[2, 'two'], Z, Z], many(3), many(3)], { top: [0, 'two'] }); assert.ok(t.play(0), 'same sign, other colour');
  t = table(3, [[[0, 1], [0, 2]], many(3), many(3)]); t.G.deck.push({ i: 1, c: 0, v: 8 }); assert.ok(t.act(0, { draw: 1 }), 'may take one even when able to play'); assert.equal(t.G.turn, 0); assert.equal(t.play(0, 0), false, 'then only the card just taken'); assert.ok(t.act(0, { play: 1 })); assert.equal(t.G.turn, 1);
  t.G.deck.push({ i: 2, c: 2, v: 3 }); t.act(1, { draw: 1 }); assert.equal(t.G.turn, 2, 'a card that does not fit ends the turn');
});
test('colour clash: plus four can be challenged', () => {
  const set = mine => table(3, [[[4, 'four'], ...mine], many(3), many(3)]);
  let t = set([[0, 1], [2, 2]]); t.play(0, 0, { c: 3 }); assert.equal(t.G.turn, 1); assert.equal(t.G.pend, 4); assert.deepEqual(t.room.pub().g.dare, { s: 0, c: 0 }); assert.equal(t.play(1), false, 'no piling up in the real rules');
  t.act(1, { dare: 1 }); assert.equal(t.G.hands[0].length, 6, 'caught bluffing: takes the four'); assert.equal(t.G.hands[1].length, 3); assert.equal(t.G.turn, 1, 'and the challenger plays on'); assert.equal(t.G.col, 3); assert.equal(t.G.pend, 0);
  t = set([[1, 5], [2, 2]]); t.play(0, 0, { c: 3 }); t.act(1, { dare: 1 }); assert.equal(t.G.hands[1].length, 9, 'a fair one: takes six (same number is allowed)'); assert.equal(t.G.hands[0].length, 2); assert.equal(t.G.turn, 2);
  t = set([[1, 5], [2, 2]]); t.play(0, 0, { c: 3 }); t.act(1, { draw: 1 }); assert.equal(t.G.hands[1].length, 7); assert.equal(t.G.turn, 2); assert.equal(t.act(2, { dare: 1 }), false);
  t = set([[1, 5], [2, 2]]); t.play(0, 0, { c: 3 }); t.room.advance(); assert.equal(t.G.hands[1].length, 7, 'out of time takes the four too'); assert.equal(t.G.turn, 2);
});
test('colour clash: last card has to be called', () => {
  const set = () => table(3, [[[0, 1], Z], many(3), many(3)]);
  let t = set(); t.play(0); assert.equal(t.room.pub().g.open, 0); assert.equal(t.act(2, { catch: 1 }), false, 'a moment to say it first'); t.c.t += 1600; assert.equal(t.act(0, { catch: 1 }), false); assert.ok(t.act(2, { catch: 1 })); assert.equal(t.G.hands[0].length, 3); assert.equal(t.act(1, { catch: 1 }), false, 'only once');
  t = set(); t.play(0); assert.ok(t.act(0, { call: 1 })); t.c.t += 1600; assert.equal(t.act(1, { catch: 1 }), false, 'said in time'); assert.equal(t.room.pub().g.called[0], true);
  t = set(); assert.ok(t.act(0, { call: 1 }), 'can be said just before playing'); t.play(0); assert.equal(t.G.open, null); assert.equal(t.G.hands[0].length, 1);
  t = set(); t.play(0); t.c.t += 1600; t.act(1, { draw: 1 }); assert.equal(t.act(2, { catch: 1 }), false, 'too late once the next player has moved');
  t = table(3, [[[0, 1], Z, Z], many(3), many(3)]); assert.equal(t.act(0, { call: 1 }), false, 'not with three cards');
});
test('colour clash: going out, the real score, and first to 500', () => {
  let t = table(3, [[[0, 'two']], [[1, 9], [4, 'any']], [[2, 'nap'], [3, 0]]]); t.G.deck.push({ i: 1, c: 1, v: 3 }, { i: 2, c: 1, v: 4 }); t.play(0); assert.equal(t.room.step, 'over'); assert.equal(t.G.won, 0); assert.equal(t.G.hands[1].length, 4, 'the last card still lands'); assert.equal(t.G.plus, 9 + 50 + 3 + 4 + 20 + 0); assert.equal(t.room.pub().g.plus, 86);
  t.room.advance(); assert.equal(t.room.phase, 'board'); assert.equal(t.room.last.gain[t.id(0)], 100); assert.deepEqual(t.room.last.win, [t.id(0)]); assert.equal(t.room.night.length, 1);
  t = table(3, [[[0, 1]], [[4, 'any']], [[4, 'four']]], { cfg: { rounds: 'goal' } }); t.play(0); assert.equal(t.G.score[0], 100); assert.equal(t.room.pub().g.goal, true); t.room.advance(); assert.equal(t.room.step, 'deal', 'plays on until 500'); at(t.room, 'turn'); Object.assign(t.G, { hands: [[{ i: 1, c: 0, v: 1 }], [{ i: 2, c: 4, v: 'any' }], []].map(h => h.length ? h : [{ i: 3, c: 1, v: 1 }]), col: 0, turn: 0, dare: null, pend: 0 }); t.G.score[0] = 460; t.room.go('turn'); t.play(0); t.room.advance(); assert.equal(t.room.phase, 'board');
});
test('colour clash: the first card on the table counts too', () => {
  const seen = {};
  for (let i = 0; i < 500; i++) {
    const { room } = setup(3, i + 1); room.start('cards'); at(room, 'turn'); const G = room.G, v = G.top.v, l = G.lead; assert.notEqual(v, 'four'); seen[v] = 1;
    if (v === 'nap') assert.equal(G.turn, (l + 1) % 3); else if (v === 'two') { assert.equal(G.hands[l].length, 9); assert.equal(G.turn, (l + 1) % 3); } else if (v === 'turn') { assert.equal(G.dir, -1); assert.equal(G.turn, (l + 2) % 3); } else assert.equal(G.turn, l);
    if (v === 'any') { const id = G.seats[l].who[0]; assert.equal(G.col, 4); assert.equal(room.act(id, room.tok, { draw: 1 }), false, 'choose first'); assert.ok(room.act(id, room.tok, { col: 2 })); assert.equal(G.col, 2); assert.equal(G.turn, l); }
  }
  for (const v of ['nap', 'turn', 'two', 'any', 0]) assert.ok(seen[v], 'came up: ' + v);
});
test('colour clash: on your own against the computer, and people who come and go', () => {
  const { c, room } = setup(1); room.start('cards'); at(room, 'turn'); const G = room.G; assert.equal(G.seats.length, 4); assert.equal(G.seats.filter(s => !s.who.length).length, 3); room.act('p0', room.tok, { tip: -1 });
  for (let i = 0; i < 4000 && room.phase === 'game' && room.step !== 'over'; i++) { c.t += 700; room.hear('p0'); room.tick(); if (room.step === 'turn' && G.seats[G.turn].who[0] === 'p0') room.act('p0', room.tok, room.logic.bot(G, 'p0', room.env) ?? { draw: 1 }); }
  assert.equal(room.step, 'over', 'the computer keeps the game going'); room.advance(); assert.equal(room.phase, 'board'); assert.equal(room.night[0].x, 1, 'practice is never kept'); if (!room.last.win.length) assert.equal(room.last.pc, 1);
  const b = setup(2).room; b.start('cards', { bots: 1 }); at(b, 'turn'); assert.equal(b.G.seats.length, 3); b.join({ id: 'new', name: 'Late' }); assert.equal(b.mine('new'), null); b.act('new', b.tok, { join: 1 }); assert.equal(b.G.seats.length, 3, 'takes over from the computer'); assert.equal(b.mine('new').hand.length, b.G.hands[seatOf(b.G.seats, 'new')].length); b.join({ id: 'new2', name: 'Later' }); b.act('new2', b.tok, { join: 1 }); assert.equal(b.G.seats.length, 4); assert.equal(b.mine('new2').hand.length, 7); b.remove('p1'); assert.equal(b.G.seats.length, 4, 'the computer plays on for someone who left');
});
test('colour clash: never more than eight hands, and nobody’s cards are shown before the end', () => {
  for (const [n, bots, want] of [[2, 3, 5], [6, 3, 8], [7, 3, 8], [8, 3, 8], [8, 0, 8]]) { const { room } = setup(n, n + bots); room.start('cards', { bots }); assert.equal(room.G.seats.length, want, `${n} people and ${bots} computer players`); }
  const { room } = setup(8); room.start('cards', { bots: 0 }); at(room, 'turn'); const G = room.G; room.join({ id: 'new', name: 'Late' }); room.act('new', room.tok, { join: 1 }); assert.equal(G.seats.length, 8); assert.ok(G.sit.includes('new'), 'goes on watching'); assert.equal(room.mine('new'), null);
  assert.ok(!('hands' in room.pub().g)); assert.equal(room.pub().g.stock, G.deck.length); room.act(G.seats[G.turn].who[0], room.tok, G.col === 4 ? { col: 1 } : { draw: 1 }); G.hands[3] = []; G.won = 3; room.go('over'); assert.deepEqual(room.pub().g.hands, G.hands); assert.equal(room.pub().g.hands.length, 8);
});
test('colour clash: no card is ever lost or doubled, whatever happens', () => {
  for (let i = 1; i <= 40; i++) {
    const n = 2 + i % 7, { c, room } = setup(n, i * 7); room.start('cards', { bots: i % 4, pile: i % 2, mode: i % 5 ? 'solo' : 'teams', rounds: 1 }); at(room, 'turn'); const G = room.G, size = G.seats.length > 10 ? 216 : 108; let turns = 0;
    while (room.step === 'turn' && turns++ < 6000) {
      c.t += 800; for (const p of room.players) room.hear(p.id); room.tick(); if (room.step !== 'turn') break;
      for (const p of room.players) if (room.step === 'turn') { const a = room.logic.bot(G, p.id, room.env); if (a) room.act(p.id, room.tok, a); }
      const all = [G.top, ...G.gone, ...G.deck, ...G.hands.flat()]; assert.equal(all.length, size); assert.equal(new Set(all.map(x => x.i)).size, size);
    }
    assert.equal(room.step, 'over', `game ${i} ends`);
  }
});
test('colour clash in teams: one shared hand, suggestions, captain only, and the house rule', () => {
  let { room } = setup(8); room.start('cards', { mode: 'teams' }); at(room, 'turn'); let G = room.G; assert.equal(G.seats.length, 4); assert.ok(G.seats.every(s => s.who.length === 2));
  const s = G.turn, [a, mate] = G.seats[s].who; assert.deepEqual(room.mine(a).hand, room.mine(mate).hand); if (G.col < 4) { const tip = G.hands[s][0].i; room.act(mate, room.tok, { tip }); assert.equal(room.mine(a).sug[mate], tip); assert.equal(room.mine(G.seats[(s + 1) % 4].who[0]).sug[mate], undefined); }
  ({ room } = setup(6)); room.start('cards', { mode: 'teams', who: 'cap', pile: 1, sides: 2 }); at(room, 'turn'); G = room.G; assert.equal(G.seats.length, 2); Object.assign(G, { col: 0, top: { i: 900, c: 0, v: 4 }, pend: 0 }); const t0 = G.seats[G.turn], m0 = t0.who.find(x => x !== t0.cap);
  assert.equal(room.act(m0, room.tok, { draw: 1 }), false); room.away(t0.cap); G.hands[G.turn].push({ i: 990, c: 0, v: 'two' }); assert.ok(room.act(m0, room.tok, { play: 990 }), 'a teammate steps in when the captain’s phone is away'); assert.equal(G.pend, 2);
  const t = G.turn, n = G.hands[t].length; assert.ok(!fitsCard(room.pub().g, { c: 0, v: 3 })); G.hands[t].push({ i: 991, c: 3, v: 'two' }); room.act(G.seats[t].cap, room.tok, { play: 991 }); assert.equal(G.pend, 4); const u = G.turn, h = G.hands[u].length; room.act(m0, room.tok, { draw: 1 }); assert.equal(G.hands[u].length, h + 4); assert.equal(G.turn, t); assert.equal(G.hands[t].length, n);
});
test('sketch and guess: the word stays with the artist, guesses in either language count, near misses are private', () => {
  const { room } = setup(4); room.start('sketch', { rounds: 2 }); at(room, 'choose'); const G = room.G, art = G.art; assert.equal(room.mine(art).opts.length, 3); assert.ok(room.players.filter(p => p.id !== art).every(p => !room.mine(p.id)));
  G.opts[0] = WORDS.findIndex(w => w[0] === 'Elephant'); room.act(art, room.tok, { w: 0 }); assert.equal(room.step, 'sketch'); assert.ok(!/Elephant|فيل/.test(JSON.stringify(room.pub().g))); assert.deepEqual(room.pub().g.len, ['________', '___']); assert.deepEqual(room.mine(art).w, ['Elephant', 'فيل']);
  const [a, b, c] = room.players.map(p => p.id).filter(x => x !== art); room.act(art, room.tok, { op: ['l', 0, 1, 1, 10, 10, 20, 999], i: 1 }); room.act(art, room.tok, { op: ['l', 0, 1, 1, 5, 5, 10, 10], i: 0 }); assert.equal(room.act(a, room.tok, { op: ['c'], i: 2 }), false); assert.deepEqual(linesOf(G.ops), [{ n: 0, c: 1, w: 1, p: [5, 5, 10, 10, 10, 10, 20, 500] }]);
  room.act(a, room.tok, { g: 'eleph' }); assert.equal(room.mine(a), null); room.act(a, room.tok, { g: 'elepant' }); assert.deepEqual(G.right, [a]); room.act(b, room.tok, { g: 'الفيل' }); assert.deepEqual(G.right, [a, b]); room.act(c, room.tok, { g: 'camel' }); assert.equal(room.pub().g.chat.at(-1).t, 'camel');
  room.act(c, room.tok, { g: 'eliphent' }); assert.equal(room.mine(c)?.close, 'eliphent'); assert.ok(!JSON.stringify(room.pub()).includes('eliphent')); room.advance(); assert.deepEqual(G.plus, { [a]: 10, [b]: 8, [art]: 8 });
  assert.equal(guessed('cat', ['Cat', 'قطة']), 0); assert.equal(guessed('car', ['Cat', 'قطة']), 1); assert.equal(guessed('house', ['Cat', 'قطة']), 2); assert.equal(guessed('', ['Cat', 'قطة']), 2);
});
test('sketch and guess in teams scores the whole side once', () => {
  const { room } = setup(6); room.start('sketch', { mode: 'teams', rounds: 2 }); at(room, 'sketch'); const G = room.G, m = seatOf(G.seats, G.art), mates = G.seats[m].who.filter(x => x !== G.art), foes = G.seats[1 - m].who, w = WORDS[G.w][0];
  room.act(mates[0], room.tok, { g: w }); assert.equal(room.act(mates[1], room.tok, { g: w }), false); room.advance(); const lv = levelOf(w); for (const p of G.seats[m].who) assert.equal(G.plus[p], 10 + lv); for (const p of foes) assert.equal(G.plus[p], undefined);
});
test('baby photos: whose is whose stays secret until the answer, and photos are dropped after the game', () => {
  const { room } = setup(5), pk = 'A'.repeat(22) + '=='; ['p1', 'p2', 'p3'].forEach((id, i) => assert.ok(room.setBaby(id, { p: String(i).repeat(16), pk }))); assert.equal(room.setBaby('p4', { p: '../x', pk }), false); assert.ok(!JSON.stringify(room.pub()).includes(pk)); assert.equal(room.pub().baby.pics.length, 3); assert.ok(!JSON.stringify(room.pub().baby).includes('p1'));
  room.start('baby'); at(room, 'ask'); const G = room.G, own = G.list[0].id, g = room.pub().g; assert.ok(!('own' in g) && !('c' in g)); assert.equal(room.mine(own).own, 1); const other = room.players.map(p => p.id).filter(p => p !== own), c = G.o.indexOf(own); room.act(own, room.tok, { c }); room.act(other[0], room.tok, { c }); room.act(other[1], room.tok, { c: (c + 1) % 4 }); room.advance(); assert.deepEqual(G.right, [other[0]]); assert.equal(G.pts[own], 2);
  while (room.phase === 'game') room.advance(); assert.deepEqual(room.baby, {}); assert.equal(room.pub().baby, undefined);
});
test('words and proverbs are complete and never clash', () => {
  assert.ok(WORDS.length >= 100 && WORDS.every(w => w.length === 2 && w.every(Boolean))); for (const i of [0, 1]) assert.equal(new Set(WORDS.map(w => norm(w[i]))).size, WORDS.length, 'repeated word ' + i);
  assert.ok(PROVERBS.length >= 15 && PROVERBS.every(p => p[0].length === 2 && p[1].length === 4 && p[1].every(o => o.length === 2) && p[2].length === 2)); assert.ok(BOT_CLUES.every(c => !WORDS.some(w => norm(w[0]) === norm(c))));
});

test('family quiz: the master sets the time to read, to answer and between questions, even halfway through', () => {
  const { c, room } = setup(3); room.setQuiz(SAMPLE, 'nobody'); const go = cfg => { room.start('family', cfg); room.advance(); }, answer = () => { room.advance(); room.act('p0', room.tok, { c: room.G.c, ms: 0 }); };
  go(); assert.equal(room.dur, 12000); room.advance(); assert.equal(room.dur, 30000); room.advance(); assert.equal(room.dur, 0, 'waits for the master unless told otherwise'); room.finishGame();
  go({ read: 14, secs: 45, gap: 10 }); assert.equal(room.dur, 14000); answer(); assert.equal(room.dur, 45000); room.G.secs = 10; room.advance(); assert.equal(room.G.won.p0, 1000); assert.equal(room.step, 'reveal'); assert.equal(room.dur, 10000); run(c, room, 10500); assert.equal(room.step, 'read'); assert.equal(room.G.round, 2); room.advance(); assert.equal(room.dur, 10000, 'the change counts from the next question'); room.finishGame();
  go({ read: 0, gap: 0, secs: 9999 }); assert.equal(room.dur, 0); run(c, room, 60000); assert.equal(room.step, 'read', 'reading can wait for the master'); room.skip(); assert.equal(room.dur, 120000);
  const old = JSON.parse(room.dump()); delete old.G.read; delete old.G.gap; delete old.G.span; const back = Room.load(JSON.stringify(old), { now: () => c.t }); back.advance(); assert.equal(back.dur, 0); back.advance(); assert.equal(back.dur, 12000, 'a quiz already under way carries on after an update');
});

test('family votes: kept apart from the quiz, votes only, everyone plays, and no points or averages', () => {
  const { c, room } = setup(4), votes = [{ q: 'Who is late?', k: 'vote', who: 1 }, { q: 'Best?', k: 'vote', o: ['a', 'b'] }];
  room.start('votes'); assert.equal(room.phase, 'lobby', 'needs votes first'); assert.equal(room.setQuiz({ name: 'x', list: SAMPLE.list }, 'p1', 1), false, 'a quiz with right answers is no vote');
  room.setQuiz(SAMPLE, 'p3'); assert.ok(room.setQuiz({ name: 'Zed', t: 9, list: [...votes, SAMPLE.list[0]] }, 'p1', 1)); assert.equal(room.fq.list.length, SAMPLE.list.length, 'the quiz is untouched'); assert.equal(room.pub().votes.n, 2); assert.equal(room.pub().quiz.n, SAMPLE.list.length); assert.ok(!JSON.stringify(room.pub()).includes('Who is late'));
  assert.ok(room.act('p2', '', { like: 'votes' })); room.start('votes'); assert.deepEqual(room.G.sit, [], 'the writer votes too'); assert.equal(room.pub().g.id, 'family', 'phones on the older page can still play'); assert.equal(room.pub().g.fun, 1); assert.equal(room.G.of, 2);
  for (let i = 0; i < 2; i++) { while (room.step !== 'ask') room.advance(); for (const p of ['p0', 'p1', 'p2', 'p3']) room.act(p, room.tok, { c: 1, ms: 5 }); room.advance(); assert.deepEqual(room.pub().g.top, [1]); room.advance(); }
  assert.equal(room.phase, 'board'); assert.equal(room.last.id, 'votes'); assert.deepEqual(room.last.gain, {}); assert.equal(room.night.length, 0, 'nothing saved, no average touched'); assert.ok(room.players.every(p => !p.pts));
  room.start('family'); assert.deepEqual(room.G.sit, ['p3']); assert.equal(room.pub().g.fun, undefined); const back = Room.load(room.dump(), { now: () => c.t }); assert.equal(back.vq.list.length, 2, 'survives a refresh');
});

test('whoever vanished as master is not given a job until they are back', () => {
  const { room } = setup(4), next = Room.takeOver(room.pub(), 'p2', { now: () => 0 }); assert.equal(next.players.find(p => p.id === room.hostId).on, false); assert.equal(next.on.length, 3); next.hear(room.hostId); assert.equal(next.on.length, 4);
});

// Who's playing
const who = (n, id = 'count', cfg) => { const x = setup(n); assert.ok(x.room.ask(id, cfg)); return x; }, pass = (c, room, ms) => { for (const end = c.t + ms; c.t < end;) { c.t += 250; room.players.forEach(p => p.on && room.hear(p.id)); room.tick(); } };
test('who plays: it starts a second after everyone has answered, and only those in are in it', () => {
  const { c, room } = who(6); assert.equal(room.step, 'who'); const t = room.tok; for (const i of [0, 1, 2, 3]) assert.ok(room.act('p' + i, t, { in: 1 })); room.act('p4', t, { in: 0 }); pass(c, room, 3000); assert.equal(room.step, 'who', 'one person has not said');
  room.act('p0', t, { in: 0 }); room.act('p0', t, { in: 1 }); pass(c, room, 28000); assert.notEqual(room.step, 'who', 'the time is up, and there are enough'); assert.deepEqual([...room.G.sit].sort(), ['p4', 'p5']); assert.deepEqual(room.env.on.sort(), ['p0', 'p1', 'p2', 'p3']); assert.equal(room.env.all.length, 6);
  while (room.step !== 'ask') room.advance(); for (const i of [0, 1, 2, 3]) room.act('p' + i, room.tok, { n: 3, g: 12 }); assert.equal(room.act('p5', room.tok, { n: 3, g: 12 }), false); pass(c, room, 1500); assert.equal(room.step, 'reveal', 'nobody waits for the two who are watching'); room.finishGame(); assert.deepEqual(Object.keys(room.last.gain).sort(), ['p0', 'p1', 'p2', 'p3']); assert.ok(!room.night[0].in.includes('p4'));
  room.ask('count'); assert.equal(room.pub().g.again, true, 'shorter the second time'); for (let i = 0; i < 6; i++) room.act('p' + i, room.tok, { in: 1 }); pass(c, room, 1500); assert.equal(room.G.sit.length, 0, 'whoever watched is asked again, and plays');
});
test('who plays: nobody in, or too few, and it waits until there are enough', () => {
  const { c, room } = who(4), t = room.tok; pass(c, room, 40000); assert.equal(room.step, 'who'); assert.equal(room.pub().g.timed, false); room.act('p0', t, { in: 1 }); room.act('p1', t, { in: 1 }); pass(c, room, 20000); assert.equal(room.step, 'who'); room.skip(); assert.equal(room.step, 'who', 'the master cannot start it with too few either');
  room.act('p2', t, { in: 1 }); pass(c, room, 7000); assert.equal(room.step, 'who'); pass(c, room, 2000); assert.notEqual(room.step, 'who');
  const b = who(3).room; b.cancel(); assert.equal(b.phase, 'lobby'); assert.equal(b.night.length, 0); assert.ok(b.ask('count')); b.finishGame(); assert.equal(b.phase, 'lobby', 'stopping before it begins leaves no trace');
});
test('who plays: leaving after ticking in, the phone going dark, and the master deciding for someone', () => {
  const { c, room } = who(5), t = room.tok; for (const i of [0, 1, 2, 3]) room.act('p' + i, t, { in: 1 }); room.leave('p3'); assert.equal(room.G.yes.length, 3); room.away('p2'); room.act('p1', t, { who: 'p4', in: 1 }); assert.ok(!room.G.yes.includes('p4'), 'only the master can'); room.act('p0', t, { who: 'p4', in: 1 }); assert.ok(room.G.yes.includes('p4')); pass(c, room, 1300);
  assert.notEqual(room.step, 'who'); assert.deepEqual(room.G.sit, ['p3']); assert.ok(!room.G.sit.includes('p2'), 'looking at another app for a moment costs nobody their place'); room.remove('p4'); assert.equal(room.phase, 'game');
});
test('who plays: the master only watches, and still moves the game on', () => {
  const { c, room } = who(4, 'letters', { only: ['B'] }), t = room.tok; room.act('p0', t, { in: 0 }); for (const i of [1, 2, 3]) room.act('p' + i, t, { in: 1 }); pass(c, room, 1500); assert.deepEqual(room.G.sit, ['p0']); while (room.step !== 'write') room.advance();
  const c0 = room.G.cats[0]; room.act('p1', room.tok, { d: { [c0]: 'Beirut' } }); room.act('p1', room.tok, { d: { [c0]: 'Beirut' } }); while (room.step !== 'check') room.advance(); c.t += 900; assert.equal(room.act('p2', room.tok, { fix: 'p1', p: 0 }), false); assert.ok(room.act('p0', room.tok, { fix: 'p1', p: 5 })); assert.ok(room.act('p0', room.tok, { ok: 1 })); assert.equal(room.step, 'tally'); assert.ok(!room.G.in.p0 && !room.got.includes('p0'));
});
test('who plays: more than it holds. The first to tick in play, and the others are first in the next one', t => {
  const all = GAMES.cards.max; GAMES.cards.max = 8; t.after(() => { GAMES.cards.max = all; });
  const { c, room } = who(11, 'cards'); let k = room.tok; for (let i = 0; i < 11; i++) room.act('p' + i, k, { in: 1 }); pass(c, room, 1500); assert.deepEqual(room.G.full, ['p8', 'p9', 'p10']); assert.deepEqual(room.pub().g.full, room.G.full); assert.equal(room.G.seats.length, 8); assert.equal(room.mine('p9'), null); assert.ok(room.mine('p1').hand || room.step === 'deal'); assert.equal(room.act('p9', room.tok, { join: 1 }), false, 'there is no room');
  room.finishGame(); room.ask('cards'); k = room.tok; for (let i = 0; i < 11; i++) room.act('p' + i, k, { in: 1 }); pass(c, room, 1500); for (const id of ['p8', 'p9', 'p10']) assert.ok(!room.G.sit.includes(id), id); assert.equal(room.G.sit.length, 3);
});
test('who plays: another phone carries on in the middle of asking, and the writer of a quiz sits out', () => {
  const { c, room } = who(5); room.act('p1', room.tok, { in: 1 }); const r = Room.carry(room.parts(), 'p1', { now: () => c.t }); assert.equal(r.step, 'who'); assert.deepEqual(r.G.yes, ['p1']); assert.ok(r.act('p2', r.tok, { in: 1 })); assert.ok(r.act('p3', r.tok, { in: 1 })); assert.ok(r.act('p4', r.tok, { in: 1 })); pass(c, r, 1500); assert.notEqual(r.step, 'who');
  const q = setup(4).room; assert.equal(q.ask('family'), false, 'no quiz yet'); q.setQuiz(SAMPLE, 'p1'); assert.ok(q.ask('family')); assert.equal(q.act('p1', q.tok, { in: 1 }), false); assert.deepEqual(q.pub().g.no, ['p1']);
});
test('titles: a game can bring its own', () => { const { room } = setup(3); GAMES.count.titles = { spot: ['Spot on', 'بالضبط'] }; room.stats = { p1: { spot: 4 } }; room.finish(); delete GAMES.count.titles; assert.equal(room.titles.p1[0], 'Spot on'); });

const evening = (n, id, cfg = {}) => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t }); for (let i = 0; i < n; i++) room.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); if (id) { room.start(id, cfg); room.advance(); } return { c, room }; };
test('ended early, points so far are kept: words found, a round being checked, a guessed drawing, words acted', () => {
  const w = evening(4, 'words').room, { G } = w, mine = G.key.map((k, i) => k === 0 ? i : -1).filter(i => i >= 0).slice(0, 3); for (const i of mine) G.open[i] = 0; w.finishGame(); const side = w.last.gain; assert.equal(Object.keys(side).length, 2); assert.ok(Object.values(side).every(x => x === 100)); assert.equal(w.night.length, 1);
  const l = evening(3, 'letters').room; l.G.ans = { p1: Object.fromEntries(l.G.cats.map(c => [c, l.G.L.en || l.G.L.ar[0]])) }; while (l.step !== 'check') l.advance(); l.G.fixed = { [l.G.cats[0]]: { p1: 10 } }; l.finishGame(); assert.equal(l.players[1].pts, 100);
  const s = evening(4, 'sketch').room; s.advance(); const who = s.players.find(p => p.id !== s.G.art).id; s.G.right.push(who); s.finishGame(); assert.ok(s.players.find(p => p.id === who).pts > 0);
  for (const id of ['charades', 'forehead']) { const a = evening(4, id).room; a.advance(); a.G.done.push({ w: 0, by: a.players.find(p => p.id !== a.G.up).id }); a.finishGame(); assert.ok(a.players.find(p => p.id === a.last.win[0])?.pts > 0, id); }
  const e = evening(4, 'words').room; e.finishGame(); assert.equal(e.night.length, 0, 'nothing found, nothing counted');
});
test('the one in the lead is sent out: somebody still wins, with full points', () => { const { room } = evening(3, 'quiz'); room.G.pts = { p1: 20, p2: 10 }; room.remove('p1'); room.finishGame(); assert.deepEqual([room.last.gain, room.last.win, room.last.pc], [{ p2: 100 }, ['p2'], undefined]); });
test('someone looking at a message while the sides are mixed keeps a place', () => { const c = { t: 1e6 }, room = new Room({ hostId: 'p0', now: () => c.t }); for (let i = 0; i < 6; i++) room.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); room.start('words'); assert.equal(room.step, 'intro'); room.away('p3'); assert.ok(room.act('p0', room.tok, { mix: 2 })); assert.ok(seatOf(room.G.seats, 'p3') >= 0); });
test('someone sent out stays out when another phone takes over without the spare copy', () => { const { room } = evening(3); room.remove('p2'); const r = Room.takeOver(JSON.parse(JSON.stringify(room.pub())), 'p1', {}); assert.equal(r.join({ id: 'p2', name: 'P2', av: 202 }), 'out'); });
test('the master puts a name right: everyone sees it, that phone is told and keeps it, and a later change of theirs wins', () => {
  const r = new Room({ hostId: 'p0', now: () => 1e6 }); r.join({ id: 'p0', name: 'Karim', av: 200 }); r.join({ id: 'p1', name: 'Ttea', av: 201 }); const name = (R = r) => R.pub().players[1];
  assert.ok(!r.rename('p1', '  ')); assert.ok(!r.rename('p1', 'karim'), 'somebody else’s'); assert.ok(!r.rename('p9', 'X')); assert.ok(r.rename('p1', ' Teta  Salma and more ')); assert.equal(name().name, 'Teta Salma and m'); assert.ok(r.rename('p1', 'Teta')); assert.equal(name().name, 'Teta'); assert.equal(name().named, 1);
  r.join({ id: 'p1', name: 'Ttea', av: 201 }); assert.equal(name().name, 'Teta', 'their phone came back and hasn’t heard'); const again = Room.load(r.dump(), { now: () => 1e6 }); again.join({ id: 'p1', name: 'Ttea', av: 201 }); assert.equal(name(again).name, 'Teta', 'and after a refresh'); const c = Room.carry(r.parts(), 'p1', { now: () => 1e6 }); assert.equal(name(c).name, 'Teta');
  r.join({ id: 'p1', name: 'Teta', av: 201 }); assert.equal(name().name, 'Teta'); assert.ok(!name().named, 'it has heard'); r.rename('p1', 'Grandma'); r.join({ id: 'p1', name: 'Nana', av: 201 }); assert.equal(name().name, 'Nana', 'their own word is last'); r.join({ id: 'p1', name: 'Teta', av: 201 }); assert.equal(name().name, 'Teta');
});

test('a name the host put right stays right when another phone takes over', () => {
  const r = new Room({ hostId: 'p0', now: () => 1e6 }); for (const [i, n] of ['Karim', 'Mum', 'Sami'].entries()) r.join({ id: 'p' + i, name: n, av: 200 + i }); assert.ok(r.rename('p1', 'Teta')); const s = JSON.parse(JSON.stringify({ ...r.pub(), host: 'p0' })), b = Room.takeOver(s, 'p2', { now: () => 1e6 }), name = () => b.pub().players.find(p => p.id === 'p1');
  assert.equal(name().name, 'Teta'); assert.equal(name().named, 1); b.join({ id: 'p1', name: 'Mum', av: 201 }); assert.equal(name().name, 'Teta', 'their phone hadn’t heard yet'); b.join({ id: 'p1', name: 'Teta', av: 201 }); assert.ok(!name().named); b.join({ id: 'p1', name: 'Nana', av: 201 }); assert.equal(name().name, 'Nana');
});
