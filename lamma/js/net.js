// Phones talk through free public message relays (the approach Who's First? uses). Each message goes through
// every relay at once and repeats are dropped, so the night carries on if one relay is down.
// Messages are scrambled with a key made from the room code, so the relay only sees noise.
import { uid } from './util.js';

const PUBLIC = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('relay');
const RELAYS = local ? local.split(',') : PUBLIC;
const enc = new TextEncoder(), dec = new TextDecoder();

async function keys(code) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('lamma-room-1'), iterations: 120000 }, base, 384));
  return { room: [...bits.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', bits.slice(16, 48), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
let lib;
const mqttLib = () => lib ??= new Promise((ok, no) => {
  if (window.mqtt) return ok(window.mqtt);
  const s = document.createElement('script'); s.src = 'vendor/mqtt.min.js';
  s.onload = () => ok(window.mqtt); s.onerror = () => { lib = null; no(new Error('mqtt')); }; document.head.append(s);
});

export class Link {
  constructor(code, me, onMessage, onStatus) {
    Object.assign(this, { me, onMessage, onStatus, seen: new Set(), hosting: false, clients: [], q: Promise.resolve(), inbox: Promise.resolve(), dead: false });
    this.ready = this.open(code).catch(e => { console.warn('link', e); onStatus(false); });
  }
  async open(code) {
    const [{ room, key }, mqtt] = await Promise.all([keys(code), mqttLib()]);
    if (this.dead) return;
    this.key = key; this.base = `lamma/1/${room}`;
    this.clients = RELAYS.map(url => {
      const c = mqtt.connect(url, { clientId: 'lm' + uid() + uid(), clean: true, keepalive: 20, reconnectPeriod: 1500, connectTimeout: 8000, queueQoSZero: false, timerVariant: 'native' });
      c.on('connect', () => { c.options.reconnectPeriod = 1500; c.subscribe([`${this.base}/a`, `${this.base}/p/${this.me}`, ...(this.hosting ? [`${this.base}/h`] : [])], () => this.onStatus(this.up)); });
      c.on('close', () => {                        // one dead relay shouldn't drain the battery, but keep trying hard if all are down
        c.options.reconnectPeriod = this.up ? Math.min(20000, c.options.reconnectPeriod * 2) : 1500; this.onStatus(this.up);
      });
      c.on('error', () => {});
      c.on('message', (topic, buf) => { this.inbox = this.inbox.then(() => this.read(topic, buf)).catch(() => {}); });
      return c;
    });
  }
  async read(topic, buf) {
    if (buf.length < 29 || buf.length > 200000) return;
    const b = new Uint8Array(buf);
    let m; try { m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.key, b.slice(12)))); } catch { return; }
    if (this.dead || !m || typeof m.k !== 'string' || typeof m.mid !== 'string' || this.seen.has(m.mid)) return;
    this.seen.add(m.mid);
    if (this.seen.size > 800) this.seen.delete(this.seen.values().next().value);
    this.onMessage(m, topic.slice(this.base.length + 1));
  }
  get count() { return [this.clients.filter(c => c.connected).length, RELAYS.length]; }
  get up() { return this.clients.some(c => c.connected); }
  host(on) {
    if (this.hosting === on) return;
    this.hosting = on;
    for (const c of this.clients) if (c.connected) on ? c.subscribe(`${this.base}/h`) : c.unsubscribe(`${this.base}/h`);
  }
  // `one` sends through a single relay, a different one each time: pictures are big, and get asked for again if lost.
  send(to, m, one) {
    const text = JSON.stringify({ ...m, mid: uid() });
    this.q = this.q.then(async () => {
      if (!this.key || !this.up) return;
      const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(text)));
      const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
      const live = this.clients.filter(c => c.connected), via = one ? [live[(this.turn = (this.turn ?? 0) + 1) % live.length]] : live;
      for (const c of via) c?.publish(`${this.base}/${to}`, window.mqtt.Buffer ? window.mqtt.Buffer.from(out) : out);
    }).catch(() => {});
  }
  wake() { for (const c of this.clients) if (!c.connected) c.reconnect(); }
  close() { this.dead = true; setTimeout(() => this.clients.forEach(c => c.end(true)), 400); }
}

// This phone's clock. It can't jump when the network corrects the time of day.
export const now = () => performance.timeOrigin + performance.now();
// The moment the finger landed, rather than the moment our code got round to it.
export function stamp(e) {
  const p = performance.now(), t = e?.timeStamp;
  return performance.timeOrigin + (t > 0 && t <= p && p - t < 1000 ? t : p);
}
// The gap between this phone's clock and the master's, from round trips. The quickest trip is trusted most.
export class Clock {
  constructor() { this.samples = []; }
  add(t0, th) {
    const t1 = now(), rtt = t1 - t0;
    if (!(rtt >= 0 && rtt < 5000) || !Number.isFinite(th)) return;
    this.samples.push({ rtt, off: th - (t0 + t1) / 2 });
    if (this.samples.length > 12) this.samples.shift();
  }
  get best() { return this.samples.reduce((a, b) => !a || b.rtt < a.rtt ? b : a, null); }
  get off() { return this.best?.off ?? 0; }
  get err() { return (this.best?.rtt ?? 400) / 4; }
}
