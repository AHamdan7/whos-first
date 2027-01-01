// Guess the Baby in real browsers: photos go in beforehand, nobody can look early, and afterwards none is left on any phone: not the host's, not one that left, not one that closed the page in the middle.
import { babyFile } from '../help/babies.mjs';
import { phone } from '../../tools/browser.mjs';
import { room } from '../help/room.mjs';
import { ok, pages, part, until } from './pages.mjs';
await part('baby', async () => {
  const P = await pages(), R = await room(async (rest, first, arg) => { const x = await phone(P.browser); await x.p.addInitScript(first, arg); await x.p.goto(P.site.url + rest); await x.p.waitForFunction(() => globalThis.gn); P.all.push(x); return x; });
  const h = await R.host('Karim'), a = await R.join('Yara'), b = await R.join('Farah'), c = await R.join('Omar'), all = [h, a, b, c]; for (const x of all) x.id = await x.p.evaluate(() => gn.session.me); P.room = R.run; P.step = (x, s) => x.p.waitForFunction(s => gn.session.S?.g?.step === s, s);
  const ids = new Set(), look = async () => (await R.run(r => r.photos().map(x => x.p))).forEach(p => ids.add(p));       // every photo there has been
  // How many of them a phone still holds, in its memory or in what it keeps
  const left = async x => { await look().catch(() => {}); return x.p.evaluate(l => l.filter(p => gn.pics.get(p) || localStorage['gn2-pic-' + p]).length, [...ids]); }, put = async (x, col) => { await x.p.getByText('Add a baby photo of you', { exact: true }).click(); await x.p.waitForTimeout(600); const [f] = await Promise.all([x.p.waitForEvent('filechooser'), x.p.getByText('From my photos', { exact: true }).click()]); await f.setFiles(await babyFile(x.p, col)); await x.p.getByText('Your baby photo is in', { exact: true }).waitFor(); };
  await put(a, '#b9c7a5'); await put(b, '#d7b7a0'); await put(h, '#a9bccb'); await until(async () => (await Promise.all(all.map(left))).every(n => n === 3), 'all three photos on all four phones', 15000); ok(true, 'the photos reach every phone before the game');
  ok(await c.p.evaluate(() => gn.session.S.baby.pics.every(p => gn.pics.show(p) === undefined || !atob(gn.pics.get(p)).startsWith('\u00FF\u00D8')) && !JSON.stringify(gn.session.S).includes('"pk"')), 'locked until their turn, and nobody is told whose they are');
  await P.room(r => { r.ask('baby', {}); for (const p of r.players) r.say(p.id, true); r.begin(); }); const seen = new Set();
  for (let n = 1; n <= 3; n++) {
    await until(() => P.room(r => r.step === 'ask'), 'photo ' + n); const own = await P.room(r => r.G.list[r.G.round - 1].id); seen.add(own); for (const x of all) if (!x.gone) { await P.step(x, 'ask'); await x.p.waitForFunction(() => { const g = gn.session.S.g; return gn.pics.show(g.p, g.pk)?.startsWith('data:image/jpeg;base64,/9j/'); }); }
    ok((await Promise.all(all.filter(x => !x.gone && x.id !== own).map(x => x.p.evaluate(() => !('own' in gn.session.S.g) && !gn.session.mine?.own)))).every(Boolean) && await all.find(x => x.id === own).p.evaluate(() => gn.session.mine?.own === 1), `photo ${n}: only its owner knows`);
    if (n === 2) { await c.p.goto('about:blank'); c.gone = true; await P.room((r, id) => r.away(id), c.id); }       // closes the page in the middle
    for (const x of all) if (!x.gone) await x.p.evaluate(() => gn.session.act({ c: 0 }, 'c')); await until(() => P.room(r => r.step === 'reveal'), 'the answer'); await P.room(r => r.advance());
  }
  ok(seen.size === 3, 'every photo came once'); await until(() => P.room(r => r.phase !== 'game'), 'the end'); await until(async () => (await Promise.all([h, a, b].map(left))).every(n => n === 0), 'the photos going', 6000); ok(true, 'none is left on the phones that played');
  await c.p.goto(P.site.url + R.at()); await c.p.waitForFunction(() => globalThis.gn); await until(async () => await left(c) === 0, 'the phone that closed the page', 20000); ok(true, 'nor on the one that closed the page, once it’s opened again');
  // Put in, and then the night ends without playing it: nothing stays either
  await until(() => a.p.evaluate(() => gn.session.S.phase !== 'game'), 'the room'); await P.room(r => r.lobby()); await put(a, '#b9c7a5'); await until(async () => await left(b) === 1, 'one more'); await b.p.evaluate(() => gn.session.leave()); ok(await left(b) === 0, 'gone from a phone that leaves'); await h.p.evaluate(() => gn.session.end()); await until(async () => await left(a) === 0 && await left(h) === 0, 'the night’s end'); ok(true, 'and from everyone when the night ends');
  const bad = P.errors().filter(e => !e.includes('Access is denied'));       // said by the empty page that stood in for a closed one
  ok(!bad.length, 'no errors', bad.slice(0, 3).join(' | ')); R.close(); await P.close();
});
