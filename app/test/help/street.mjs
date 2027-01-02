// The friends' Layali on real pages: a group on a phone, going in through the buttons, and a whole round of Letter Rush.
import { FRIENDS } from '../../tools/lib.mjs';
import { until } from '../sim/pages.mjs';
export const KEEP = FRIENDS ? 'gnf-' : 'gn2-', btn = (x, name) => x.p.getByRole('button', { name, exact: true }), sees = (x, t) => x.p.getByText(t, { exact: true }).first().waitFor();
export const kept = (x, k) => x.p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEEP + k), groups = async x => await kept(x, 'groups') ?? [];
export const history = async (x, key) => await kept(x, 'hist-' + (key ?? (await groups(x))[0].key).slice(0, 12)) ?? [];
/** What's on a phone before its page opens. */
export const has = () => FRIENDS ? s => { for (const k in s) if (!localStorage.getItem('gnf-' + k)) localStorage.setItem('gnf-' + k, JSON.stringify(s[k])); } : s => { for (const k in s) if (!localStorage.getItem('gn2-' + k)) localStorage.setItem('gn2-' + k, JSON.stringify(s[k])); };
export const group = (o = {}) => ({ code: '482915', key: 'Ab_-9'.repeat(8) + 'xyz', name: 'Sunday lunch', kind: 'family', badge: 224, houses: ['Our house', 'Grandma’s'], by: 'Karim', t: Date.now() - 6e5, people: [], at: Date.now(), ...o });
export const joined = x => x.p.waitForFunction(() => gn.session.joined && gn.session.S?.grp);
/** One round, straight through: everyone writes, and the first has one word more. `who`: pages. */
export async function round(boss, who) {
  await boss.p.evaluate(() => gn.session.room.start('letters', { rounds: 1, secs: 30, cats: ['name', 'animal', 'food'], only: ['B'] }));
  for (let n = 0; n < 60; n++) {
    const at = await boss.p.evaluate(() => [gn.session.S.phase, gn.session.S.g?.step]); if (at[0] !== 'game') break;
    if (at[1] === 'write') { const tok = await boss.p.evaluate(() => gn.session.S.g.tok); await Promise.all(who.map(x => x.p.waitForFunction(t => gn.session.S?.g?.tok === t, tok))); for (const [i, x] of who.entries()) await x.p.evaluate(i => gn.session.act({ d: { name: 'B' + 'aeiou'[i] + 'sma', animal: 'Bear', food: i ? '' : 'Bread' } }, 'd'), i); await until(() => boss.p.evaluate(n => Object.keys(gn.session.room.G.ans).length >= n, who.length), 'their words'); }
    await boss.p.evaluate(() => gn.session.room.advance()); await boss.p.waitForTimeout(120);
  }
}
