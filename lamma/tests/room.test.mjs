// Plays whole evenings with pretend people and a pretend clock:  node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room, newer, MAX } from '../js/room.js';
import { AVATARS, FOOD_NAMES, GROUPS, groupOf, foodSvg } from '../js/art.js';
import { GAMES, oddGrid, FOODS, cleanQuiz } from '../js/games.js';
import { QUIZ, FORECAST, COUNT, DRAW, CATS, LETTERS, SPARE_TITLES, TITLES } from '../js/content.js';
import { teamList, cleanPlaces } from '../js/teams.js';
import { records, ranking, people, merge, grouped } from '../js/results.js';
import { pack, unpack } from '../js/quizfile.js';
import { rng, norm, startsWith, digits, number } from '../js/util.js';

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
  assert.ok(room.act('p1', tok, { c: 1 })); assert.equal(room.act('p1', tok, { c: 2 }), false); assert.equal(room.G.pick.p1.c, 1);
  assert.equal(room.act('zz', tok, { c: 1 }), false); room.advance(); assert.equal(room.act('p2', tok, { c: 1 }), false);
});

test('a phone that goes quiet is not waited for, and can come back', () => {
  const { c, room } = setup(3); room.start('quiz'); room.advance(); room.act('p0', room.tok, { c: 0 }); room.act('p1', room.tok, { c: 0 });
  for (let i = 0; i < 80 && room.G.step === 'ask'; i++) { c.t += 250; room.hear('p0'); room.hear('p1'); room.tick(); }
  assert.equal(room.G.step, 'reveal'); assert.equal(room.players[2].on, false); room.hear('p2'); assert.equal(room.players[2].on, true);
});

test('room limits: full, locked, same name, same food', () => {
  const { room } = setup(MAX); assert.equal(room.join({ id: 'x', name: 'X' }), 'full'); room.remove('p3');
  room.lock = true; assert.equal(room.join({ id: 'x', name: 'X' }), 'locked'); assert.equal(room.join({ id: 'p1', name: 'P1' }), 'ok', 'returning players get in');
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
  assert.ok(SPARE_TITLES.length >= MAX); assert.equal(FOODS, 15); assert.ok(LETTERS.both.every(l => l.en && l.ar.length));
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
  const { c, room } = setup(4); room.start('family'); assert.equal(room.phase, 'lobby', 'needs a quiz first');
  assert.ok(room.setQuiz(SAMPLE, 'p3')); assert.ok(!JSON.stringify(room.pub()).includes('right0')); room.start('family'); room.advance();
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
  room.start('family'); room.advance(); assert.equal(room.pub().g.pk, P.pk); assert.equal(room.pub().g.note, undefined); room.advance();
  room.act('p0', room.tok, { c: 1, ms: 0 }); room.act('p1', room.tok, { c: 0, ms: 0 }); room.advance(); assert.deepEqual(room.G.won, { p0: 1000 }); assert.equal(room.pub().g.note, 'why'); assert.equal(room.timer(), 0, 'no clock while the family talks');
  room.advance(); room.advance(); assert.equal(room.pub().g.a, undefined);
  assert.equal(room.act('p4', room.tok, { v: 'abc' }), false);
  for (const [id, v] of [['p0', '1984'], ['p1', 1980], ['p2', '١٩٨٨'], ['p3', 1900], ['p4', 5]]) assert.ok(room.act(id, room.tok, { v })); assert.ok(!JSON.stringify(room.pub().g).includes('1980'));
  room.advance(); assert.deepEqual(room.G.won, { p0: 2100, p1: 1200, p2: 1200 }); assert.equal(room.pub().g.near.length, 3);
  room.finishGame(); assert.equal(room.night.length, 1); assert.deepEqual(records(room.pub()), [], 'a test run is never kept');
});

