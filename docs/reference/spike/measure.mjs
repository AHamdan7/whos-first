import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const rate of [1, 4, 6]) { const c = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate }); await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 8e6 / 8, uploadThroughput: 2e6 / 8 });
  const t = Date.now(); await p.goto('http://localhost:8133/'); await p.waitForFunction(() => globalThis.spike?.rules, null, { timeout: 30000 }); const rules = Date.now() - t;
  await p.waitForFunction(() => globalThis.spike?.frames?.length > 30, null, { timeout: 30000 }).catch(() => {}); const lane = Date.now() - t; await p.waitForTimeout(4000);
  console.log(JSON.stringify(await p.evaluate(() => { const f = (spike.frames ?? []).slice(30).sort((a, b) => a - b), st = (spike.steps ?? []).sort((a, b) => a - b); return { rules: spike.rules, n: f.length, medianFrame: +f[f.length >> 1]?.toFixed(1), p95: +f[Math.floor(f.length * .95)]?.toFixed(1), physicsP95: +st[Math.floor(st.length * .95)]?.toFixed(2) }; })), { slowdown: rate, firstScreenMs: rules, gameShownMs: lane, errs });
  if (rate === 1) await p.screenshot({ path: 'lane.png' }); await c.close(); }
await b.close();
