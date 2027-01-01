// Pretend phones without a browser: each is a whole session, with its own memory, on a private relay. Quick enough for 15 at once.
import '../load.mjs';
import { relay } from './relay.mjs';
const { Session } = await import('../../src/net/session.ts'), { Relays } = await import('../../src/net/relay.ts');
export const wait = ms => new Promise(r => setTimeout(r, ms));
export async function until(f, what, ms = 8000) { const t = Date.now(); for (;;) { const v = await f(); if (v) return Date.now() - t; if (Date.now() - t > ms) throw new Error(`${what}: still waiting after ${ms} ms`); await wait(15); } }
const memory = () => { const m = new Map(); return { get: k => { const v = m.get(k); return v === undefined ? null : JSON.parse(v); }, set: (k, v) => v === null || v === undefined ? m.delete(k) : m.set(k, JSON.stringify(v)), m }; };

export async function table({ relays = 1 } = {}) {
  const list = []; for (let i = 0; i < relays; i++) list.push(await relay());
  const all = []; let n = 0;
  const T = {
    relays: list, all, relay: list[0],
    /** A phone, switched on but not in a room. `got` is everything it can read of what it receives. */
    phone(name, store = memory()) {
      let life = () => {}; const s = new Session({ store, relays: list.map(r => r.url), life: f => { life = f; return () => {}; } });
      const id = 'p' + String(++n).padStart(3, '0'), me = { id, name, av: 199 + n };
      const p = { s, me, store, got: [], name, away: () => life(false), home: () => life(true), get S() { return s.S; }, get g() { return s.S?.g; } };
      const open = s.open.bind(s), slow = f => p.slow ? setTimeout(f, p.slow[0] + Math.random() * (p.slow[1] - p.slow[0])) : f(); s.open = (b, to) => { p.got.push([to, b]); if (!p.deaf) slow(() => open(b, to)); };
      /** A slow line of its own: each message takes between `a` and `b` ms, each way. */
      p.lag = (a, b) => { p.slow = [a, b]; if (!p.out) { p.out = s.net.send.bind(s.net); s.net.send = (...x) => slow(() => p.out(...x)); } };
      all.push(p); return p;
    },
    async host(name = 'Karim') { const p = T.phone(name); p.s.create(p.me); await until(() => p.s.net.up === relays, 'the master’s line'); T.master = p; return p; },
    async join(name, by = 'link', from = T.master) { const p = T.phone(name), t = Date.now(); p.s.join(p.me, by === 'code' ? from.s.code : from.s.link); await until(() => p.s.joined, name + ' joining'); p.took = Date.now() - t; return p; },
    /** The phone dies: no goodbye, nothing sent or heard any more. */
    kill(p) { clearInterval(p.s.beat); p.deaf = true; p.s.net.list.forEach(r => { clearInterval(r.beat); r.ws && (r.ws.onmessage = r.ws.onclose = null, r.ws.close()); r.ws = null; r.up = false; }); },
    /** And comes back after a while, as an app that was asleep does. */
    wake(p) { p.deaf = false; p.s.beat = setInterval(() => p.s.pulse(), 200); p.home(); },
    lose(share, late = [0, 0]) { for (const r of list) Object.assign(r, { lose: share, late }); },
    same: (v, who = all) => who.every(p => p.S && p.S.seq === v.S.seq && p.S.epoch === v.S.epoch),
    close() { for (const p of all) p.s.stop(); setTimeout(() => list.forEach(r => r.close()), 400); },
  };
  return T;
}
let bad = 0;
export const ok = (yes, what, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', what, more); };
/** Runs a part and ends with how many failed. */
export async function part(name, f) { const t = Date.now(); try { await f(); } catch (e) { bad++; console.log('FAIL', name + ':', e.message, e.stack?.split('\n')[2]?.trim() ?? ''); } console.log(`${name}: ${bad ? bad + ' failed' : 'all good'} in ${((Date.now() - t) / 1000).toFixed(1)} s`); process.exit(bad ? 1 : 0); }
