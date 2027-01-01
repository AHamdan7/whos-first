// Getting in, by link and by code, and every way it can go wrong. Real pages on a private relay. The lobby itself is in lobby.mjs.
import { btn, room, sees, set, tapped, taps } from '../help/room.mjs';
export default async function ({ open, ok, dark }) {
  const R = await room(open);
  const home = async () => {
    const { p, snap } = await R.page(); await p.getByText('Host a night').waitFor(); await p.waitForTimeout(900); await snap('home');
    await p.getByText('العربية', { exact: true }).click(); await sees(p, 'استضف ليلة ألعاب'); await p.waitForTimeout(300); await snap('home-ar');
    await p.getByRole('tab', { name: 'الترتيب' }).click(); await sees(p, 'لا نقاط بعد'); await p.waitForTimeout(300); await snap('rankings-ar');
    await p.getByRole('tab', { name: 'ملفي' }).click(); await sees(p, 'غيّر اسمك أو صورتك'); await p.waitForTimeout(300); await snap('me-ar'); await p.goBack(); await p.goBack(); await sees(p, 'استضف ليلة ألعاب'); ok('“back” steps through the pages', true);
  };
  const signal = async () => { const f = await open('?relay=ws://127.0.0.1:1099', ...set({ me: R.who('Lina') })); await f.p.getByText('Join a game', { exact: true }).click(); await f.p.getByLabel('Room code').fill('123456'); await sees(f.p, 'No connection', { timeout: 12000 }); await f.snap('x-signal'); f.errors.length = 0; };
  try {
    const first = home(), none = signal(); first.catch(() => {}); none.catch(() => {});
    const h = await R.host(), link = R.hash(h.link); await sees(h.p, 'Send on WhatsApp');
    const fresh = async () => {        // someone new, by link
      const { p, snap } = await R.page(link); await sees(p, 'Join Karim’s game night'); await p.waitForTimeout(600); await snap('door-new');
      await btn(p, 'Join').click(); await sees(p, 'Write your name first'); await snap('door-noname'); await p.getByLabel('Your name').fill('Karim'); await p.getByText(/Someone here is called/).waitFor(); await snap('door-taken'); await p.getByLabel('Your name').fill(''); await p.evaluate(() => document.activeElement.blur());
      await taps(p); await p.getByLabel('Your name').click(); await p.keyboard.type('Yara'); await btn(p, 'Join').click(); await sees(p, 'You’re in'); ok('from link to lobby, new: 2 taps', await tapped(p) === 2); await p.waitForTimeout(700); await snap('in');
      await p.reload(); await sees(p, 'You’re in'); ok('a refresh goes straight back to the seat', true);
      await p.goBack(); await sees(p, 'Leave the room?'); await btn(p, 'Leave').click(); await p.getByText('Host a night').waitFor(); ok('the invite isn’t in the address at home', !p.url().includes('#')); await p.reload(); await p.getByText('Host a night').waitFor(); ok('after leaving, a refresh stays at home', !await p.getByText(/^Back to/).count());
    };
    const known = async () => {        // someone who has been here before, in Arabic with the largest text
      const { p, snap } = await R.page(link, { L: 'ar', large: 1, me: R.who('سلمى') }); await sees(p, 'انضم'); await p.waitForTimeout(900); await snap('door-back-ar-large');
      await taps(p); await p.getByRole('button', { name: 'انضم', exact: true }).click(); await sees(p, 'أنت معنا الآن'); ok('from link to lobby, returning: 1 tap', await tapped(p) === 1); await p.waitForTimeout(800); await snap('in-ar-large');
    };
    const typed = async () => {        // by code, and the wrong code first
      const { p, snap } = await R.page('', { me: R.who('Abdulrahman Aziz') }); await p.getByText('Join a game', { exact: true }).click(); await p.getByLabel('Room code').waitFor(); await p.waitForTimeout(400); await snap('code');
      await p.getByLabel('Room code').fill('12'); await p.waitForTimeout(200); await snap('code-half');
      await p.getByLabel('Room code').fill(String(+h.code === 999999 ? 100000 : +h.code + 1)); await p.waitForTimeout(500); await snap('code-looking'); await sees(p, 'No room with that code', { timeout: 12000 }); await p.waitForTimeout(300); await snap('x-none');
      await btn(p, 'Type the code again').click(); await p.getByLabel('Room code').fill(h.code.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])); await sees(p, 'You’re in'); ok('a typed code goes in by itself, in Arabic digits too', true);
    };
    await Promise.all([first, none, fresh(), known(), typed()]);
    await R.crowd(15 - await h.p.evaluate(() => gn.session.S.players.length), 4); const d = await R.page(link, { me: R.who('Maya') }); await btn(d.p, 'Join').click(); await sees(d.p, 'The room is full'); await d.snap('x-full');
    await h.p.evaluate(() => gn.session.leave()); await h.close?.();
    const e = await R.page('#' + link.slice(1, 8) + 'A'.repeat(43), { me: R.who('Omar'), L: dark ? 'en' : 'ar' }); await e.p.getByText(dark ? /Nobody’s answering yet/ : /لا أحد يجيب بعد/).waitFor({ timeout: 12000 }); await e.snap('door-asleep');
  } finally { R.close(); }
}
