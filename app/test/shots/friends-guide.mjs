import { guide } from '../help/guide.mjs';
import { btn, sees } from '../help/room.mjs';
const h = { en: ['Our house', 'Grandma’s'], ar: ['بيتنا', 'بيت تيتا'] }, g = L => ({ code: '482915', key: 'Ab_-9'.repeat(8) + 'xyz', name: L === 'ar' ? 'غداء الأحد' : 'Sunday lunch', kind: 'family', badge: 224, houses: h[L], by: 'Karim', t: 5, people: [], at: Date.now(), mine: h[L][0], own: 1 });
export default guide({ home: { en: 'Start a group', ar: 'أنشئ مجموعة' },
  async host(R, { L }) { const x = await R.page('', { L, me: R.who('Karim'), more: { 'gnf-groups': [g(L)], 'gnf-group': g(L).key } }); await btn(x.p, L === 'ar' ? 'لنلعب الليلة' : 'Play tonight').click(); await x.p.waitForFunction(() => globalThis.gn?.session.S?.grp); x.link = await x.p.evaluate(() => gn.session.link); R.master = x; return x; },
  async come(x, L) { await sees(x.p, L === 'ar' ? 'في أي بيت أنت؟' : 'Which house are you in?'); await x.p.getByRole('button', { name: new RegExp('^' + h[L][1]) }).click(); await x.p.waitForFunction(() => gn.session.joined); },
  steps: { en: ['Your group is a street', 'One link, for good', 'The top line says what to do', 'The scores stay with you'], ar: ['مجموعتك شارع', 'رابط واحد دائماً', 'السطر الأعلى يقول ما عليك فعله', 'النقاط تبقى معكم'] } });
