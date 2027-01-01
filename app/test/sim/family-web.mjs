// Scores, photos and the family's key going round a room, with everything that leaves a phone written down and looked through.
import { firebase, KEY, PRINT } from '../help/firebase.mjs';
import { LINK, photo } from '../help/family.mjs';
import { ok, pages, part, until } from './pages.mjs';
await part('family-web', async () => {
  const P = await pages(), F = await firebase(), rest = `&fb=${F.url},${PRINT}`; P.relay.keep = true;
  const fam = x => x.p.evaluate(() => gn.cloud.fam), game = async () => { const n = await P.room(r => r.night.length); await P.room(r => { r.start('count'); for (let i = 0; i < 60 && r.phase === 'game'; i++) { if (r.step === 'ask') r.players.forEach((p, n) => r.act(p.id, r.G.tok ?? r.tok, { g: 5 + n, n: 2 })); if (r.phase === 'game') r.advance(); } }); await until(() => P.room((r, n) => r.night.length > n, n), 'the game to end'); };
  // The master hasn't got the key: someone who comes in has, and after that the whole room does.
  const h = await P.host('Karim', { rest }), a = await P.join('Yara', 'link', { rest }); ok(!await fam(h) && !await fam(a), 'nobody has the key');
  const b = await P.page('Abu Omar', { rest }); await b.p.evaluate(k => gn.cloud.adopt(k), KEY); await b.p.evaluate(([m, w]) => gn.session.join(m, w), [{ id: b.id, name: 'Abu Omar', av: 203 }, P.master.link]); await b.p.waitForFunction(() => gn.session.joined);
  await until(async () => await fam(h) === KEY && await fam(a) === KEY, 'the key to go round'); ok(true, 'one person with the key is enough: everyone in the room has it');
  await game(); await until(() => a.p.evaluate(() => gn.cloud.games.length === 1), 'the scores on a phone'); ok(F.games().length === 0 && !F.log.length, 'nobody is signed in: the scores stay on the phones');
  await a.p.evaluate(() => gn.cloud.signUp('Yara', 201, '1234')); await until(() => F.games().length === 1, 'the first game saved'); await h.p.evaluate(() => gn.cloud.signUp('Karim', 200, '4321')); await game(); await until(() => F.games().length === 2, 'the second'); await until(() => Promise.all([a, h].map(x => x.p.evaluate(() => gn.cloud.waiting === 0))).then(l => l.every(Boolean)), 'both phones to be done');
  const g = F.games(); ok(g.length === 2 && g.every(x => x.p.length === 3 && x.game === 'count' && x.cap === 50), 'each game saved once, by whichever phone was first', JSON.stringify(g[1]).slice(0, 90)); ok(!JSON.stringify([...F.docs]).includes('"ph"'), 'without a word about photos');
  // A trial doesn't count, and neither do pretend players.
  await P.room(r => { r.test = true; }); await game(); await P.room(r => { r.test = false; }); await h.p.evaluate(() => gn.session.pretend(1)); await game(); await h.p.evaluate(() => gn.session.pretend(0)); await game(); await until(() => F.games().length === 3, 'the last one'); await until(() => a.p.evaluate(() => gn.cloud.games.length === 3), 'the same three on the other phones'); ok(F.games().every(g => g.p.length === 3) && F.games().every(g => !/-[23]$/.test(g.id)), 'a trial, and a game with pretend players, are left out');
  // A photo goes to everyone in the room, and a phone that saw it keeps it. Taking it away takes it from them too.
  const pic = (await photo(a.p, 256, 256)).buffer.toString('base64').slice(0, 20000 - 20000 % 4), id = await a.p.evaluate(b => gn.pics.add(b).p, pic); await a.p.evaluate(ph => gn.session.update({ ph }), id);
  await until(() => Promise.all([h, b].map(x => x.p.evaluate(id => !!localStorage['gn2-pic-' + id] && JSON.parse(localStorage['gn2-faces']).yara?.ph === id, id))).then(l => l.every(Boolean)), 'the photo on the other phones'); ok(true, 'a photo reaches the others, who keep it for the rankings');
  await a.p.evaluate(() => gn.session.update({ ph: undefined })); await until(() => Promise.all([h, b].map(x => x.p.evaluate(id => !localStorage['gn2-pic-' + id] && !JSON.parse(localStorage['gn2-faces']).yara?.ph, id))).then(l => l.every(Boolean)), 'the photo to go'); ok(true, 'and lose it when it’s taken away');
  // Everything that went out
  const all = P.relay.seen.map(x => x.topic + '\n' + x.b.toString('latin1')).join('\n'), db = F.log.map(l => decodeURIComponent(l.url) + l.body).join('\n'), bits = pic.slice(3000, 3040);
  ok(P.relay.seen.length > 30 && ![KEY, 'Karim', 'Yara', bits, Buffer.from(KEY).toString('base64').slice(0, 20)].some(x => all.includes(x)), `no key, name or photo can be read on the relay`, P.relay.seen.length + ' messages'); ok(!db.includes(bits) && !/"(1234|4321)"/.test(db), 'no photo or PIN in the database');
  const wrong = P.errors().filter(e => !/\b409\b/.test(e)); ok(!wrong.length, 'no errors', wrong.join(' | ')); await P.close(); F.close();
});
