// A private message relay on this machine, for pretend phones: the same little language as the public ones, and it can be made to lose
// messages, hold them up, or cut everybody off. It remembers all it saw, to check that none of it can be read.
import { createRequire } from 'node:module';
const ws = createRequire(import.meta.url)('ws'), WebSocketServer = ws.WebSocketServer ?? ws.Server;
const str = (b, at) => { const n = b.readUInt16BE(at); return [b.toString('utf8', at + 2, at + 2 + n), at + 2 + n]; };
const pack = (head, body) => { const size = []; let n = body.length; do { let x = n % 128; n = n >> 7; if (n) x |= 128; size.push(x); } while (n); return Buffer.concat([Buffer.from([head, ...size]), body]); };

export const relay = (port = 0) => new Promise(ok => {
  const w = new WebSocketServer({ port, host: '127.0.0.1', handleProtocols: () => 'mqtt', perMessageDeflate: false }), all = new Set();
  const r = { url: '', lose: 0, late: [0, 0], deaf: false, seen: [], keep: false, count: 0, bytes: 0, rnd: Math.random,
    cut() { for (const c of all) c.ws.terminate(); }, close() { r.cut(); w.close(); } };
  w.on('connection', ws => {
    const me = { ws, topics: new Set(), held: Buffer.alloc(0) }; all.add(me); ws.on('close', () => all.delete(me)); ws.on('error', () => {});
    if (r.deaf) return ws.terminate();
    ws.on('message', d => {
      me.held = Buffer.concat([me.held, d]);
      for (;;) {
        let at = 1, len = 0, by = 1, more = me.held.length > 1; if (!more) return;
        while (more) { if (at >= me.held.length) return; len += (me.held[at] & 127) * by; by *= 128; more = !!(me.held[at++] & 128); }
        if (me.held.length < at + len) return;
        const head = me.held[0], b = me.held.subarray(at, at + len); me.held = me.held.subarray(at + len);
        const kind = head >> 4;
        if (kind === 1) ws.send(pack(0x20, Buffer.from([0, 0])));
        else if (kind === 12) ws.send(pack(0xd0, Buffer.alloc(0)));
        else if (kind === 8 || kind === 10) { let k = 2, got = 0; while (k < b.length) { const [t, n] = str(b, k); kind === 8 ? me.topics.add(t) : me.topics.delete(t); k = n + (kind === 8 ? 1 : 0); got++; } ws.send(pack(kind === 8 ? 0x90 : 0xb0, Buffer.concat([b.subarray(0, 2), kind === 8 ? Buffer.alloc(got) : Buffer.alloc(0)]))); }
        else if (kind === 3) {
          const [topic] = str(b, 0), out = pack(0x30, b); r.count++; r.bytes += b.length; if (r.keep) r.seen.push({ topic, b: Buffer.from(b) });
          for (const c of all) if (c.topics.has(topic) && r.rnd() >= r.lose) { const ms = r.late[0] + r.rnd() * (r.late[1] - r.late[0]); ms ? setTimeout(() => c.ws.readyState === 1 && c.ws.send(out), ms) : c.ws.send(out); }
        } else if (kind === 14) ws.close();
      }
    });
  });
  w.on('listening', () => { r.url = `ws://127.0.0.1:${w.address().port}`; ok(r); });
});
