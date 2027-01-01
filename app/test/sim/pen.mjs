// How far the ink is behind the finger, on a machine slowed four times: from each movement to the moment the picture with it is shown.
// Then what somebody else sees: how long a line takes to another phone, slowed as well.
import { ok, pages, part, until, wait } from './pages.mjs';
import { phone } from '../../tools/browser.mjs';
import { room } from '../help/room.mjs';
await part('pen', async () => {
  const P = await pages(), R = await room(async (rest, first, arg) => { const x = await phone(P.browser); await x.p.addInitScript(first, arg); await x.p.goto(P.site.url + rest); await x.p.waitForFunction(() => globalThis.gn); P.all.push(x); return x; });
  const h = await R.host('Karim'), a = await R.join('Yara'), b = await R.join('Farah'); for (const x of [h, a, b]) x.id = await x.p.evaluate(() => gn.session.me);
  await R.run((r, id) => { const ask = r.ask.bind(r); r.ask = (...x) => { const y = ask(...x), l = r.logic, e = l.enter; l.enter = (G, step, env) => { const o = e.call(l, G, step, env); if (step === 'choose') G.art = id; return o; }; return y; }; r.ask('sketch', { rounds: 1, secs: 120 }); for (const p of r.players) r.say(p.id, true); r.begin(); while (r.step !== 'choose') r.advance(); }, a.id);
  await until(() => a.p.evaluate(() => gn.session.mine?.opts), 'the words'); await a.p.evaluate(() => gn.session.act({ w: 0 }, 'w')); await a.p.waitForFunction(() => gn.session.S.g.step === 'sketch' && gn.session.mine?.w); await a.p.waitForTimeout(900);
  for (const x of [a, b]) await (await x.p.context().newCDPSession(x.p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await a.p.evaluate(() => {
    const got = globalThis.lag = [], ch = new MessageChannel(); let first = 0, asked = false; ch.port1.onmessage = () => { got.push(performance.now() - first); first = 0; asked = false; };
    addEventListener('pointermove', e => { first ||= e.timeStamp; }, true); const s = CanvasRenderingContext2D.prototype.stroke; CanvasRenderingContext2D.prototype.stroke = function (...x) { s.apply(this, x); if (first && !asked) { asked = true; requestAnimationFrame(() => ch.port2.postMessage(0)); } };
  });
  const box = await a.p.locator('[data-testid=ink]').boundingBox(), at = t => [box.x + box.width * (.5 + .38 * Math.cos(t / 9)), box.y + box.height * (.5 + .38 * Math.sin(t / 6))]; await a.p.mouse.move(...at(0)); await a.p.mouse.down(); for (let t = 1; t < 240; t++) { await a.p.mouse.move(...at(t)); await wait(6); } await a.p.mouse.up();
  const l = (await a.p.evaluate(() => lag)).sort((x, y) => x - y), q = f => Math.round(l[Math.floor(l.length * f)]); ok(l.length > 60 && q(.5) <= 40 && q(.9) <= 40, 'slowed four times, the ink keeps up with the finger', `half within ${q(.5)} ms, nine in ten within ${q(.9)}, the slowest ${q(.999)} (${l.length} pictures)`);
  await until(async () => await b.p.evaluate(() => gn.session.ops.length) === await R.run(r => r.G.ops.length) && await R.run(r => r.G.ops.length) > 4, 'the line on another phone'); const ink = x => x.p.evaluate(() => { const c = document.querySelector('[data-testid=ink] canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 40) n++; return n; });
  const t = Date.now(); await until(async () => Math.abs(await ink(b) - await ink(a)) < 60, 'the same ink on another phone', 6000); ok(true, 'and another slow phone shows the same ink', `${Date.now() - t} ms after the last piece`);
  const bad = P.errors(); ok(!bad.length, 'no errors', bad.slice(0, 3).join(' | ')); R.close(); await P.close();
});
