import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import '../load.mjs';
const had = new Map(); globalThis.localStorage = { getItem: k => had.get(k) ?? null, setItem: (k, v) => had.set(k, v), removeItem: k => had.delete(k), key: i => [...had.keys()][i] ?? null, get length() { return had.size; } };
const { store } = await import('../../src/net/store.web.ts'), G = await import('../../src/net/groups.ts'), H = await import('../../src/net/history.ts'), { readInvite } = await import('../../src/net/invite.ts'), { Room } = await import('../../src/rules/room.js');
const key = 'Ab_-9'.repeat(8) + 'xyz', key2 = 'Zz_-9'.repeat(8) + 'abc', now = Date.now();
const card = (o = {}) => ({ code: '482915', key, name: 'Sunday lunch', kind: 'family', badge: 224, houses: ['Our house', 'بيت تيتا'], by: 'Karim', t: Math.floor(now / 1000) * 1000 - 5000, ...o });
const game = (id, o = {}) => ({ id, night: 'n1', t: now, game: 'letters', cap: 100, p: [{ n: 'Karim', av: 200, s: 50, w: 1, tm: ['Our house', 0] }], ...o });
beforeEach(() => { for (const k of ['groups', 'group', 'last', 'host', 'hist-' + key.slice(0, 12), 'hist-' + key2.slice(0, 12)]) store.set(k, null); });

test('a link carries the whole group, and is an ordinary invite too', () => {
  const g = card(), l = G.linkOf(g); assert.deepEqual(G.readCard(l), g); assert.deepEqual(G.readCard(`Come and play! ${l}\nSee you`), g);
  for (const x of [l, G.linkOf(g, true)]) assert.deepEqual(readInvite(x), { code: g.code, key }); assert.equal(G.readCard(G.linkOf(g, true)), null);
  const big = card({ name: 'م'.repeat(24), houses: Array.from({ length: 6 }, (_, i) => i + 'ب'.repeat(13)), by: 'ك'.repeat(16) }); assert.deepEqual(G.readCard(G.linkOf(big)), big, 'the longest one there can be');
});
test('a broken or made-up card is no card', () => {
  const at = G.linkOf(card()).lastIndexOf('.'), l = G.linkOf(card()).slice(0, at);
  for (const s of ['', '.', '.AAAA', '.bm90IGpzb24', '.W10', '.bnVsbA', '.' + 'A'.repeat(2000)]) assert.equal(G.readCard(l + s), null, s);
  for (const o of [{ code: '12' }, { key: 'x' }, { kind: 'cats' }]) assert.equal(G.cleanCard(card(o)), null);
  const c = G.cleanCard(card({ name: ' a\u202a|\n b ' + 'x'.repeat(90), badge: 'no', houses: ['A', ' a ', '', null, 'B', 'C', 'D', 'E', 'F', 'G'], t: now * 9 })); assert.ok([...c.name].length <= 24 && !/[|\n]/.test(c.name)); assert.equal(c.badge, 224); assert.deepEqual(c.houses, ['A', 'B', 'C', 'D', 'E', 'F']); assert.ok(c.t <= Date.now() + 6e4);
});
test('the newest card wins, and what’s only mine stays', () => {
  G.meet(card(), { mine: 'Our house' }); G.meet(card({ name: 'Older', t: 5 })); assert.equal(G.groupOf(key).name, 'Sunday lunch');
  G.meet(card({ name: 'Newer', houses: ['Our house'], t: now })); const g = G.groupOf(key); assert.equal(g.name, 'Newer'); assert.equal(g.mine, 'Our house'); assert.deepEqual(g.houses, ['Our house']);
  const t = g.t; G.change(key, { name: 'Mine' }); assert.ok(G.groupOf(key).t > t, 'a change here is the newest');
});
test('groups are kept apart, and one can go', () => {
  G.meet(card()); G.meet(card({ key: key2, name: 'The gang', kind: 'friends', houses: [] })); G.choose(key); H.addHistory(G.idOf({ key }), [game('aaa-0')]);
  assert.equal(G.current().name, 'Sunday lunch'); assert.equal(H.historyOf(G.idOf({ key: key2 })).length, 0); G.forget(key); assert.equal(G.groups().length, 1); assert.equal(G.current().name, 'The gang'); assert.equal(H.historyOf(G.idOf({ key })).length, 0);
});
test('just tonight goes after a day and a half, unless it’s kept', () => {
  G.meet(card({ kind: 'tonight' }), { at: now - 30 * 36e5 }); assert.equal(G.groups().length, 1); G.meet(card({ kind: 'tonight' }), { at: now - 40 * 36e5 }); assert.equal(G.groups().length, 0);
  G.meet(card(), { at: now - 400 * 864e5 }); assert.equal(G.groups().length, 1, 'a kept one never goes');
});
test('one person is one id or one name', () => {
  const p = (id, name, t, o) => ({ id, name, av: 200, t, ...o });
  const l = G.together([p('a1', 'Karim', 5, { h: 'Our house' })], [p('b2', 'karim', 9), p('c3', 'Salma', 7), p('c3', 'Salma R', 8), null, { name: 'x' }, p('d', '', 1)]);
  assert.deepEqual(l.map(x => x.name), ['karim', 'Salma R']); assert.equal(l[0].h, 'Our house', 'a new phone keeps the house'); assert.equal(G.together(l, [p('b2', 'Old', 1)]).length, 2, 'older news changes nothing');
  assert.equal(G.together([], Array.from({ length: 80 }, (_, i) => p('i' + i, 'n' + i, i))).length, G.PEOPLE_MOST);
});
test('history: the same game counts once, and nonsense not at all', () => {
  const id = 'abc'; store.set('hist-abc', null); assert.ok(H.addHistory(id, [game('g-1'), game('g-2', { t: now - 9 })])); assert.ok(!H.addHistory(id, [game('g-1')])); assert.deepEqual(H.historyOf(id).map(g => g.id), ['g-2', 'g-1']);
  for (const x of [null, 'x', [null], [{}], [game('<b>')], [game('g-3', { p: [] })], [game('g-4', { p: [{ n: 'x'.repeat(50), av: 1, s: 1 }] })], [game('g-5', { p: [{ n: 'A', av: 1, s: 1e9 }] })]]) assert.ok(!H.addHistory(id, x), JSON.stringify(x)?.slice(0, 60)); store.set('hist-abc', null);
});
test('the group stays with the room, through a refresh and when another phone takes over', () => {
  const r = new Room({ hostId: 'a' }); r.grp = card(); r.join({ id: 'a', name: 'Karim', av: 200 }); assert.deepEqual(r.pub().grp, card()); assert.deepEqual(Room.load(r.dump(), {}).pub().grp, card());
});
