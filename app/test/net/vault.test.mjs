// Groups counted from any room, the safe copies in the stand-in database, and a phone that lost everything.
import assert from 'node:assert/strict';
import { test, beforeEach } from 'node:test';
import '../load.mjs';
import { firebase, KEY } from '../help/firebase.mjs';
const had = new Map(); globalThis.localStorage = { getItem: k => had.get(k) ?? null, setItem: (k, v) => had.set(k, v), removeItem: k => had.delete(k), key: i => [...had.keys()][i] ?? null, get length() { return had.size; } };
const { store } = await import('../../src/net/store.web.ts'), G = await import('../../src/net/groups.ts'), H = await import('../../src/net/history.ts'), M = await import('../../src/net/me.ts'), { Cloud, cloud } = await import('../../src/net/cloud.ts'), { Vault } = await import('../../src/net/vault.ts'), { countFor } = await import('../../src/net/groupsync.ts'), T = await import('../../src/net/tally.ts'), { proofOf } = await import('../../src/net/derive.ts');
const k1 = 'Ab_-9'.repeat(8) + 'xyz', k2 = 'Zz_-9'.repeat(8) + 'abc', now = Date.now(), id1 = k1.slice(0, 12), id2 = k2.slice(0, 12);
const card = (o = {}) => ({ code: '482915', key: k1, name: 'Sunday lunch', kind: 'family', badge: 224, houses: ['Our house'], by: 'Karim', t: now - 5000, ...o }), who = (id, name) => ({ id, name, av: 201, t: now });
const game = (id, p, o = {}) => ({ id, night: id.split('-')[0], t: now - 9e6 + +id.split('-')[1], game: 'letters', cap: 100, p: p.map(([n, s, w]) => ({ n, av: 201, s, ...(w ? { w: 1 } : {}) })), ...o });
const wipe = () => { for (const k of [...had.keys()]) store.set(k.replace(/^gn2-/, ''), null); M.setMe({ id: 'me1', name: 'Karim', av: 201, ph: undefined }); };
beforeEach(wipe);
/** An evening as a phone sees it. */
const evening = (people, games) => ({ nightId: 'nn', started: now, players: people.map(([id, name]) => ({ id, name, av: 201, on: true, pts: 0 })), night: games.map(gain => ({ id: 'letters', cap: 100, t: now, gain, win: [Object.entries(gain).sort((a, b) => b[1] - a[1])[0][0]] })) });

test('a game counts for a group as soon as two of its people played, with only their points', () => {
  G.meet(card(), { people: [who('me1', 'Karim'), who('b', 'Salma')] }); G.meet(card({ key: k2, name: 'The gang', kind: 'friends' }), { people: [who('me1', 'Karim'), who('z', 'Nobody')] });
  const S = evening([['me1', 'Karim'], ['b', 'Salma'], ['x', 'Stranger'], ['bot-1', 'Teta']], [{ me1: 10, b: 20, x: 90, 'bot-1': 99 }, { me1: 5, x: 50 }]), c = countFor(S, 'another room', 'me1');
  assert.equal(c.all.length, 2); assert.deepEqual(c.of.map(x => x.g.name), ['Sunday lunch']); assert.equal(c.of[0].list.length, 1); assert.deepEqual(c.of[0].list[0].p.map(p => p.n), ['Karim', 'Salma']);
  const own = countFor(S, k1, 'me1').of.find(x => x.g.key === k1); assert.deepEqual(own.list.map(x => x.p.length), [3, 2], 'in its own room everybody counts, but never a pretend player');
});
test('a card can’t pretend to be the family’s', () => { const good = card({ f: proofOf(KEY, k1) }); assert.equal(G.readCard(G.linkOf(good)).f, good.f); assert.notEqual(proofOf(KEY, k2), good.f); assert.equal(G.cleanCard(card({ f: 'yes' })).f, undefined); G.meet(good); G.meet(card({ t: now })); assert.equal(G.groupOf(k1).f, good.f, 'an older app that forgets the mark can’t take it off'); });
test('a new name keeps its old scores, on every phone', () => {
  const l = G.together([who('a', 'Sam')], [{ ...who('a', 'Samira'), t: now + 5 }]); assert.deepEqual(l[0].was, ['Sam']); const g = [game('n1-1', [['Sam', 5], ['Omar', 3]])];
  assert.equal(T.renamed(g, l)[0].p[0].n, 'Samira'); assert.equal(T.renamed(g, [...l, who('c', 'Sam')])[0].p[0].n, 'Sam', 'unless somebody else has that name now');
});
test('everything: each game once, and somebody with the same name in another group is somebody else', () => {
  G.meet(card(), { people: [who('me1', 'Karim'), who('b', 'Salma')] }); G.meet(card({ key: k2, name: 'The gang', kind: 'friends' }), { people: [who('me1', 'Karim'), who('q', 'Salma')] });
  H.addHistory(id1, [game('n1-1', [['Karim', 5], ['Salma', 3]]), game('n1-2', [['Salma', 5], ['Omar', 3]])]); H.addHistory(id2, [game('n1-1', [['Karim', 5], ['Salma', 3], ['Omar', 1]]), game('n2-1', [['Karim', 7, 1], ['Salma', 1]])]);
  const a = T.tally('all'); assert.deepEqual(a.games.map(x => x.id), ['n1-1', 'n2-1'], 'only what I played'); assert.equal(a.games[0].p.length, 3, 'the copy that knows most'); assert.equal(a.games[1].p[1].n, 'Salma (The gang)'); assert.equal(a.at.get('n2').name, 'The gang'); assert.equal(T.tally(id1).games.length, 2);
});
test('leaving a group keeps my own points, and nobody else’s', () => {
  G.meet(card(), { people: [who('me1', 'Karim')] }); H.addHistory(id1, [game('n1-1', [['Karim', 5, 1], ['Salma', 3]]), game('n1-2', [['Salma', 5]])]); T.leaveGroup(k1); assert.equal(G.groups().length, 0);
  const g = T.tally('all').games; assert.equal(g.length, 1); assert.deepEqual(g[0].p.map(p => p.n), ['Karim']);
});

