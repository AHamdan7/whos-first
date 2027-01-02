// The friends' Layali: the other ways in. Just tonight, then kept; by the six digits; a family room that isn't for here; a house that's taken away; two groups kept apart.
import { phone } from '../../tools/browser.mjs';
import { ok, pages, part, until } from './pages.mjs';
import { btn, group, groups, has, history, joined, kept, round, sees } from '../help/street.mjs';
await part('friends-doors', async () => {
  const P = await pages(), me = (id, name) => ({ id, name, av: 205 });
  const open = async (name, store, rest = '') => { const one = await phone(P.browser, {}), x = { ...one, name }; P.all.push(x); x.p.setDefaultTimeout(12000); if (store) await x.p.addInitScript(has(), store); await x.p.goto(P.at(rest)); await x.p.waitForFunction(() => globalThis.gn); return x; };
  const byCode = async (x, code) => { await btn(x, 'I have a link or a code').click(); await x.p.getByRole('textbox').fill(code); };
  await Promise.all([(async () => {       // just tonight, by the digits, then kept by a guest
    const a = await open('Karim', { me: me('w1', 'Karim') }), b = await open('Salma', { me: me('w2', 'Salma') }); await btn(a, 'Just play tonight').click(); await btn(a, 'Open the street').click(); await joined(a); ok(true, 'just tonight: two taps');
    await byCode(b, await a.p.evaluate(() => gn.session.code)); await btn(b, 'Come in').click(); await joined(b); ok(true, 'in by the six digits'); await round(a, [a, b]); await a.p.evaluate(() => gn.session.room.finish()); await sees(b, 'Good night? Keep this group');
    await btn(b, 'Keep it').click(); await btn(b, 'Thursday night').click(); await btn(b, 'Keep it').last().click(); await until(async () => (await groups(a))[0].name === 'Thursday night' && (await groups(a))[0].kind === 'friends', 'the name'); ok(true, 'kept by one, and it has its name on both');
    await a.p.evaluate(() => gn.session.end()); await a.p.goto(P.at()); await sees(a, 'Thursday night'); await btn(a, 'Scores and history').click(); await sees(a, 'Game nights'); ok(await a.p.getByText('Karim won', { exact: false }).count() === 1, 'and the evening is in its history');
  })(), (async () => {       // rooms of the family's Layali are on the same lines
    const a = await open('Huda', { me: me('w5', 'Huda') }), b = await open('Rami', { me: me('w6', 'Rami') }); await a.p.evaluate(m => gn.session.create(m), me('w5', 'Huda')); await byCode(b, await a.p.evaluate(() => gn.session.code)); await sees(b, 'No room with that code'); ok(true, 'a family room isn’t for here');
  })(), (async () => {       // two groups, and a house that goes
    const g = group({ own: 1, mine: 'Our house', code: '777111' }), h = group({ key: 'Zz_-9'.repeat(8) + 'abc', code: '482000', name: 'The old gang', kind: 'friends', houses: [], at: 5 }), shared = { ...g, own: undefined, mine: 'Grandma’s' };
    const a = await open('Omar', { me: me('w3', 'Omar'), groups: [g, h], group: g.key }), b = await open('Lina', { me: me('w4', 'Lina'), groups: [shared, { ...h, mine: undefined }], group: g.key });
    await btn(a, 'Play tonight').click(); await joined(a); await sees(b, 'Omar has started. Come in!'); ok(true, 'her first page says he has started'); await btn(b, 'Come in').click(); await joined(b); await until(() => a.p.evaluate(() => gn.session.S.players.find(p => p.name === 'Lina')?.team === 'grandma’s|1'), 'her house'); ok(true, 'one tap, and in her own house');
    await round(a, [a, b]); await a.p.evaluate(() => gn.session.room.lobby()); await a.p.getByRole('button', { name: 'Menu' }).click(); await a.p.getByText('The group and its houses', { exact: true }).click(); await btn(a, 'Grandma’s').click(); await a.p.waitForTimeout(350); await btn(a, 'Save').click(); await sees(b, 'Tap your house'); ok((await groups(b))[0].houses.length === 1 && !(await groups(b)).find(x => x.key === g.key).mine, 'a house that’s gone stays gone, and she’s asked again');
    await b.p.getByRole('button', { name: /^Our house/ }).last().click(); await until(() => a.p.evaluate(() => gn.session.S.players.every(p => p.team === 'our house|1')), 'her new house'); ok(true, 'tap another, and she’s in it');
    ok((await history(a, g.key)).length === 1 && (await history(a, h.key)).length === 0, 'each group has its own history'); await a.p.evaluate(() => gn.session.end()); await a.p.goto(P.at()); await btn(a, 'The old gang').click(); await a.p.waitForTimeout(300); await btn(a, 'Scores and history').click(); await sees(a, 'No scores yet'); ok(true, 'and the other has none');
    await a.p.getByRole('radio', { name: 'The group' }).click(); await a.p.getByText('Take it off this phone', { exact: true }).click(); await btn(a, 'Take it off this phone').last().click(); await until(async () => (await groups(a)).length === 1, 'it going'); ok((await kept(a, 'groups'))[0].name === 'Sunday lunch', 'a group can go from one phone');
  })()]);
  ok(!P.errors().length, 'no errors', P.errors().join(' | ').slice(0, 400)); await P.close();
});
