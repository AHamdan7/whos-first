// Sign-in and saved scores, against a stand-in with the same rules as the family's database.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import '../load.mjs';
import { firebase, KEY, PRINT } from '../help/firebase.mjs';
const { idOf, login, printOf, slowly, stretch, tidy } = await import('../../src/net/derive.ts');

const box = () => { const m = new Map(); return { get: k => JSON.parse(m.get(k) ?? 'null'), set: (k, v) => { v === null || v === undefined ? m.delete(k) : m.set(k, JSON.stringify(v)); }, m }; };
const NAMES = ['Yara', '  yara  ', 'YARA', 'Abu  Omar', 'سلمى', ' أم  علي ', 'José', 'Jose\u0301', 'O’Neil', 'Ünal', 'İpek'], PINS = ['0000', '1234', '9071'];

test('a login is exactly what version 1 makes', async () => {
  // Version 1's own file, with the few things of a browser it needs
  const had = new Map(); Object.assign(globalThis, { location: { search: `?fb=${PRINT}`, hostname: 'localhost', hash: '', href: 'http://localhost/' }, localStorage: { getItem: k => had.get(k) ?? null, setItem: (k, v) => had.set(k, v), removeItem: k => had.delete(k) }, addEventListener: () => {}, document: { addEventListener: () => {}, visibilityState: 'visible', documentElement: {} } });
  const { cloud: one } = await import(pathToFileURL(path.resolve(import.meta.dirname, '../../../lamma/js/cloud.js')).href); assert.equal(await one.adopt(KEY), true); assert.equal(one.fam, KEY);
  for (const [i, n] of NAMES.entries()) assert.deepEqual(await login(KEY, n, PINS[i % 3]), await one.ids(n, PINS[i % 3]), n);
  assert.equal(new Set(NAMES.slice(0, 3).map(n => idOf(KEY, n))).size, 1); assert.equal(idOf(KEY, 'José'), idOf(KEY, 'Jose\u0301')); assert.equal(tidy(' Abu   OMAR '), 'abu omar'); assert.equal(printOf(KEY), PRINT);
});
test('an app, which has to work it out by itself, gets the same', async () => { const id = idOf(KEY, 'سلمى'); let free = 0; const w = setInterval(() => free++, 5), a = await slowly('1234', id); clearInterval(w); assert.equal(a, await stretch('1234', id)); assert.equal(a.length, 64); assert.ok(free > 1, 'the screen can still draw meanwhile'); });

globalThis.location = undefined;
const shut = []; 
const { Cloud, whyOf } = await import('../../src/net/cloud.ts');
const phone = F => { const kept = box(), locked = box(), c = new Cloud(F.where, kept, locked); return Object.assign(c, { kept, locked }); }, why = async p => { try { await p; return 'fine'; } catch (e) { return whyOf(e); } };
const game = (id, p, more = {}) => ({ id, night: id.split('-')[0], t: 1000 * +id.split('-')[0].slice(1) + +id.split('-')[1] || 1, game: 'quiz', cap: 100, p, ...more }), until = async f => { for (let i = 0; i < 200; i++) { if (f()) return; await new Promise(r => setTimeout(r, 10)); } assert.fail('never happened: ' + f); };

