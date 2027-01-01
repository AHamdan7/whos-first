import { from64, to64 } from './bytes';
import { openJson, sealJson } from './lock';
import { random } from './random';

// If the master's phone goes away in the middle of a game, someone else carries on with every card and score as it was. But no phone may
// hold other people's secrets, so the spare is split in two: one phone keeps a copy of the whole game, locked, and another keeps its key.
// Neither can read anything alone. The one with the key gives it only after hearing nothing from the master for a while, like the one who asks.
type Parts = Record<string, string>;
const uid = () => to64(random(6));

/** On the master's phone. The key goes again every few seconds: a page that was opened again has lost it. `beat` is called about once a second, and sends only what changed since the last time. */
export class Spare {
  gen = ''; holder = ''; keeper = '';
  private key = new Uint8Array(0); private was: Parts = {}; private n = 0; private ok = 0; private at = 0; private told = 0;
  stop() { this.gen = this.holder = this.keeper = ''; }
  /** `two`: the steadiest phones, best first. */
  beat(parts: Parts, two: string[], send: (id: string, m: object) => void) {
    const t = Date.now(); if (two.length < 2) return this.stop();
    if (!this.gen || !two.includes(this.holder) || !two.includes(this.keeper)) {
      [this.holder, this.keeper] = two; this.gen = uid(); this.key = random(32); this.was = {}; this.n = this.ok = 0; this.told = 0;
    }
    if (t - this.told > 5000) send(this.keeper, { k: 'shard', gen: this.gen, key: to64(this.key), holder: this.holder });
    const whole = !this.n || this.ok < this.n && t - this.at > 1800, now: Parts = {}; let some = false;      // the last piece never arrived: send everything again
    if (!whole && this.ok < this.n) return;
    for (const k in parts) if (whole || this.was[k] !== parts[k]) { now[k] = parts[k]; some = true; }
    const gone = whole ? [] : Object.keys(this.was).filter(k => !(k in parts));
    if (!some && !gone.length) return;
    this.was = { ...parts }; this.n++; this.at = t;
    send(this.holder, { k: 'copy', gen: this.gen, keeper: this.keeper, n: this.n, ...(whole ? { all: 1 } : {}), b: to64(sealJson(this.key, { now, gone })) });
  }
  heard(id: string, m: any) { if (m.gen !== this.gen) return; if (m.key && id === this.keeper) this.told = Date.now(); else if (m.n === this.n && id === this.holder) this.ok = m.n; }
}

/** On everyone else's phone: the locked copy, or the key to somebody else's. */
export class Half {
  copy: { gen: string; keeper: string; n: number; list: string[] } | null = null;
  shard: { gen: string; key: string; holder: string } | null = null;
  take(m: any): object | null {
    if (m.k === 'shard') { this.shard = { gen: m.gen, key: m.key, holder: m.holder }; if (this.copy?.gen === m.gen) this.copy = null; return { k: 'got', gen: m.gen, key: 1 }; }
    if (m.all) { if (this.shard?.gen === m.gen) return null; this.copy = { gen: m.gen, keeper: m.keeper, n: m.n, list: [m.b] }; }
    else if (this.copy?.gen === m.gen && m.n === this.copy!.n + 1) { this.copy!.n = m.n; this.copy!.list.push(m.b); }
    else if (!(this.copy?.gen === m.gen && m.n <= this.copy!.n)) return null;
    return { k: 'got', gen: m.gen, n: m.n };
  }
  drop() { this.copy = this.shard = null; }
  /** Puts the copy back together with the key. */
  open(gen: string, key: string): Parts | null {
    const k = from64(key); if (!k || this.copy?.gen !== gen) return null;
    const out: Parts = {}; for (const s of this.copy!.list) { const b = from64(s), v = b && openJson(k, b); if (!v) return null; Object.assign(out, v.now); for (const g of v.gone) delete out[g]; }
    return out;
  }
}
