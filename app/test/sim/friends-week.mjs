// The friends' Layali, week after week: a round, everyone home, two people starting at once, a phone that lost everything, and a new house.
import { ok, pages, part, until, wait } from './pages.mjs';
import { btn, group, groups, has, history, joined, round, sees } from '../help/street.mjs';
await part('friends-week', async () => {
  const P = await pages(), g = group(), me = (id, name) => ({ id, name, av: 201 });
  const open = async (name, store, rest = '') => { const { phone } = await import('../../tools/browser.mjs'), one = await phone(P.browser, {}), x = { ...one, name }; P.all.push(x); x.p.setDefaultTimeout(12000); if (store) await x.p.addInitScript(has(), store); await x.p.goto(P.at(rest)); await x.p.waitForFunction(() => globalThis.gn); return x; };
  const asked = []; 
  const a = await open('Karim', { me: me('w1', 'Karim'), groups: [{ ...g, own: 1, mine: 'Our house' }], group: g.key }); a.p.on('request', r => asked.push(r.url()));
  await sees(a, 'Nobody’s started yet'); ok(true, 'the street is on the first page');
  await btn(a, 'Play tonight').click(); await joined(a); ok(await a.p.evaluate(() => gn.session.isMaster), 'nobody there, so the evening starts here');
  const link = await a.p.evaluate(() => gn.session.link), hash = link.slice(link.indexOf('#'));
  const b = await open('Salma', { me: me('w2', 'Salma') }, hash); await sees(b, 'Which house are you in?'); await b.p.getByRole('button', { name: /^Grandma’s/ }).click(); await joined(b); ok(true, 'by the link: tap the house, and in');
  await until(async () => (await a.p.evaluate(() => gn.session.S.players.find(p => p.name === 'Salma')?.team)) === 'grandma’s|1', 'her house'); ok(true, 'and she’s in it');
  await round(a, [a, b]); ok(await a.p.evaluate(() => gn.session.S.phase) === 'board', 'a whole round');
  await until(async () => (await history(a)).length === 1 && (await history(b)).length === 1, 'the history'); ok(true, 'both phones kept it');
  await sees(a, 'Houses tonight'); ok(!(await a.p.getByText('All games').count()), 'only one game: nothing to choose'); ok(await btn(a, 'Play again').count() === 1, 'and “Play again” is the thing to do');
  // A refresh in the middle, on the phone that runs it.
  await a.p.reload(); await joined(a); ok(await a.p.evaluate(() => gn.session.isMaster && gn.session.S.players.length === 2), 'a refresh comes back to the same room');
  await a.p.evaluate(() => gn.session.end()); await a.p.goto(P.at()); await b.p.goto(P.at()); await Promise.all([sees(a, 'Nobody’s started yet'), sees(b, 'Nobody’s started yet')]); ok(true, 'home again: nobody’s there');
  // Next week both start it at the same moment.
  await b.p.waitForFunction(() => globalThis.gn?.session.lines.up > 0); await Promise.all([btn(a, 'Play tonight').click(), btn(b, 'Start it without waiting').click()]);
  await joined(a); await joined(b); await until(async () => { const [x, y] = await Promise.all([a, b].map(x => x.p.evaluate(() => [gn.session.S.host, gn.session.S.players.length, gn.session.isMaster]))); return x[0] === y[0] && x[1] === 2 && y[1] === 2 && x[2] !== y[2]; }, 'one room', 20000); ok(true, 'two who start at once end up in one room');
  const boss = await a.p.evaluate(() => gn.session.isMaster) ? a : b, other = boss === a ? b : a;
  // A phone that has never been here gets the scores and the people.
  const c = await open('Omar', { me: me('w3', 'Omar') }, hash); await sees(c, 'Which house are you in?'); await btn(c, 'My house isn’t here').click(); await c.p.getByRole('textbox').fill('Upstairs'); await btn(c, 'Next').last().click(); await joined(c);
  await until(async () => (await groups(a))[0].houses.includes('Upstairs') && (await groups(b))[0].houses.includes('Upstairs'), 'the new house'); ok(true, 'a new house is on everyone’s street');
  await until(async () => (await history(c)).length === 1, 'the history on a new phone', 12000); ok(true, 'and a new phone gets the history');
  await until(async () => (await groups(c))[0].people.length === 3, 'the people'); ok(true, 'and everyone in it');
  // A phone that lost everything.
  await other.p.evaluate(() => gn.session.leave()); await other.close(); const old = await open(other.name, null, hash), all3 = [boss, old, c]; await sees(old, 'Which house are you in?'); await old.p.getByRole('button', { name: /^Grandma’s/ }).click(); await sees(old, 'Who are you?'); await old.p.getByRole('textbox').fill(other.name); await old.p.waitForTimeout(350); await btn(old, 'Come in').click(); await joined(old);
  await until(async () => (await history(old, g.key)).length === 1, 'the history again', 12000); ok(true, 'a phone that lost everything gets it all back from the link');
  await round(boss, all3); await until(async () => (await Promise.all(all3.map(x => history(x, g.key)))).every(l => l.length === 2), 'the second evening'); ok(true, 'two evenings on all three phones');
  const names = await c.p.evaluate(() => Object.keys(localStorage)); ok(names.every(n => n.startsWith('gnf-')), 'nothing kept under the family’s names', names.filter(n => !n.startsWith('gnf-')).join());
  ok(!asked.some(u => /googleapis|firebase/.test(u)), 'nothing asked of any database'); ok(!P.errors().length, 'no errors', P.errors().join(' | ').slice(0, 400)); await P.close();
});