const phone = F => { const c = new Cloud(F.where, store, store); return { c, v: new Vault(c) }; };
test('signing in on a new phone brings back every group, its games and its people', async () => {
  const F = await firebase(); { const { c, v } = phone(F); c.adopt(KEY); await c.signUp('Karim', 201, '1234');
    G.meet(card(), { mine: 'Our house', people: [who('me1', 'Karim'), who('b', 'Salma')] }); G.meet(card({ key: k2, name: 'The gang', kind: 'friends' }), { people: [who('me1', 'Karim'), who('q', 'Rami')] }); G.meet(card({ key: k1.replace('A', 'B'), name: 'Only tonight', kind: 'tonight' }));
    H.addHistory(id1, [game('n1-1', [['Karim', 5], ['Salma', 3]])]); H.addHistory(id2, [game('n2-1', [['Karim', 5], ['Rami', 3]])]); H.addHistory(H.MINE, [game('n3-1', [['Karim', 9]])]);
    assert.equal(v.state(), 'wait'); await v.sync(); assert.equal(v.state(), 'safe'); const n = F.docs.size; await v.sync(true); assert.equal(F.docs.size, n, 'nothing twice'); }
  const out = JSON.stringify([...F.docs]) + F.log.map(l => l.url).join(); for (const w of ['Salma', 'Rami', 'Sunday', 'gang', k1, k2, 'letters']) assert.ok(!out.includes(w), `“${w}” can’t be read in the database`); assert.ok(!out.includes('tonight'));
  wipe(); const { c, v } = phone(F); c.adopt(KEY); await c.signIn('Karim', 201, '1234'); await v.sync(); assert.deepEqual(G.groups().map(g => g.name).sort(), ['Sunday lunch', 'The gang']); assert.equal(G.groupOf(k1).mine, 'Our house'); assert.equal(G.groupOf(k2).people.length, 2); assert.equal(H.historyOf(id1).length, 1); assert.equal(H.historyOf(id2).length, 1); assert.equal(H.historyOf(H.MINE).length, 1); assert.equal(v.state(), 'safe');
  T.leaveGroup(k2); await v.sync(); wipe(); const z = phone(F); z.c.adopt(KEY); await z.c.signIn('Karim', 201, '1234'); await z.v.sync(); assert.deepEqual(G.groups().map(g => g.name), ['Sunday lunch'], 'a group I left stays left'); assert.equal(H.historyOf(H.MINE).length, 2, 'with my own points still there'); F.close();
});
test('a friend without a sign-in reads the copies with the group’s link alone, and can’t be given the family’s scores', async () => {
  const F = await firebase(); { const { c, v } = phone(F); c.adopt(KEY); await c.signUp('Karim', 201, '1234'); G.meet(card(), { people: [who('me1', 'Karim'), who('b', 'Salma')] }); H.addHistory(id1, [game('n1-1', [['Karim', 5], ['Salma', 3]])]); await v.sync(); }
  wipe(); G.meet(card()); const { c, v } = phone(F); assert.equal(v.state(G.groupOf(k1)), 'phones'); await v.sync(); assert.equal(H.historyOf(id1).length, 1); assert.equal(G.groupOf(k1).people.length, 2); assert.equal(c.fam, null); F.close();
});
test('the family’s own group saves where the family’s scores have always been', async () => {
  const F = await firebase(), { c, v } = phone(F); c.adopt(KEY); await c.signUp('Karim', 201, '1234'); G.meet(card({ f: proofOf(KEY, k1) }), { people: [who('me1', 'Karim'), who('b', 'Salma')] }); H.addHistory(id1, [game('n1-1', [['Karim', 5], ['Salma', 3]])]);
  await v.sync(); for (let i = 0; i < 50 && c.waiting; i++) await new Promise(r => setTimeout(r, 10)); assert.equal(F.games().length, 1); await v.sync(true); await v.sync(true); assert.equal(F.games().length, 1); assert.equal(v.state(), 'safe'); F.close();
});
test('no line, or somebody who signed in long ago: it waits, and says so', async () => {
  const F = await firebase(), { c, v } = phone(F); c.adopt(KEY); await c.signUp('Karim', 201, '1234'); G.meet(card(), { people: [who('me1', 'Karim'), who('b', 'Salma')] }); H.addHistory(id1, [game('n1-1', [['Karim', 5], ['Salma', 3]])]); F.down = true; await v.sync(); assert.ok(v.off); assert.equal(v.state(), 'wait'); F.down = false; await v.sync(); assert.equal(v.state(), 'safe'); assert.ok(!v.off);
  store.set('own', null); assert.equal(v.state(), 'pin'); await c.signIn('Karim', 201, '1234'); assert.notEqual(v.state(), 'pin'); c.signOut(); assert.equal(v.state(), 'sign'); assert.equal(c.own, null); F.close();
});
void cloud;
