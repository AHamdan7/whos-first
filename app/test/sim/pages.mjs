// Pretend phones in a browser, in a room together over a private relay. `gn` on each page is its session, so tests don't break when buttons move.
import path from 'node:path';
import { openBrowser, phone } from '../../tools/browser.mjs';
import { APP, serve } from '../../tools/lib.mjs';
import { relay } from './relay.mjs';
export { ok, part, until, wait } from './phones.mjs';
import { until } from './phones.mjs';
export async function pages() {
  const r = await relay(), site = await serve(path.join(APP, 'dist')), b = await openBrowser(), all = []; let n = 0;
  const P = {
    relay: r, all, browser: b, site, at: (rest = '') => `${site.url}?relay=${r.url}${rest}`,
    async page(name, { rest = '', first, ...o } = {}) {
      const one = await phone(b, o), x = { ...one, name, id: 'w' + String(++n).padStart(3, '0') }; all.push(x); x.p.setDefaultTimeout(12000); if (first) await x.p.addInitScript(first);
      await x.p.goto(P.at(rest)); await x.p.waitForFunction(() => globalThis.gn); return x;
    },
    async host(name = 'Karim', o) { const x = await P.page(name, o); await x.p.evaluate(m => gn.session.create(m), { id: x.id, name, av: 200 }); x.code = await x.p.evaluate(() => gn.session.code); x.link = await x.p.evaluate(() => gn.session.link); P.master = x; await until(() => x.p.evaluate(() => gn.session.status !== 'off'), 'the master’s line'); return x; },
    async join(name, by = 'link', o) { const x = await P.page(name, o); await x.p.evaluate(([m, w]) => gn.session.join(m, w), [{ id: x.id, name, av: 200 + n }, by === 'code' ? P.master.code : P.master.link]); await x.p.waitForFunction(() => gn.session.joined); return x; },
    /** Runs something on the master's own room: P.room(r => r.start('count')). */
    room: (f, arg) => P.master.p.evaluate(`(${f})(gn.session.room, ${JSON.stringify(arg) ?? 'undefined'})`),
    /** Waits until this page is at a step of the game. */
    step: (x, s) => x.p.waitForFunction(s => gn.session.S?.g?.step === s, s),
    async drop(x, seconds) { await x.p.context().setOffline(true); await new Promise(r => setTimeout(r, seconds * 1000)); await x.p.context().setOffline(false); },
    lose: percent => { r.lose = percent / 100; },
    errors: () => all.flatMap(x => x.errors.map(e => x.name + ': ' + e)),
    async close() { await b.close(); site.close(); r.close(); },
  };
  return P;
}
