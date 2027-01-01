// npm run shots [-- <name>] [--no-build]: opens the website on pretend phones, tries it, and leaves pictures in test/shots/out.
// Each file in test/shots is one set: it gets open() → { p, snap } and ok(what, true or false), and runs on every kind of phone below.
// A set that says `export const phones = 1` runs on the first only: for what can't differ between them.
import { globSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { APP, buildWeb, say, serve } from './lib.mjs';
import { openBrowser, phone } from './browser.mjs';

const args = process.argv.slice(2), only = args.find(a => !a.startsWith('--')), dir = path.join(APP, 'dist'), out = path.join(APP, 'test/shots/out');
const PHONES = [[390, 844, true], [390, 844, false], [320, 568, true], [320, 568, false]];
if (!args.includes('--no-build')) await buildWeb(dir);
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const site = await serve(dir), browser = await openBrowser(); let bad = 0, good = 0;
const sets = globSync('test/shots/*.mjs', { cwd: APP }).map(f => path.basename(f, '.mjs')).filter(n => !only || n === only);
if (!sets.length) { say('No set called ' + only); bad++; }
for (const name of sets) {
  const { default: go, phones = PHONES.length } = await import(path.join(APP, 'test/shots', name + '.mjs'));
  await Promise.all(PHONES.slice(0, phones).map(async ([width, height, dark]) => {
    const kind = `${width}-${dark ? 'dark' : 'light'}`, ok = (what, yes) => { yes ? good++ : (bad++, say(`FAIL ${name} ${kind}: ${what}`)); }, all = [];
    try {
      await go({ width, dark, ok, async open(at = '') {
        const one = await phone(browser, { width, height, dark, sharp: 2 }); all.push(one); await one.p.goto(site.url + at);
        return { p: one.p, async snap(what) {
          await one.p.screenshot({ path: path.join(out, `${name}-${what}-${kind}.png`) });
          ok(`${what}: nothing wider than the screen`, await one.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#root *')].every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).overflowX !== 'auto')));
          ok(`${what}: nothing to tap under 44`, await one.p.evaluate(() => [...document.querySelectorAll('button,a,[role=button],[role=link]')].every(e => { const r = e.getBoundingClientRect(); return !r.width || r.width >= 44 && r.height >= 44; })));
        } };
      } });
    } catch (e) { ok(e.message.split('\n')[0], false); }
    for (const o of all) { ok('no errors: ' + o.errors.join(' | ').slice(0, 500), !o.errors.length); await o.close(); }
  }));
}
await browser.close(); site.close(); say(`${good} ok, ${bad} failed. Pictures: app/test/shots/out`); process.exit(bad ? 1 : 0);
