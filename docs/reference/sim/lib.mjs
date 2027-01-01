import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; const { chromium } = createRequire('/opt/')('playwright');
export const wait = ms => new Promise(r => setTimeout(r, ms));
export async function rig(name, port) {
  const broker = spawn('node', ['broker.mjs', port], { stdio: 'inherit' }), b = await chromium.launch(), bad = []; let fails = 0; await wait(700);
  const X = { bad, b, wait, ok: (c, w) => { if (!c) fails++; console.log(`[${name}]`, c ? 'ok  ' : 'FAIL', w); },
    until: async (f, w, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return Date.now() - t; await wait(80); } throw new Error('timeout: ' + w); },
    page: async (hash = '', o = {}, c) => { c ??= await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, locale: 'en-GB', ...o }); const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => bad.push(e.message + (e.stack?.split('\n')[1] ?? ''))); await p.goto(`http://127.0.0.1:8123/?relay=ws://127.0.0.1:${port}${hash}`); return p; },
    host: async (nm = 'Master', o) => { const p = await X.page('', o); await p.click('.stack .go >> nth=0'); await p.fill('#name', nm); await p.click('.dockgo .go'); await p.waitForSelector('.codebig'); p.code = await p.evaluate(() => lamma.session.code); return p; },
    join: async (nm, code, o) => { const p = await X.page('#' + code, o); await p.fill('#name', nm); await p.click('.dockgo .go'); await p.waitForFunction(() => lamma.session.joined); return p; },
    R: (h, code) => h.evaluate(code => { const r = lamma.session.room; return eval(code); }, code),
    to: (h, s) => h.evaluate(s => { const r = lamma.session.room; for (let i = 0; r.G && r.G.step !== s && i < 15; i++) r.advance(); }, s),
    step: (p, s) => X.until(() => p.evaluate(s => lamma.session.S?.g?.step === s, s), 'step ' + s),
    G: p => p.evaluate(() => lamma.session.S.g),
    wide: p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    run: async f => { try { await f(); } catch (e) { fails++; console.log(`[${name}] FAIL`, e.message.slice(0, 300)); } finally { console.log(`[${name}]`, fails, 'failures ·', bad.length ? [...new Set(bad)] : 'no page errors'); broker.kill(); await b.close(); process.exit(); } } };
  return X;
}
