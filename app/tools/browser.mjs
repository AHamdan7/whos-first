// A pretend phone to look at the website with. Claude's computers have Playwright already; elsewhere: npm i -g playwright
import { createRequire } from 'node:module';
import { stop } from './lib.mjs';
const find = () => { for (const at of ['/opt/', import.meta.url, process.env.NODE_PATH ? process.env.NODE_PATH + '/' : '/usr/lib/node_modules/']) try { return createRequire(at)('playwright'); } catch { /* try the next place */ } return stop('this needs Playwright. Install it with: npm i -g playwright && npx playwright install chromium'); };
export const openBrowser = () => find().chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });

/** This phone has had the guide already (src/screens/guide). */
export const had = () => { try { localStorage.setItem((location.pathname.includes('/layali/') ? 'gnf-' : 'gn2-') + 'guide', '1'); } catch { /* an empty page */ } };

/** One phone. `fresh`: Layali has never been opened on it, so the guide comes first. `slow` makes its processor that many times slower and puts it on an ordinary home connection. */
export async function phone(browser, { width = 390, height = 844, dark = true, slow = 0, sharp = 1, still = false, fresh = false } = {}) {
  const c = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: sharp, colorScheme: dark ? 'dark' : 'light', hasTouch: true, isMobile: true, reducedMotion: still ? 'reduce' : 'no-preference' });
  if (!fresh) await c.addInitScript(had);
  const p = await c.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  if (slow) {
    const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: slow }); await s.send('Network.enable');
    await s.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 });
  }
  return { p, errors, close: () => c.close() };
}
