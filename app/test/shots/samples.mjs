// The four sample screens made from the shared pieces, in both languages, the largest text, and four lounges.
/** For open(): starts the page in a language, and with the largest text. */
export const lang = (L, large) => [s => { localStorage.setItem('gn2-lang', JSON.stringify(s.L)); if (s.large) document.addEventListener('readystatechange', () => { document.documentElement.style.fontSize = '24px'; }, { once: true }); }, { L, large }];
export const title = (p, L) => p.getByText(L === 'en' ? 'Every piece' : 'كل القطع', { exact: true });
const SCREENS = [['home', 'Home', 'الرئيسية'], ['wait', 'Waiting room', 'غرفة الانتظار'], ['game', 'In a game', 'أثناء اللعب'], ['lounge', 'Your lounge', 'مجلسك']];
export default async function ({ open, ok, dark }) {
  const lounges = async () => {
    const { p, snap } = await open('?gallery'); await title(p, 'en').waitFor();
    for (const l of ['Classic', 'Desert', 'Smoke']) { await p.getByRole('button', { name: l, exact: true }).click(); for (const s of ['Home', 'In a game']) { await p.getByText(s, { exact: true }).first().click(); await p.waitForTimeout(900); await snap(`${l}-${s.split(' ').at(-1)}`.toLowerCase()); await p.goBack(); await title(p, 'en').waitFor(); } }
    await p.reload(); await title(p, 'en').waitFor(); ok('the choice is still there after a refresh', await p.evaluate(() => JSON.parse(localStorage.getItem('gn2-lounge')).table) === 'charcoal');
    await p.getByText('Your lounge', { exact: true }).first().click(); await p.getByRole('radio', { name: 'Wine' }).click(); await p.getByText('Your own mix').waitFor(); await p.getByRole('radio', { name: 'Light', exact: true }).click(); await p.waitForTimeout(700); await snap('own-mix');
    ok('the page round the app follows the light', await p.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).every(n => +n > 200)));
  };
  await Promise.all([lounges(), ...[['en', 0], ['ar', 0], ...(dark ? [['en', 1], ['ar', 1]] : [])].map(async ([L, large]) => {
    const { p, snap } = await open('?gallery', ...lang(L, large)); await title(p, L).waitFor();
    for (const [k, en, ar] of SCREENS) { await p.getByText(L === 'en' ? en : ar, { exact: true }).first().click(); await p.waitForTimeout(1000); await snap(`${L}${large ? '-large' : ''}-${k}`); await p.goBack(); await title(p, L).waitFor(); }
  })]);
}
