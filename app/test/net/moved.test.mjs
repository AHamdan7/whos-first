// What version 1 left on a phone comes along, once, and version 1 itself never notices.
import '../load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playable } from '../../src/rules/quizfile.js';
const { bring, oldPicture } = await import('../../src/net/moved.ts'), { readCode } = await import('../../src/net/invite.ts'), { PORTRAIT } = await import('../../src/ui/oldPictures.ts');
const box = (o = {}, room = 1e9) => { const m = new Map(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' && k.includes('-pic-') ? v : JSON.stringify(v)])); return { m, getItem: k => m.get(k) ?? null, setItem(k, v) { if (v.length > room) throw new Error('full'); m.set(k, v); }, get: k => JSON.parse(m.get('gn2-' + k) ?? 'null'), old: () => JSON.stringify([...m].filter(([k]) => k.startsWith('lamma-'))) }; };
const game = (n, t, id = 'quiz') => ({ id: 'n-' + n, night: 'n', t, game: id, cap: 100, p: [{ n: 'Karim', av: 17, s: 80, w: 1 }] }), q = (t, ...o) => ({ q: t, o: [...o, '', '', '', ''].slice(0, 4) }), empty = { q: '', o: ['', '', '', ''] }, PIC = '0123456789abcdef';
const full = () => box({ 'lamma-me': { id: 'x'.repeat(16), name: ' Karim ', av: 17 }, 'lamma-prefs': { L: 1, sound: false, big: true }, 'lamma-fam': 'feed'.repeat(8), 'lamma-famok': 'print', 'lamma-user': { uid: 'u1', name: 'Karim', av: 17, refresh: 'r', token: 'tok', until: 5 },
  'lamma-games': [game(1, 100), game(2, 200, 'family')], 'lamma-queue': [game(2, 200, 'family')], 'lamma-cloudgames': [game(0, 50)], 'lamma-profiles': [{ name: 'Karim', av: 17 }], 'lamma-used': { quiz: [1, 5], proverb: [2] }, 'lamma-teams': { places: [{ c: 'London', k: 2 }], mem: { karim: 'london|1' } },
  'lamma-myquiz': { name: 'Karim', secs: 30, t: 300, size: 10, list: [q('One?', 'A', 'B'), { ...q('Half'), p: PIC, pk: 'k'.repeat(22) + '==' }, { ...q('True?'), k: 'tf', a: 1 }, ...Array(7).fill(empty)] }, 'lamma-myvotes': { name: 'Karim', t: 90, list: [{ ...empty, q: 'Who?', k: 'vote', who: 1 }, ...Array(7).fill({ ...empty, k: 'vote', who: 1 })] },
  'lamma-fquiz': { name: 'Salma', secs: 20, t: 150, list: [{ q: 'Old', o: ['A', 'B'] }], by: 'p' }, 'lamma-fvotes': { name: 'Salma', secs: 20, t: 400, list: [{ q: 'New', k: 'vote', who: 1 }], by: 'p' }, ['lamma-pic-' + PIC]: 'AAAA' });

test('everything comes, and version 1’s own is never touched', () => {
  const b = full(), was = b.old(), r = bring(b, 'en-GB', 1000); assert.deepEqual(r, { first: true, all: true }); assert.equal(b.old(), was);
  const me = b.get('me'); assert.equal(me.name, 'Karim'); assert.equal(me.av, 210, 'a fox is still a fox'); assert.match(me.id, /^[0-9a-z]{8}$/);
  assert.equal(b.get('lang'), 'ar'); assert.equal(b.get('sound'), false); assert.equal(b.get('text'), 1.15); assert.equal(b.get('fam'), 'feed'.repeat(8)); assert.equal(b.get('famok'), 'print'); assert.deepEqual(b.get('user'), { uid: 'u1', name: 'Karim', av: 17, refresh: 'r' }, 'without the pass, which lasts an hour');
  assert.equal(b.get('games').length, 2); assert.equal(b.get('queue').length, 1); assert.equal(b.get('cloudgames').length, 1); assert.deepEqual(b.get('used'), { quiz: [1, 5], proverb: [2] }); assert.equal(b.get('teams').places[0].c, 'London');
  const z = b.get('myquiz'); assert.equal(z.list.length, 3); assert.equal(new Set(z.list.map(x => x.i)).size, 3); assert.ok(z.list.every(x => x.o.length === 4)); assert.equal(z.list[1].p, PIC); assert.ok(!z.played, 'written after the last family quiz, so it comes along to the next evening'); assert.equal(playable(z).list.length, 2);
  assert.equal(b.get('myvotes').played, 1000, 'votes from before the last night were asked that night'); assert.equal(b.get('fquiz'), null, 'a quiz that was played stays behind'); assert.equal(b.get('fvotes').list[0].q, 'New'); assert.equal(oldPicture('pic-' + PIC, b), 'AAAA'); assert.equal(oldPicture('myquiz', b), null);
});
test('a second look changes nothing, and nothing comes back that was thrown away here', () => {
  const b = full(); bring(b, 'en', 1000); for (const k of ['user', 'games', 'queue', 'myvotes']) b.m.delete('gn2-' + k); const was = JSON.stringify([...b.m]); assert.deepEqual(bring(b, 'en', 2000), { first: false, all: true }); assert.equal(JSON.stringify([...b.m]), was);
  b.m.set('lamma-user', JSON.stringify({ uid: 'u1', name: 'Karim', av: 17, refresh: 'r2', token: 'new', until: 9 })); bring(b); assert.equal(b.get('user'), null, 'a new pass in version 1 doesn’t sign them in again');
});
test('whoever goes on writing in version 1 until the switch has it all here', () => {
  const b = full(); bring(b); const o = JSON.parse(b.m.get('lamma-myquiz')); o.list[3] = q('Four?', 'A', 'B'); o.t = 500; b.m.set('lamma-myquiz', JSON.stringify(o)); bring(b); assert.equal(b.get('myquiz').list.length, 4);
  const mine = b.get('myquiz'); mine.t = 600; mine.list[0].q = 'Changed here'; b.m.set('gn2-myquiz', JSON.stringify(mine)); o.t = 700; o.list[0].q = 'Changed there'; b.m.set('lamma-myquiz', JSON.stringify(o)); bring(b); assert.equal(b.get('myquiz').list[0].q, 'Changed here', 'but never over what was written here');
  b.m.set('lamma-games', JSON.stringify([game(1, 100), game(2, 200), game(3, 300)])); bring(b); assert.deepEqual(b.get('games').map(g => g.id), ['n-1', 'n-2', 'n-3']);
});
test('someone who already plays version 2 keeps everything of theirs', () => {
  const b = full(), put = (k, v) => b.m.set('gn2-' + k, JSON.stringify(v)); put('me', { id: 'abcdefgh', name: 'Kiko', av: 230 }); put('lang', 'en'); put('games', [game(9, 900)]); put('used', { quiz: [7] }); put('myquiz', { name: 'Kiko', t: 5, list: [{ i: 'a', ...q('Mine', 'A', 'B') }] }); put('fam', 'f00d'.repeat(8)); put('teams', { places: [] });
  bring(b); assert.equal(b.get('me').name, 'Kiko'); assert.equal(b.get('lang'), 'en'); assert.deepEqual(b.get('games').map(g => g.id), ['n-1', 'n-2', 'n-9']); assert.deepEqual(b.get('used'), { quiz: [7], proverb: [2] }); assert.equal(b.get('myquiz').list[0].q, 'Mine'); assert.equal(b.get('fam'), 'f00d'.repeat(8)); assert.equal(b.get('user'), null, 'a sign-in belongs to its family'); assert.deepEqual(b.get('teams'), { places: [] });
});
test('questions of one’s own become a quiz that doesn’t come along by itself', () => {
  const own = [{ q: 'Mine?', o: ['A', 'B', 'C'] }], a = box({ 'lamma-prefs': { L: 0 }, 'lamma-me': { id: 'x', name: 'Rami', av: 3 }, 'lamma-own': own }); bring(a, 'en', 7); assert.equal(a.get('myquiz').list[0].q, 'Mine?'); assert.equal(a.get('myquiz').played, 7); assert.equal(a.get('myquiz').name, 'Rami');
  const b = full(); b.m.set('lamma-own', JSON.stringify(own)); bring(b); assert.equal(b.get('myquiz').list[0].q, 'One?'); assert.equal(b.get('myquiz-old').list[0].q, 'Mine?');
});
test('nothing there, damaged, refused or full: the app opens all the same', () => {
  const none = box(); assert.equal(bring(none), null); assert.equal(none.m.size, 0);
  const bad = box({ 'lamma-prefs': { L: 0 } }); for (const k of ['me', 'games', 'queue', 'used', 'teams', 'myquiz', 'myvotes', 'fquiz', 'own', 'user', 'famok']) for (const v of ['{', 'null', '5', '"x"', '[]', '{}', '[null]', '{"list":[null,5]}', '{"name":{}}']) { bad.m.set('lamma-' + k, v); bring(bad); }
  assert.ok(!bad.get('fam')); assert.equal(bring({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } }), null);
  const small = full(), set = small.setItem; small.setItem = (k, v) => { if (k === 'gn2-myquiz') throw new Error('full'); set(k, v); }; assert.equal(bring(small).all, false); assert.equal(small.get('myquiz'), null); small.setItem = set; bring(small); assert.equal(small.get('myquiz').list.length, 3, 'and it’s tried again next time');
});
test('a version 1 link with only six digits', () => { for (const [a, b] of [['https://x.y/play/#123456', '123456'], ['#123%20456', '123456'], ['#' + encodeURIComponent('١٢٣٤٥٦'), '123456'], ['#123-456', '123456'], ['https://x.y/play/', null], ['#12345', null], ['#1234567', null], ['#write', null], ['#123456.' + 'a'.repeat(43), null], ['#%E0%A4%A', null], ['#family-' + '1'.repeat(32), null]]) assert.equal(readCode(a), b, a); });
test('every old picture with a portrait leads to a real one', () => { for (const n of Object.values(PORTRAIT)) assert.ok(n >= 200 && n < 240); });
