// Every shared piece: both languages, both lights (the phones differ), and the largest text. `?gallery` opens it straight away.
import { set } from '../help/room.mjs';
const speak = (L, large) => set({ L, large });
export const title = (p, L) => p.getByText(L === 'en' ? 'Every piece' : 'كل القطع', { exact: true });
const TALL = 7200, CUT = 1800;
export default async function ({ open, ok, width, dark }) {
  const h = width === 320 ? 568 : 844, kinds = [['en', 0], ['ar', 0], ...(dark ? [['en', 1], ['ar', 1]] : [])];
  await Promise.all(kinds.map(async ([L, large]) => {
    const { p, snap } = await open('?gallery', ...speak(L, large)), name = L + (large ? '-large' : ''), word = (en, ar) => p.getByText(L === 'en' ? en : ar, { exact: true }).first();
    await title(p, L).waitFor();
    ok(`${name}: the layout runs the right way`, await p.evaluate(l => { const w = [...document.querySelectorAll('[role=radio]')].slice(0, 2).map(e => e.getBoundingClientRect().x); return l === 'ar' ? w[0] > w[1] : w[0] < w[1]; }, L));
    await p.setViewportSize({ width, height: TALL }); await p.waitForTimeout(900);
    const cut = await p.evaluate(() => [...document.querySelectorAll('[dir=auto]')].filter(e => { const s = getComputedStyle(e); return e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || s.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 3); }).map(e => e.textContent)); ok(`${name}: no words are cut short (${cut.slice(0, 3)})`, !cut.length);
    for (let y = 0, i = 1; y < TALL; y += CUT, i++) await snap(`${name}-${i}`, { clip: { x: 0, y, width, height: CUT } });
    if (large) return;
    await p.setViewportSize({ width, height: h });
    await word('Open a sheet', 'افتح اللوحة').click(); await word('Stay', 'البقاء').waitFor(); await p.waitForTimeout(400); await snap(`${name}-sheet`);
    await p.goBack(); await word('Stay', 'البقاء').waitFor({ state: 'detached' }); ok(`${name}: “back” closes the sheet and stays on the page`, await title(p, L).count() === 1);
    await word('Say something happened', 'أخبرني بما حدث').click(); await word('Code copied', 'تم نسخ الرمز').waitFor(); await p.waitForTimeout(300); await snap(`${name}-toast`);
  }));
  if (width === 320 || !dark) return;       // the rest can't differ between phones
  const { p } = await open('?gallery'); await title(p, 'en').waitFor();
  await p.getByText('Takes two seconds').dblclick(); ok('a button waits for what it started', await p.getByRole('progressbar').count() === 1); await p.getByRole('progressbar').waitFor({ state: 'detached' }); await p.waitForTimeout(300); ok('and a double tap starts it once', await p.getByRole('progressbar').count() === 0);
  const sounds = p.getByRole('switch').first(), was = await sounds.getAttribute('aria-checked'); await sounds.click(); ok('a switch switches', await sounds.getAttribute('aria-checked') !== was);
  const peek = p.getByLabel('Hold to see it in Arabic'), other = p.getByText('رياضة تلعبها بقدميك'); await peek.scrollIntoViewIfNeeded(); await peek.hover(); await p.mouse.down(); await other.waitFor(); await p.waitForTimeout(500); await p.mouse.up(); await other.waitFor({ state: 'detached', timeout: 1000 }); ok('holding shows the other language, letting go puts it back', true);
  await peek.click(); await p.waitForTimeout(1000); ok('a quick tap shows it for a moment', await other.isVisible());
  await p.getByText('Open a sheet').click(); await p.getByText('Stay').click(); await p.getByText('Stay').waitFor({ state: 'detached' }); await p.goBack(); await p.getByText('Host a night').waitFor(); ok('after closing a sheet with its button, “back” leaves the page', true);
  const calm = await open('?gallery', ...speak('ar', 0)); await calm.p.emulateMedia({ reducedMotion: 'reduce' }); await title(calm.p, 'ar').waitFor(); await calm.p.getByText('افتح اللوحة').click(); await calm.p.getByText('البقاء', { exact: true }).waitFor(); ok('works with less movement', true);
}
