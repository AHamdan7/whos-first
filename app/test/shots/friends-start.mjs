// The friends' Layali from the beginning: the first page, the four questions, the street with nobody in it, and somebody coming in by the link.
import { btn, room, sees } from '../help/room.mjs';
const T = { en: { begin: 'Start a group', tonight: 'Just play tonight', fam: 'Family', name: 'Sunday lunch', next: 'Next', h: ['Our house', 'Grandma’s', 'The cousins'], open: 'Open the street', house: 'Which house are you in?', come: 'Come in', need: 'Give it a name first', who: 'Who are you?' },
  ar: { begin: 'أنشئ مجموعة', tonight: 'نلعب الليلة فقط', fam: 'العائلة', name: 'غداء الأحد', next: 'التالي', h: ['بيتنا', 'بيت تيتا', 'أولاد العم'], open: 'افتح الشارع', house: 'في أي بيت أنت؟', come: 'ادخل', need: 'اكتب اسماً لها أولاً', who: 'من أنت؟' } };
export default async function ({ open, ok, width, dark }) {
  const L = width === 390 && !dark || width === 320 && dark ? 'ar' : 'en', t = T[L], R = await room(open), still = x => x.p.waitForTimeout(500);
  try {
    const a = await R.page('', { L }); await sees(a.p, t.begin); await still(a); await a.snap('1-new', { fullPage: true });
    await btn(a.p, t.begin).click(); await a.p.getByText(t.fam, { exact: true }).waitFor(); await still(a); await a.snap('2-kind'); await a.p.getByText(t.fam, { exact: true }).click();
    await still(a); await btn(a.p, t.next).click(); await sees(a.p, t.need); await btn(a.p, t.name).click(); await still(a); await a.snap('3-name'); await btn(a.p, t.next).click();
    for (const h of t.h) await btn(a.p, h).click(); await still(a); await a.snap('4-houses'); await btn(a.p, t.next).click();
    await a.p.getByRole('textbox').fill(L === 'ar' ? 'كريم' : 'Karim'); await still(a); await a.snap('5-you'); await btn(a.p, t.open).click();
    await a.p.waitForFunction(() => globalThis.gn?.session.S); await a.p.waitForTimeout(900); await a.snap('6-open');
    const link = await a.p.evaluate(() => gn.session.link); ok('the link carries the group’s card', /#\d{6}\.[\w-]{43}\.[\w-]{20,}$/.test(link));
    const b = await R.page(R.hash(link), { L }); await sees(b.p, t.house); await b.p.waitForTimeout(900); await b.snap('7-house'); await btn(b.p, `${t.h[1]}${L === 'ar' ? ': لا أحد بعد' : ': nobody yet'}`).click();
    await sees(b.p, t.who); await b.p.getByRole('textbox').fill(L === 'ar' ? 'سلمى' : 'Salma'); await still(b); await b.snap('8-who'); await btn(b.p, t.come).click(); await b.p.waitForFunction(() => gn.session.joined); await b.p.waitForTimeout(1200); await b.snap('9-in');
    ok('her house is her team', await a.p.evaluate(() => gn.session.S.players[1].team) === await a.p.evaluate(h => h.toLowerCase() + '|1', t.h[1])); await still(a); await a.snap('10-two');
  } finally { R.close(); }
}
