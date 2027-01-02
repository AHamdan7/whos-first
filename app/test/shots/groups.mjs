// Groups in the full Layali: the first page with none and with two, starting one a step at a time, the street lobby with every game, the link, coming in by it, and the houses after a game that isn't Letter Rush.
import { btn, NAMES, room, sees } from '../help/room.mjs';
const T = { en: { host: 'Host a night', go: 'Play tonight', h: ['Our house', 'Grandma’s', 'The cousins', 'Upstairs'], name: 'Sunday lunch', fam: /^Family/, next: 'Next', nm: 'Name', start: 'Start the group', later: 'Thursday night', who: 'Which house are you in?', on: /^Karim has started/ },
  ar: { host: 'استضف ليلة ألعاب', go: 'لنلعب الليلة', h: ['بيتنا', 'بيت تيتا', 'أولاد العم', 'فوق'], name: 'غداء الأحد', fam: /^العائلة/, next: 'التالي', nm: 'الاسم', start: 'أنشئ المجموعة', later: 'سهرة الخميس', who: 'في أي بيت أنت؟', on: /^بدأت الليلة عند/ } };
export default async function ({ open, ok, width, dark }) {
  const L = width === 390 && !dark || width === 320 && dark ? 'ar' : 'en', t = T[L], R = await room(open), still = (x, ms = 600) => x.p.waitForTimeout(ms), key = 'Ab_-9'.repeat(8) + 'xyz', big = width === 320 && dark ? 1 : 0;
  const people = NAMES.slice(0, 9).map((name, i) => ({ id: i ? 'c' + (i - 1) : 'w001', name, av: 200 + i, h: t.h[i % 4], t: Date.now() - 6e8 })), g = { code: '482915', key, name: t.name, kind: 'family', badge: 216, houses: t.h, by: 'Karim', t: 5, people, at: Date.now(), mine: t.h[0], own: 1 };
  const more = { 'gn2-groups': [g, { ...g, key: 'Zz_-9'.repeat(8) + 'abc', code: '111222', name: t.later, kind: 'friends', houses: [], badge: 219, at: 4, people: people.slice(0, 4) }], 'gn2-group': key };
  try {
    const n = await R.page('', { L, large: big, me: { id: 'w009', name: 'Lina', av: 205 } }); await btn(n.p, t.host).click(); await n.p.getByRole('button', { name: t.fam }).waitFor(); await still(n); await n.snap('1-who');
    const a = await R.page('', { L, large: big, me: { id: 'w001', name: 'Karim', av: 200 }, more }); R.master = a; await sees(a.p, t.go); await still(a, 900); await a.snap('2-home'); await a.snap('2-home-all', { fullPage: true });
    await btn(a.p, t.go).click(); await a.p.waitForFunction(() => globalThis.gn?.session.joined, null, { timeout: 15000 }); await R.crowd(6); await R.run((r, n) => r.players.forEach((p, i) => { if (i < n) return; r.setTeam(p.id, r.places[i % 4].c.toLowerCase() + '|1'); }), 1); await still(a, 1200); await a.snap('3-lobby', { fullPage: true });
    const b = await R.page('', { L, large: big, me: { id: 'w002', name: 'Noura', av: 212 }, more }); await b.p.getByText(t.on).first().waitFor(); await still(b); await b.snap('4-lit');
    const c = await R.page(R.hash(await a.p.evaluate(() => gn.session.link)), { L, large: big, me: { id: 'w003', name: 'Sami', av: 204 } }); await sees(c.p, t.who); await still(c); await c.snap('5-come');
    await n.p.getByRole('button', { name: t.fam }).click(); await still(n); await n.snap('6-name');
  } finally { R.close(); }
}
