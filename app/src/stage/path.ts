// A shot as numbers, to show it again on every phone. Whole numbers only: for each thing, where it was first, and then how far it moved every 66 ms.
/** `n`: how many numbers one place has, if not three. `f`: the moment it first moved. */
export type Thing = { f: number; v: number[]; n?: number };
export type Path = { dt: number; p: Record<string, Thing> };
export const DT = 66, MOST = 24000;

export class Recorder {
  private p: Record<string, { at: number[]; f: number; v: number[]; still: number }> = {}; private n = 0; private owed = 0;
  /** Called with every step of the world. `things` is asked where everything is once every 66 ms. */
  tick(dt: number, things: () => Record<string, number[]>) { if (this.n) { this.owed += dt * 1000; if (this.owed < DT) return; this.owed -= DT; } this.add(things()); }
  private add(now: Record<string, number[]>) {
    for (const k in now) {
      const at = now[k].map(Math.round), t = this.p[k]; if (!t) { this.p[k] = { at, f: -1, v: [...at], still: 0 }; continue; }
      if (at.every((v, i) => v === t.at[i])) { if (t.f >= 0) t.still++; continue; }
      if (t.f < 0) t.f = this.n; for (; t.still; t.still--) for (let i = 0; i < at.length; i++) t.v.push(0);
      for (let i = 0; i < at.length; i++) t.v.push(at[i] - t.at[i]); t.at = at;
    }
    this.n++;
  }
  /** The shot, or nothing if it's too long to send. What comes to rest takes no more room. */
  end(): Path | undefined {
    const p: Path['p'] = {}; for (const k in this.p) { const t = this.p[k], n = t.at.length; p[k] = { f: Math.max(0, t.f), v: t.v, ...n !== 3 && { n } }; }
    const path = { dt: DT, p }; return JSON.stringify(path).length <= MOST ? path : undefined;
  }
}
/** Plays a shot back. `at` gives the numbers of one thing at a time in ms, moving evenly from one place to the next. */
export class Reel {
  private p: Record<string, { f: number; n: number; v: Float64Array; out: number[] }> = {}; /** How long it is, in ms. */ ms = 0;
  readonly path: Path;
  constructor(path: Path) {
    this.path = path;
    for (const k in path.p) {
      const { f, v, n = 3 } = path.p[k], a = new Float64Array(v.length); for (let i = 0; i < v.length; i++) a[i] = i < n ? v[i] : a[i - n] + v[i];
      this.p[k] = { f, n, v: a, out: new Array(n).fill(0) }; this.ms = Math.max(this.ms, (f + v.length / n - 1) * path.dt);
    }
  }
  names() { return Object.keys(this.p); }
  at(k: string, ms: number): number[] | undefined {
    const t = this.p[k]; if (!t) return; const last = t.v.length / t.n - 1, x = Math.min(last, Math.max(0, ms / this.path.dt - t.f + (t.f ? 1 : 0))), i = Math.floor(x), j = Math.min(last, i + 1);
    for (let c = 0; c < t.n; c++) t.out[c] = t.v[i * t.n + c] + (t.v[j * t.n + c] - t.v[i * t.n + c]) * (x - i); return t.out;
  }
}
/** A path from another phone: is it one? */
export const isPath = (p: any): p is Path => !!p && Number.isInteger(p.dt) && p.dt > 10 && !!p.p && typeof p.p === 'object' && Object.values(p.p).every((t: any) => Array.isArray(t?.v) && t.v.length >= (t.n ?? 3) && t.v.length % (t.n ?? 3) === 0 && t.v.every(Number.isFinite) && Number.isInteger(t.f) && t.f >= 0);