test('family quiz: answers can change until time is up, and the master alone moves on', () => {
  const { c, room } = setup(3); room.setQuiz(SAMPLE, null); room.start('family'); room.advance(); room.advance(); const right = room.G.c, wrong = right ? 0 : 1, tok = room.tok;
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
test('pictures: every one draws in all four moods, and a taken one gets a neighbour from the same set', () => {
  assert.equal(AVATARS, FOOD_NAMES.length); assert.ok(AVATARS >= 115); assert.equal(GROUPS.reduce((a, g) => a + g.n, 0), AVATARS);
  assert.equal(new Set(FOOD_NAMES.map(n => n[0])).size, AVATARS); assert.equal(new Set(FOOD_NAMES.map(n => n[1])).size, AVATARS);
  for (let i = 0; i < AVATARS; i++) for (let m = 0; m < 4; m++) { const s = foodSvg(i, m); assert.ok(s.startsWith('<svg') && !/undefined|NaN|null/.test(s), FOOD_NAMES[i][0] + ' ' + m); }
  const r = new Room({ hostId: 'h' }), g = GROUPS[3]; r.join({ id: 'h', name: 'A', av: g.from }); r.join({ id: 'b', name: 'B', av: g.from }); r.join({ id: 'c', name: 'C', av: AVATARS });
  assert.equal(r.players[0].av, g.from); assert.notEqual(r.players[1].av, g.from); assert.equal(groupOf(r.players[1].av), g); assert.ok(r.players[2].av >= 0 && r.players[2].av < AVATARS);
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
test('vote questions have no right answer: matching the favourite scores, streaks are left alone, and votes stay secret', async () => {
  const z = cleanQuiz({ name: 'x', secs: 20, t: 1, list: [{ q: 'mc', o: ['r', 'w'] }, { q: 'Best?', k: 'vote', o: ['a', '', 'b', 'c'], x2: 1 }, { q: 'Who?', k: 'vote', who: 1 }, { q: 'Fun', k: 'vote', o: ['a', 'b'], fun: 1, x2: 1 }, { q: 'mc2', o: ['r', 'w'] }, { q: 'bad', k: 'vote', o: ['only'] }] });
  assert.equal(z.list.length, 5); assert.deepEqual(z.list[1].o, ['a', 'b', 'c']); assert.equal(z.list[3].x2, undefined); assert.deepEqual(cleanQuiz(await unpack(await pack(z))), z);
  const { room } = setup(4), G = () => room.G;
  room.setQuiz(z, null); room.start('family'); while (room.step !== 'ask') room.advance(); for (const i of [0, 1]) room.act('p' + i, room.tok, { c: G().c, ms: 1 });
  while (room.G.round < 2 || room.step !== 'reveal') { if (room.step === 'ask' && room.G.round === 2) [0, 0, 1, null].forEach((c, i) => c !== null && room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); }
  assert.deepEqual(G().won, { p0: 1000, p1: 1000 }); assert.deepEqual(room.pub().g.top, [0]); assert.deepEqual(room.pub().g.n, [2, 1, 0]); assert.ok(!JSON.stringify(room.pub().g).includes('pick'));
  room.advance(); assert.equal(G().o.length, 4); room.advance(); [3, 3, 2, 2].forEach((c, i) => room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); assert.deepEqual(Object.values(G().won), [500, 500, 500, 500]);     // a tie: both sides match
  room.advance(); room.advance(); [0, 0, 1, 1].forEach((c, i) => room.act('p' + i, room.tok, { c, ms: 1 })); room.advance(); assert.deepEqual(G().won, {});
  room.advance(); room.advance(); room.act('p0', room.tok, { c: G().c, ms: 0 }); room.act('p2', room.tok, { c: G().c, ms: 0 }); room.advance(); assert.deepEqual(G().won, { p0: 1100, p2: 1000 });      // three votes later, p0's run is still alive
});
test('decimals are read the way people type them', () => {
  for (const [s, n] of [['3,5', 3.5], ['٣٫٥', 3.5], ['3.5', 3.5], ['1,984', 1984], ['١٬٩٨٤', 1984], ['1,234,567', 1234567], ['0,125', .125], ['12,5', 12.5], ['-2,5', -2.5], ['x', null]]) assert.equal(number(s), n, s);
});
test('extra time does not hand out extra speed points, and a double tap never skips a box', () => {
  const { c, room } = setup(3); room.setQuiz({ name: 'x', secs: 20, t: 1, list: [{ q: 'q', o: ['a', 'b'] }] }, null); room.start('family'); while (room.step !== 'ask') room.advance();
  c.t += 10000; room.act('p1', room.tok, { c: room.G.c, ms: 10000 }); room.more(); c.t += 10000; room.act('p2', room.tok, { c: room.G.c, ms: 20000 }); room.advance(); assert.deepEqual(room.G.won, { p1: 750, p2: 500 });
  room.finishGame(); room.start('letters', { rounds: 1, only: ['B'] }); while (room.step !== 'write') room.advance(); room.act('p1', room.tok, { d: Object.fromEntries(Object.keys(CATS).map(k => [k, 'Ba' + k])) }); room.advance(); room.advance();
  c.t += 1000; assert.equal(room.G.ci, 0); room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 1); c.t += 150; room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 1); c.t += 900; room.act('p0', room.tok, { ok: 1 }); assert.equal(room.G.ci, 2);
  room.finishGame(); room.start('buzz', {}); while (room.step !== 'open') room.advance(); assert.equal(room.act('p1', room.tok, { none: 1 }), false); room.act('p0', room.tok, { none: 1 }); assert.equal(room.step, 'won'); assert.equal(room.G.won, null);
});
