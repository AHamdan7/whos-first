import { hex, join, text, utf8 } from './bytes';
import { random } from './random';

// Just enough of MQTT 3.1.1 to talk through a public relay: say hello, listen, send, stay awake. The ready-made library is 100 KB and
// needs help to run in an app; this is the little we use of it, and it's tested against the real relays (test/net/online.mjs).
const size = (n: number) => { const out: number[] = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; out.push(b); } while (n); return out; };
const str = (s: string) => { const b = utf8(s); return join(new Uint8Array([b.length >> 8, b.length & 255]), b); };
const packet = (kind: number, ...body: Uint8Array[]) => { const b = join(...body); return join(new Uint8Array([kind, ...size(b.length)]), b); };
const num = (n: number) => new Uint8Array([n >> 8 & 255, n & 255]);
const AWAKE = 20;

/** One relay. It keeps trying for as long as it's open, and asks for the same topics again each time it gets through. */
class Relay {
  ws: WebSocket | null = null; up = false; rtt = 0;
  private url: string; private pool: Relays; private held: Uint8Array = new Uint8Array(0); private tries = 0; private n = 0;
  private again: any; private late: any; private beat: any; private asked = 0; private heard = 0;
  constructor(url: string, pool: Relays) { this.url = url; this.pool = pool; this.open(); }

  open() {
    clearTimeout(this.again); if (this.ws || this.pool.shut) return;
    let ws: WebSocket; try { ws = new WebSocket(this.url, ['mqtt']); } catch { return this.retry(); }
    this.ws = ws; ws.binaryType = 'arraybuffer'; this.held = new Uint8Array(0);
    this.late = setTimeout(() => this.drop(ws), 7000);
    ws.onopen = () => this.put(packet(0x10, str('MQTT'), new Uint8Array([4, 2, 0, AWAKE]), str('l' + hex(random(9)))));
    ws.onmessage = e => { if (ws === this.ws && e.data instanceof ArrayBuffer) this.take(new Uint8Array(e.data)); };
    ws.onerror = () => {}; ws.onclose = () => this.drop(ws);
  }
  private drop(ws: WebSocket) {
    if (ws !== this.ws) return;
    clearTimeout(this.late); clearInterval(this.beat); this.ws = null; const was = this.up; this.up = false; this.asked = 0;
    ws.onmessage = ws.onclose = null; try { ws.close(); } catch { /* it's gone already */ }
    if (was) this.pool.changed(); this.retry();
  }
  // One dead relay shouldn't drain the battery, but keep trying hard if all of them are down.
  private retry() { if (this.pool.shut) return; clearTimeout(this.again); this.again = setTimeout(() => this.open(), this.pool.up ? Math.min(20000, 1000 * 2 ** this.tries++) : 700 + Math.random() * 600); }
  private put(b: Uint8Array) { try { this.ws?.send(b as Uint8Array<ArrayBuffer>); } catch { /* closing */ } }

  private take(b: Uint8Array) {
    this.heard = Date.now(); let held = this.held.length ? join(this.held, b) : b;
    for (;;) {
      let len = 0, at = 1, by = 1, more = true;
      while (more && at < 5) { if (at >= held.length) { this.held = held; return; } len += (held[at] & 127) * by; by *= 128; more = !!(held[at++] & 128); }
      if (held.length < at + len) { this.held = held; return; }
      this.read(held[0], held.subarray(at, at + len)); held = held.subarray(at + len);
      if (!held.length) { this.held = new Uint8Array(0); return; }
    }
  }
  private read(head: number, b: Uint8Array) {
    const kind = head >> 4;
    if (kind === 2) {
      if (b[1]) return void (this.ws && this.drop(this.ws));
      clearTimeout(this.late); this.up = true; this.tries = 0; this.listen(this.pool.topics); this.pool.changed(); this.ping();
      clearInterval(this.beat); this.beat = setInterval(() => this.ping(), 9000);
    } else if (kind === 3) {
      const n = b[0] << 8 | b[1], skip = head & 6 ? 2 : 0; this.pool.heard(text(b.subarray(2, 2 + n)), b.slice(2 + n + skip));
    } else if (kind === 13 && this.asked) { this.rtt = Date.now() - this.asked; this.asked = 0; }
  }
  // A phone that changed from Wi-Fi to mobile isn't told its line is dead. No answer to a ping says so.
  private ping() {
    if (!this.up) return; const ws = this.ws!;
    this.asked = Date.now(); this.put(new Uint8Array([0xc0, 0])); const t = this.asked;
    setTimeout(() => { if (ws === this.ws && this.heard < t) this.drop(ws); }, 6000);
  }
  /** Back from sleep: a line that looks open may be dead, so check at once. */
  wake() { this.tries = 0; if (!this.ws) this.open(); else if (this.up) { const ws = this.ws; this.ping(); const t = this.asked; setTimeout(() => { if (ws === this.ws && this.heard < t) this.drop(ws); }, 1800); } }
  listen(topics: string[]) { if (this.up && topics.length) this.put(packet(0x82, num(this.n = this.n % 65000 + 1), ...topics.flatMap(t => [str(t), new Uint8Array(1)]))); }
  unlisten(topic: string) { if (this.up) this.put(packet(0xa2, num(this.n = this.n % 65000 + 1), str(topic))); }
  send(topic: string, b: Uint8Array) { if (this.up) this.put(packet(0x30, str(topic), b)); }
  close() { clearTimeout(this.again); clearTimeout(this.late); clearInterval(this.beat); const ws = this.ws; this.ws = null; this.up = false; if (ws) { ws.onmessage = ws.onclose = null; try { ws.send(new Uint8Array([0xe0, 0])); ws.close(); } catch { /* gone */ } } }
}

/** All the relays at once. Each message goes through every one and repeats are dropped, so the night carries on if one is down. */
export class Relays {
  list: Relay[] = []; shut = false;
  private on = new Map<string, (b: Uint8Array) => void>(); private seen = new Set<string>(); private turn = 0; private tell: () => void;
  constructor(urls: string[], changed: () => void) { this.tell = changed; this.list = urls.map(u => new Relay(u, this)); }
  get topics() { return [...this.on.keys()]; }
  get up() { return this.list.filter(r => r.up).length; }
  get rtt() { const l = this.list.filter(r => r.up && r.rtt); return l.length ? Math.min(...l.map(r => r.rtt)) : 0; }
  changed() { if (!this.shut) this.tell(); }
  heard(topic: string, b: Uint8Array) {
    const f = this.on.get(topic); if (!f || b.length < 13 || b.length > 300000) return;
    let id = ''; for (let i = 0; i < 12; i++) id += String.fromCharCode(b[i]);
    if (this.seen.has(id)) return; this.seen.add(id); if (this.seen.size > 1500) this.seen.delete(this.seen.values().next().value!);
    f(b);
  }
  listen(topic: string, f: (b: Uint8Array) => void) { const had = this.on.has(topic); this.on.set(topic, f); if (!had) for (const r of this.list) r.listen([topic]); }
  unlisten(topic: string) { if (this.on.delete(topic)) for (const r of this.list) r.unlisten(topic); }
  /** `one` sends through a single relay, a different one each time: pictures are big, and get asked for again if lost. */
  send(topic: string, b: Uint8Array, one = false) { const live = this.list.filter(r => r.up); if (!live.length) return; for (const r of one ? [live[this.turn++ % live.length]] : live) r.send(topic, b); }
  wake() { for (const r of this.list) r.wake(); }
  close() { this.shut = true; setTimeout(() => this.list.forEach(r => r.close()), 300); }
}
