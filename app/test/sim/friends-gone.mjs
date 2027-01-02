// The friends' Layali when the phone that started it dies for good: somebody else's carries on, in the same group, and the street stays the same.
import { phone } from '../../tools/browser.mjs';
import { ok, pages, part, until } from './pages.mjs';
import { btn, group, groups, has, history, joined, round, sees } from '../help/street.mjs';
await part('friends-gone', async () => {
  const P = await pages(), g = group(), open = async (name, id, mine, own, g) => { const one = await phone(P.browser, {}), x = { ...one, name }; P.all.push(x); x.p.setDefaultTimeout(12000); await x.p.addInitScript(has(), { me: { id, name, av: 203 }, groups: [{ ...g, mine, ...(own && { own: 1 }) }], group: g.key }); await x.p.goto(P.at()); await x.p.waitForFunction(() => globalThis.gn); return x; };
  const start = async g => { const me = [await open('Karim', 'w1', 'Our house', 1, g), await open('Salma', 'w2', 'Grandma’s', 0, g), await open('Omar', 'w3', 'Grandma’s', 0, g)], [a, b, c] = me; await btn(a, 'Play tonight').click(); await joined(a); for (const x of [b, c]) { await btn(x, 'Come in').click(); await joined(x); } return me; };
  const dies = async x => { await x.close(); P.all.splice(P.all.indexOf(x), 1); return Date.now(); }, boss = async l => (await Promise.all(l.map(x => x.p.evaluate(() => gn.session.isMaster)))).indexOf(true);
  const same = (x, g) => x.p.evaluate(k => gn.session.S.grp?.key === k && gn.session.S.grp.name === 'Sunday lunch' && gn.session.S.teams.length === 2, g.key);
  await Promise.all([(async () => {       // in the middle of a game: by itself
    const [a, b, c] = await start(g), two = [b, c]; await round(a, [a, b, c]); await until(async () => (await history(b)).length === 1, 'the first game'); await a.p.evaluate(() => { gn.session.room.start('letters', { rounds: 1, secs: 90, cats: ['name', 'animal', 'food'], only: ['B'] }); gn.session.room.advance(); gn.session.room.advance(); }); await a.p.waitForTimeout(4000);
    const t = await dies(a); await until(async () => await boss(two) >= 0, 'somebody carrying on', 30000); const n = two[await boss(two)]; ok(await same(n, g) && await n.p.evaluate(() => gn.session.S.phase === 'game'), 'in a game somebody carries on by itself, in the same group', `after ${Math.round((Date.now() - t) / 1000)} s`);
    await n.p.evaluate(() => gn.session.room.lobby()); await round(n, two); await until(async () => (await Promise.all(two.map(x => history(x)))).every(l => l.length === 2), 'the next game'); ok(true, 'and the next game counts');
    const d = await open('Karim', 'w1', 'Our house', 1, g); await btn(d, 'Come in').click(); await joined(d); await until(async () => (await history(d)).length === 2, 'what was missed', 12000); ok((await groups(d))[0].people.length === 3, 'whoever started it comes back to the same street, with what was missed');
  })(), (async () => {       // while waiting in the street: a button, after a while
    const h = { ...g, key: 'Zz_-9'.repeat(8) + 'abc', code: '111222' }, [a, b, c] = await start(h), two = [b, c]; await b.p.waitForTimeout(1500); await dies(a); const run = btn(b, 'Run it from here'); await run.waitFor({ timeout: 55000 }); await run.click(); await until(async () => await boss(two) === 0, 'the button working'); ok(await same(b, h), 'in the street there’s a button for it, and it’s the same group'); await until(() => c.p.evaluate(() => gn.session.S.host === 'w2'), 'the others'); ok(true, 'and the others follow');
  })()]);
  ok(!P.errors().length, 'no errors', P.errors().join(' | ').slice(0, 300)); await P.close();
});
