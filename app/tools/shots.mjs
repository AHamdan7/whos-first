// npm run shots [-- <name>] [--no-build]: opens the website on pretend phones, tries it, and leaves pictures in test/shots/out.
// Each file in test/shots is one set: it gets open() → { p, snap } and ok(what, true or false), and runs on every kind of phone below.
// open(address, what to run before the page, and with what): for settings kept on the phone.
// Sets whose name starts with `friends-` are the friends' Layali: EDITION=friends npm run shots.
// A set that says `export const phones = 1` runs on the first only: for what can't differ between them.
import { globSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { APP, buildWeb, DIST as dir, FRIENDS, say, serve } from './lib.mjs';
import { openBrowser, phone } from './browser.mjs';

const args = process.argv.slice(2), only = args.find(a => !a.startsWith('--')), out = path.join(APP, 'test/shots/out');
const PHONES = [[390, 844, true], [390, 844, false], [320, 568, true], [320, 568, false]];
if (!args.includes('--no-build')) await buildWeb(dir);
mkdirSync(out, { recursive: true });
const site = await serve(dir), browser = await openBrowser(); let bad = 0, good = 0;
const sets = globSync('test/shots/*.mjs', { cwd: APP }).map(f => path.basename(f, '.mjs')).filter(n => n.startsWith('friends-') === FRIENDS && (!only || n === only));
if (!sets.length) { say('No set called ' + only); bad++; }
for (const f of readdirSync(out)) if (!only || sets.some(n => f.startsWith(n + '-'))) rmSync(path.join(out, f), { recursive: true });       // only its own, so two sets can run side by side
for (const name of sets) {
  const { default: go, phones = PHONES.length } = await import(path.join(APP, 'test/shots', name + '.mjs'));
  await Promise.all(PHONES.slice(0, phones).map(async ([width, height, dark]) => {
    const kind = `${width}-${dark ? 'dark' : 'light'}`, ok = (what, yes) => { if (process.env.LIST) say(`${yes ? 'ok  ' : 'bad '} ${name} ${kind}: ${what}`); yes ? good++ : (bad++, say(`FAIL ${name} ${kind}: ${what}`)); }, all = [];
    try {
      await go({ width, dark, ok, async open(at = '', first, given, more) {
        const one = await phone(browser, { width, height, dark, sharp: 2, ...more }); all.push(one); if (first) await one.p.addInitScript(first, given); await one.p.goto(site.url + at);
        return { p: one.p, errors: one.errors, async snap(what, more) {
          await one.p.screenshot({ path: path.join(out, `${name}-${what}-${kind}.png`), ...more });
          ok(`${what}: nothing wider than the screen`, await one.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#root *')].every(e => e.scrollWidth <= e.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(e).overflowY))));
          const tiny = await one.p.evaluate(() => [...document.querySelectorAll('button,a,[role=button],[role=link],[role=radio],[role=switch],[role=checkbox],[role=tab]')].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.9 || r.height < 43.9)).map(([e, r]) => `${(e.getAttribute('aria-label') ?? e.textContent).slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`));
          ok(`${what}: nothing to tap under 44: ${tiny.join(', ')}`, !tiny.length);
        } };
      } });
    } catch (e) { ok(`${/test\/shots\/[\w.]+:\d+/.exec(e.stack ?? '')?.[0] ?? ''} ${e.message.split('\n').filter(l => !/^\s*-? *(attempting|waiting|scrolling|done|retrying)/.test(l)).slice(0, 7).join(' ').slice(0, 700)}`, false); }
    for (const o of all) { ok('no errors: ' + o.errors.join(' | ').slice(0, 500), !o.errors.length); await o.close(); }
  }));
}
await browser.close(); site.close(); say(`${good} ok, ${bad} failed. Pictures: app/test/shots/out`); process.exit(bad ? 1 : 0);