test('only the family’s own key counts', async () => { const F = await firebase(), c = phone(F); assert.equal(c.fam, null); assert.equal(c.adopt('0'.repeat(32)), false); assert.equal(c.adopt('hello'), false); assert.equal(c.heard('1'.repeat(32)), false); assert.equal(c.fam, null); assert.equal(c.heard(KEY), true); assert.equal(c.fam, KEY); assert.equal(c.heard(KEY), false); assert.equal(F.log.length, 0, 'nothing was sent for it'); F.close(); });
test('signing up, signing in, and what goes wrong', async () => {
  const F = await firebase(), a = phone(F), b = phone(F); a.adopt(KEY); b.adopt(KEY);
  await a.signUp('Yara', 204, '1234'); assert.equal(a.user.name, 'Yara'); assert.deepEqual(await b.people(), [{ name: 'Yara', av: 204 }]); assert.deepEqual(b.known, [{ name: 'Yara', av: 204 }]);
  assert.equal(await why(b.signUp(' yara', 201, '9999')), 'taken'); assert.equal(await why(b.signIn('Yara', 201, '9999')), 'pin'); assert.equal(b.user, null); await b.signIn('YARA ', 201, '1234'); assert.equal(b.user.uid, a.user.uid);
  a.signOut(); assert.equal(a.user, null); F.wrong = 9; assert.equal(await why(a.signIn('Yara', 204, '1234')), 'wait'); F.wrong = 0; F.down = true; assert.equal(await why(a.signIn('Yara', 204, '1234')), 'offline'); F.close();
  assert.ok(!F.log.some(l => /yara|1234/i.test(l.url) || l.url.startsWith('/auth') && /yara|"1234"/i.test(l.body)), 'neither the name nor the PIN is ever sent to sign in');
});
test('scores are saved once, whoever saves them, and wait for a signal', async () => {
  const F = await firebase(), a = phone(F), b = phone(F), g = [game('n1-0', [{ n: 'Yara', av: 204, s: 100, w: 1 }]), game('n1-1', [{ n: 'Yara', av: 204, s: 50 }])];
  a.keep(g, true); assert.equal(a.waiting, 2); assert.equal(F.log.length, 0, 'not signed in: nothing leaves the phone'); assert.equal(a.games.length, 2);
  for (const c of [a, b]) c.adopt(KEY); await a.signUp('Yara', 204, '1234'); await until(() => a.waiting === 0); assert.equal(F.games().length, 2);
  await b.signUp('Omar', 205, '4321'); b.keep(g, true); await until(() => b.waiting === 0); assert.equal(F.games().length, 2);
  F.down = true; a.keep([game('n2-0', [{ n: 'Omar', av: 205, s: 9 }])], true); await until(() => !a.busy); assert.equal(a.waiting, 1); F.down = false; await a.read(); assert.equal(a.waiting, 0); assert.equal(F.games().length, 3);
  await b.read(); assert.deepEqual(b.games.map(x => x.id), ['n1-0', 'n1-1', 'n2-0']); F.down = true; await assert.rejects(b.read()); assert.equal(b.games.length, 3, 'what was read last time stays');
  const c = phone(F); c.keep(g, false); assert.equal(c.waiting, 0); F.close();
});
test('a pass that ran out is renewed once, for everyone asking', async () => { const F = await firebase(); F.short = true; const a = phone(F); a.adopt(KEY); await a.signUp('Yara', 204, '1234'); await a.keepPic('Yara', 207); a.queue([game('n1-0', [{ n: 'Yara', av: 1, s: 1 }])]); await until(() => !a.waiting); assert.equal(F.games().length, 1); assert.ok(F.log.filter(l => l.url.startsWith('/token')).length <= 2); assert.ok(!JSON.stringify([...a.kept.m, ...a.locked.m]).includes('"t')); F.close(); });
test('older database rules: a small number for now, and the real one when they’re changed', async () => { const F = await firebase({ old: true }), a = phone(F); a.adopt(KEY); await a.signUp('Yara', 204, '1234'); assert.deepEqual(await a.people(), [{ name: 'Yara', av: 204 % 15 }]); assert.equal(a.user.av, 204); assert.equal(a.user.late, true); F.old = false; const again = new Cloud(F.where, a.kept, a.locked); await again.flush(); await until(() => !again.user.late); assert.deepEqual(await a.people(), [{ name: 'Yara', av: 204 }]); F.close(); });
test('hundreds of games come in pages', async () => { const F = await firebase(), a = phone(F); F.page = 7; a.adopt(KEY); await a.signUp('Yara', 204, '1234'); for (let i = 0; i < 40; i++) F.docs.set(`${KEY}/games/m-${i}`, { t: { integerValue: '1' }, j: { stringValue: JSON.stringify(game('m-' + i, [{ n: 'Yara', av: 2, s: i }])) } }); F.docs.set(`${KEY}/games/bad`, { j: { stringValue: '{' } }); await a.read(); assert.equal(a.games.length, 40); F.close(); });
test('games from before the family’s key came are saved too, once', async () => { const F = await firebase(), a = phone(F); a.keep([game('n1-1', [])], false); a.adopt(KEY); await a.signUp('Yara', 3, '1234'); a.keep([game('n1-1', []), game('n1-2', [])], true); await until(() => F.games().length === 2); a.keep([game('n1-1', []), game('n1-2', [])], true); assert.equal(a.waiting, 0); F.close(); });
test('the line drops just after signing up: they’re in, and their name is saved before their first score', async () => {
  const F = await firebase(), a = phone(F), real = globalThis.fetch; a.adopt(KEY); globalThis.fetch = (u, o) => String(u).includes('/players/') ? Promise.reject(new TypeError('offline')) : real(u, o);
  try { assert.equal(await why(a.signUp('Yara', 3, '1234')), 'fine'); assert.equal(a.user.name, 'Yara'); } finally { await until(() => !a.busy); globalThis.fetch = real; }
  a.keep([game('n2-1', [])], true); await until(() => F.games().length === 1); assert.ok([...F.docs.keys()].some(k => k.includes('/players/')), 'the profile'); assert.equal(a.user.late, false); F.close();
});
