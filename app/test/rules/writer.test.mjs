// Writing a quiz: what's missing, what goes into a link or a file and comes out again, and what version 1 made.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../load.mjs';
import { begun, fromFile, lacks, pack, playable, toFile, unpack, unready } from '../../src/rules/quizfile.js';
import { Room } from '../../src/rules/room.js';
import { sampleVotes } from '../../src/rules/votes.js';
const { readInvite, readQuiz, readWrite, readFamily } = await import('../../src/net/invite.ts'), { both } = await import('../../src/games/say.ts');
const q = (q, o = [], more = {}) => ({ i: 'x' + q, q, o: [...o, '', '', '', ''].slice(0, 4), ...more });

test('what a question still needs', () => {
  const now = [[q(''), 'q'], [q('A?'), 'right'], [q('A?', ['yes']), 'wrong'], [q('A?', ['yes', ' YES ']), 'same'], [q('A?', ['yes', 'no']), null], [q('A?', [], { k: 'tf' }), 'tf'], [q('A?', [], { k: 'tf', a: 0 }), null], [q('A?', [], { k: 'num', a: 'many' }), 'num'], [q('A?', [], { k: 'num', a: '٤٣' }), null], [q('A?', [], { k: 'num', a: '1,250' }), null], [q('A?', ['one'], { k: 'vote' }), 'two'], [q('A?', ['one', 'two'], { k: 'vote' }), null], [q('A?', [], { k: 'vote', who: 1 }), null]];
  for (const [x, why] of now) assert.equal(lacks(x), why, JSON.stringify(x));
  assert.ok(!begun(q('')) && !begun(q('', [], { k: 'vote', who: 1 })) && begun(q('', ['a'])) && begun(q('', [], { p: 'abc' })));
  assert.deepEqual(unready([q(''), q('A?'), q('B?', ['yes', 'no'])]).map(x => [x.i, x.why]), [[1, 'right']], 'an empty one is simply skipped');
});
test('only finished questions are played, and an empty box between two answers is no matter', () => {
  const z = playable({ name: 'Farah', t: 5, list: [q('A?', ['yes', '', 'no']), q('half?', ['yes']), q(''), q('How many?', [], { k: 'num', a: '٤٣' }), q('True?', [], { k: 'tf', a: 1, x2: 1, note: 'So it was.' })] });
  assert.equal(z.list.length, 3); assert.deepEqual(z.list[0].o, ['yes', 'no']); assert.equal(Number(z.list[1].a), 43); assert.equal(z.list[2].a, 1); assert.ok(z.list[2].x2); assert.equal(z.list[2].note, 'So it was.');
  assert.equal(playable({ list: [q('half?', ['yes'])] }), null); assert.equal(playable(null), null);
});
const PIC = Buffer.alloc(300, 7).toString('base64'), FULL = playable({ name: 'فرح', t: 9, list: [q('Who? · من؟', ['Her · هي', 'Him · هو'], { p: '00000000000000aa', pk: Buffer.alloc(16, 1).toString('base64'), blur: 1, note: 'A story · قصة' }), q('Which year?', [], { k: 'num', a: 1987 }), q('Sea?', ['Yes', 'No'], { k: 'vote' }), q('Who sings?', [], { k: 'vote', who: 1 })] });
test('a link and a file give back exactly what went in', async () => {
  const s = await pack(FULL), link = 'https://example.org/play/#quiz-' + s, got = readQuiz('Here it is:\n' + link + ' see you!'); assert.equal(got.fun, false); assert.deepEqual(playable(await unpack(got.data)), { ...FULL, list: FULL.list.map(({ p, pk, blur, ...x }) => x) }, 'a link has no room for pictures');
  const f = fromFile(toFile(FULL, false, id => id === '00000000000000aa' ? PIC : null)); assert.deepEqual(f.z, FULL); assert.deepEqual(f.pics, [['00000000000000aa', PIC]]); assert.ok(!f.fun); assert.ok(fromFile(toFile(FULL, true, () => null)).fun);
  for (const x of ['', 'hello', '{}', '{"lamma":1}', '[1,2]', '{"lamma":1,"quiz":{"list":[]}}', 'null']) assert.equal(fromFile(x), null, x);
});
test('a file made by version 1 opens with nothing lost', () => {
  const v1 = { lamma: 1, quiz: { name: 'Farah', secs: 20, t: 1735000000000, list: [{ q: 'Who was first?', o: ['Me', 'You'], p: '00000000000000bb', pk: Buffer.alloc(16, 2).toString('base64'), note: 'True!' }, { q: 'How old?', k: 'num', a: 70 }, { q: 'Ever?', k: 'tf', a: 0 }, { q: 'Best cook?', k: 'vote', who: 1 }] }, pics: { '00000000000000bb': PIC } }, f = fromFile(JSON.stringify(v1));
  assert.equal(f.z.name, 'Farah'); assert.deepEqual(f.z.list.map(x => x.q), v1.quiz.list.map(x => x.q)); assert.deepEqual(f.z.list[0].o, ['Me', 'You']); assert.equal(f.z.list[0].p, '00000000000000bb'); assert.equal(f.z.list[0].note, 'True!'); assert.equal(f.z.list[1].a, 70); assert.deepEqual(f.pics, [['00000000000000bb', PIC]]);
});
test('each link opens its own page', () => {
  const at = 'https://x.org/play/'; assert.deepEqual(readWrite(at + '#write'), { fun: false }); assert.deepEqual(readWrite(at + '#votes'), { fun: true }); assert.equal(readWrite(at + '#votes-zabc'), null); assert.equal(readWrite(at), null);
  const data = 'z' + 'aB3_-'.repeat(8); assert.deepEqual(readQuiz(at + '#votes-' + data), { fun: true, data }); assert.equal(readQuiz(at + '#quiz-zshort'), null); assert.equal(readInvite(at + '#quiz-' + data), null); assert.equal(readFamily(at + '#quiz-' + data), null);
});
test('a text in two languages is shown in each person’s own, and a dot elsewhere is only a dot', () => {
  assert.deepEqual(both('Who is late? · من يتأخر؟'), { en: 'Who is late?', ar: 'من يتأخر؟' }); assert.deepEqual(both('من يتأخر؟ · Who is late?'), { en: 'Who is late?', ar: 'من يتأخر؟' }); assert.deepEqual(both('Tea · Coffee'), { en: 'Tea · Coffee', ar: 'Tea · Coffee' }); assert.deepEqual(both(['a', 'b']), { en: 'a', ar: 'b' });
});
test('ready-made votes are all playable, in both languages', () => {
  const z = sampleVotes('Karim'); assert.ok(z.list.length >= 10); assert.equal(playable(z).list.length, z.list.length); for (const x of z.list) for (const s of [x.q, ...x.o ?? []]) { const b = both(s); assert.ok(!/[\u0600-\u06FF]/.test(b.en) && /[\u0600-\u06FF]/.test(b.ar), s); }
});
test('the room says how many and whose, never what, and knows when it has been played', () => {
  let t = 1e6; const r = new Room({ hostId: 'p0', now: () => t, rnd: () => .4 }); for (let i = 0; i < 3; i++) r.join({ id: 'p' + i, name: 'P' + i, av: 200 + i }); r.setQuiz(FULL, 'p1');
  const say = () => JSON.stringify(r.pub().quiz); assert.ok(!/Who\?|Her|1987|story/.test(say())); assert.equal(r.pub().quiz.n, 4); assert.ok(!r.pub().quiz.done);
  r.start('family', { read: 1, secs: 5, gap: 1 }); for (let i = 0; i < 60 && r.phase === 'game'; i++) { r.advance(); } assert.ok(r.pub().quiz.done, 'played to the end'); r.setQuiz({ ...FULL, t: 10 }, 'p1'); assert.ok(!r.pub().quiz.done, 'a new one isn’t');
});
