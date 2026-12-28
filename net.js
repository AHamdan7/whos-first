// Phones talk through free public MQTT relays. Every message goes through all of them at once,
// and repeats are dropped, so the game carries on if one relay is down.
import { uid } from './game.js';

const PUBLIC = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('relay');
const RELAYS = local ? local.split(',') : PUBLIC;

export class Link {
  constructor(code, me, onMessage, onStatus) {
    this.base = `whos-first/1/${code}`;
    this.me = me; this.seen = new Set(); this.hosting = false;
    this.clients = RELAYS.map(url => {
      const c = window.mqtt.connect(url, { clientId: 'wf' + uid() + uid(), clean: true, keepalive: 20,
        reconnectPeriod: 1500, connectTimeout: 8000, queueQoSZero: false, timerVariant: 'native' });
      c.on('connect', () => {
        c.subscribe([`${this.base}/a`, `${this.base}/p/${me}`, ...(this.hosting ? [`${this.base}/h`] : [])], () => onStatus(this.up));
      });
      c.on('close', () => onStatus(this.up));
      c.on('error', () => {});
      c.on('message', (topic, buf) => {
        let m; try { m = JSON.parse(buf.toString()); } catch { return; }
        if (!m || typeof m.k !== 'string' || typeof m.mid !== 'string' || this.seen.has(m.mid)) return;
        this.seen.add(m.mid);
        if (this.seen.size > 500) this.seen.delete(this.seen.values().next().value);
        onMessage(m, topic.slice(this.base.length + 1));
      });
      return c;
    });
  }
  get up() { return this.clients.some(c => c.connected); }
  host(on) {
    if (this.hosting === on) return;
    this.hosting = on;
    for (const c of this.clients) if (c.connected) on ? c.subscribe(`${this.base}/h`) : c.unsubscribe(`${this.base}/h`);
  }
  send(to, m) {
    const s = JSON.stringify({ ...m, mid: uid() });
    for (const c of this.clients) if (c.connected) c.publish(`${this.base}/${to}`, s);
  }
  wake() { for (const c of this.clients) if (!c.connected) c.reconnect(); }
  close() { setTimeout(() => this.clients.forEach(c => c.end(true)), 300); }
}

// This phone's clock in ms. performance.now() can't jump when the network corrects the time of day.
export const now = () => performance.timeOrigin + performance.now();
// The moment the finger landed, rather than the moment our code got round to handling it.
export function stamp(e) {
  const p = performance.now(), t = e?.timeStamp;
  return performance.timeOrigin + (t > 0 && t <= p && p - t < 1000 ? t : p);
}

// Works out the difference between this phone's clock and the host's from ping round trips.
// The quickest round trip has the least room for error, so that one is trusted.
export class Clock {
  constructor() { this.reset(); }
  reset() { this.samples = []; }
  add(t0, th) {
    const t1 = now(), rtt = t1 - t0;
    if (!(rtt >= 0 && rtt < 5000) || !Number.isFinite(th)) return;
    this.samples.push({ rtt, off: th - (t0 + t1) / 2 });
    if (this.samples.length > 12) this.samples.shift();
  }
  get best() { return this.samples.reduce((a, b) => !a || b.rtt < a.rtt ? b : a, null); }
  get ready() { return this.samples.length > 0; }
  get off() { return this.best?.off ?? 0; }
  get err() { return (this.best?.rtt ?? 400) / 4; }      // likely error, not the worst case (rtt / 2)
  get rtt() { return Math.max(0, ...this.samples.slice(-4).map(s => s.rtt)); }
}
