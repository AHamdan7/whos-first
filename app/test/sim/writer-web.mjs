// A quiz written on one phone, in the real pages: 15 questions and 6 pictures, closed half way, then played by six phones. And how quizzes find their way into a room by themselves.
import { readFileSync } from 'node:fs';
import { photo } from '../help/family.mjs';
import { ok, pages, part, until, wait } from './pages.mjs';
await part('writer-web', async () => {
  const P = await pages(), SECRET = n => `Zanzibar${n}`; P.relay.keep = true;
  const list = x => x.p.evaluate(() => JSON.parse(localStorage['gn2-myquiz'] ?? 'null')?.list ?? []), at = (x, s) => x.p.getByLabel(s, { exact: true }), tap = (x, s) => x.p.getByRole('button', { name: s, exact: true }).or(x.p.getByText(s, { exact: true })).last().click();
  // Written, one after another, with a picture on every other one
  const w = await P.page('Farah', { first: () => { localStorage['gn2-lang'] ??= '"en"'; } }); await w.p.goto(P.at('#write')); await w.p.reload(); await at(w, 'Your name').fill('Farah'); const t0 = Date.now();
  const write = async n => {
    await at(w, 'Your question').fill(`Question number ${n}?`); await at(w, 'The right answer').fill(SECRET(n)); await at(w, 'A wrong answer').fill('Wrong'); await at(w, 'Another, if you like').first().fill('Very wrong');
    if (n % 2 && n < 12) { const [c] = await Promise.all([w.p.waitForEvent('filechooser'), w.p.getByRole('button', { name: 'Picture', exact: true }).click()]); await c.setFiles(await photo(w.p)); await w.p.getByText('Change it', { exact: true }).or(w.p.getByText('Starts blurry', { exact: true })).first().waitFor(); }
  };
  for (let n = 1; n <= 15; n++) {
    await write(n); if (n === 8) { await P.drop(w, .5); await w.p.close(); w.p = await w.p.context().newPage(); await w.p.goto(P.at('#write')); await w.p.getByText('8 questions ready', { exact: true }).waitFor(); const l = await list(w); ok(l.length === 8 && l[7].o[0] === SECRET(8) && l.filter(q => q.p).length === 4, 'the page closed after 8: nothing is lost, pictures too'); await w.p.getByRole('button', { name: /^Question 8/ }).click(); }
    if (n < 15) { await wait(300); await tap(w, 'Add a question'); await w.p.waitForFunction(n => JSON.parse(localStorage['gn2-myquiz']).list.length === n, n + 1).catch(() => {}); await wait(120); }
  }
  const all = await list(w), pics = all.filter(q => q.p); ok(all.length === 15 && pics.length === 6 && new Set(pics.map(q => q.p)).size === 6, '15 questions and 6 pictures', `${Math.round((Date.now() - t0) / 1000)} s by machine`); const kb = await w.p.evaluate(ids => Math.round(ids.reduce((a, i) => a + localStorage['gn2-pic-' + i].length, 0) * .75 / 1024), pics.map(q => q.p)); ok(kb < 6 * 64, 'six pictures are small', kb + ' KB');
  // As a file, opened by another host
  await wait(450); await tap(w, 'Send it'); const [down] = await Promise.all([w.p.waitForEvent('download'), w.p.getByText('Send the file', { exact: true }).click()]), file = readFileSync(await down.path());
  // Into a room by itself: the writer only joins
  const h = await P.host('Karim'), others = []; for (const n of ['Yara', 'Noor', 'Salma', 'Ziad']) others.push(await P.join(n)); await w.p.evaluate(([m, l]) => gn.session.join(m, l), [{ id: w.id, name: 'Farah', av: 205 }, P.master.link]);
  await until(() => P.room(r => r.pub().quiz?.n === 15), 'the quiz arriving by itself'); await until(() => P.room(r => r.pub().quiz.have === 6), 'its pictures', 20000); ok(true, 'the one who wrote it joins, and it’s there with its pictures'); const six = [h, w, ...others];
  ok(!await h.p.evaluate(s => JSON.stringify(gn.session.S).includes(s), 'Zanzibar') && !(await h.p.locator('#root').innerText()).includes('Question number'), 'whoever is hosting sees how many, and not what');
  // Somebody else wrote one too: it waits its turn
  await others[0].p.evaluate(() => { localStorage['gn2-myquiz'] = JSON.stringify({ name: 'Yara', t: Date.now(), list: [{ i: 'a', q: 'Mine?', o: ['yes', 'no', '', ''] }] }); }); await wait(2600); ok(await P.room(r => r.pub().quiz.name === 'Farah'), 'a second quiz waits for the first to be played');
  // Played by all six
  await P.room(r => r.start('family', { read: 1, secs: 10, gap: 0 })); await P.room(r => r.advance()); let wrong = 0, seen = 0, sat = true;
  for (let n = 1; n <= 15; n++) {
    await until(() => P.room(r => r.step === 'ask'), 'the answers', 5000); await Promise.all(six.map(x => x.p.waitForFunction(n => gn.session.S?.g?.step === 'ask' && gn.session.S.g.round === n, n)));
    if (all[n - 1].p) seen += (await Promise.all(six.map(x => x.p.waitForFunction(i => gn.pics.get(i), all[n - 1].p, { timeout: 15000 }).then(() => 1, () => 0)))).reduce((a, b) => a + b, 0);
    const c = await P.room(r => r.G.c), sends = six.filter(x => x !== w); for (const [i, x] of sends.entries()) await x.p.evaluate(c => gn.session.act({ c, ms: 900 }, 'pick'), i ? c : (c + 1) % 3);
    await until(() => P.room(r => Object.keys(r.G.pick).length === 5), 'every answer', 8000); sat &&= await P.room((r, id) => r.G.sit.includes(id) && !r.G.pts[id], w.id); await P.room(r => r.advance()); wrong += await P.room((r, ids) => ids.filter((id, i) => !!i !== r.G.right.includes(id)).length + (r.G.right.length !== ids.length - 1 ? 1 : 0), sends.map(x => x.id)); await P.room(r => r.advance());
  }
  await until(() => P.room(r => r.phase !== 'game'), 'the results'); ok(!wrong, '15 questions, 6 phones: every answer right'); ok(seen === 36, 'all six saw all six pictures', String(seen)); ok(sat, 'the one who wrote it sat out');
  // Afterwards
  await until(() => w.p.evaluate(() => !!JSON.parse(localStorage['gn2-myquiz']).played), 'the writer’s phone to know it was played'); await until(() => P.room(r => r.pub().quiz?.name === 'Yara'), 'the second quiz, now that the first was played'); ok(true, 'it’s marked as played, and the next one comes'); await wait(2500); ok(await P.room(r => r.pub().quiz.name === 'Yara'), 'the played one doesn’t come back');
  // The file, on a phone that wasn't there
  const k = await P.page('Abu Omar'); const r = await k.p.evaluate(async t => { gn.session.create({ id: 'k1', name: 'Abu Omar', av: 201 }); return null; }); await k.p.getByText('Choose a game', { exact: true }).first().waitFor().catch(() => {});
  await wait(300); const opened = await k.p.evaluate(t => { const d = JSON.parse(t); for (const [id, c] of Object.entries(d.pics)) gn.pics.put(id, c, true); gn.session.useSent(d.quiz, false); }, file.toString()).then(() => k.p.waitForFunction(() => gn.session.S.quiz.have === 6, null, { timeout: 4000 }).catch(() => {})).then(() => k.p.evaluate(() => [gn.session.S.quiz.n, gn.session.S.quiz.have, gn.session.S.quiz.name])); ok(opened.join() === '15,6,Farah', 'the same quiz from the file', opened.join());
  const out = P.relay.seen.map(x => x.topic + x.b.toString('latin1')).join('\n'); ok(!/Zanzibar|Question number|Farah/.test(out), 'nothing of it can be read on the relay'); const e = P.errors(); ok(!e.length, 'no errors', e.join(' | ')); await P.close();
});
