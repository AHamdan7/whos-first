import { RUBBER } from '../../rules/ink.js';
import { RUB, WIDE } from './look';

// Turns the points of a drawing into ink: a smooth curve through them, thinner where the hand went fast. It knows nothing of screens. Whatever
// draws (the browser's canvas, Skia, or plain lines) is a `Brush`, so a drawing is the same on every phone.
export type Line = { n: number; c: number; w: number; /** x, y, x, y … on paper 500 by 500. */ p: number[] };
export type Brush = {
  /** Ink that stays. */ seg(x0: number, y0: number, x1: number, y1: number, w: number, c: number): void;
  /** The end of the line that's still being drawn, in place of the last one: five numbers for each piece. */ top(pieces: number[], c: number): void;
  /** Clean paper. */ wipe(): void;
  /** All of this turn's ink is down. */ done(): void;
};
type Out = (x0: number, y0: number, x1: number, y1: number, w: number) => void;
const FAST = 46, STEP = 6;

/** One line. Each piece waits for the point after it, because a curve needs to know where it's going; `tail` draws the last one meanwhile. */
export class Tracer {
  private x: number[] = []; private y: number[] = []; private w: number[] = []; private at = 0;
  constructor(private wide: number, /** Always as thick, for the rubber. */ private even = false) {}
  get n() { return this.x.length; }
  add(x: number, y: number, out: Out) {
    const i = this.x.length, far = i ? Math.hypot(x - this.x[i - 1], y - this.y[i - 1]) : 0, want = this.even ? this.wide : this.wide * (1.16 - .56 * Math.min(1, far / FAST));
    this.x.push(x); this.y.push(y); this.w.push(i ? this.w[i - 1] + (want - this.w[i - 1]) * .34 : this.wide);
    if (i >= 2) this.piece(this.at++, out);
  }
  /** What hasn't settled yet: the last piece, or a dot. */
  tail(out: Out) { const n = this.x.length; if (n === 1) out(this.x[0], this.y[0], this.x[0], this.y[0], this.w[0]); else if (n) this.piece(n - 2, out); }
  // Which way the line goes at a point. A sharp corner stays sharp.
  private way(i: number): [number, number] {
    const { x, y } = this, a = Math.max(0, i - 1), b = Math.min(x.length - 1, i + 1); if (i === a || i === b) return [0, 0];
    const ax = x[i] - x[a], ay = y[i] - y[a], bx = x[b] - x[i], by = y[b] - y[i], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by); if (!la || !lb || (ax * bx + ay * by) / (la * lb) < .2) return [0, 0];
    const k = Math.min(la, lb) / Math.hypot(ax / la + bx / lb, ay / la + by / lb); return [(ax / la + bx / lb) * k, (ay / la + by / lb) * k];
  }
  private piece(i: number, out: Out) {
    const { x, y, w } = this, x0 = x[i], y0 = y[i], x1 = x[i + 1], y1 = y[i + 1], [ax, ay] = this.way(i), [bx, by] = this.way(i + 1), n = Math.max(1, Math.min(40, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / STEP))); let px = x0, py = y0;
    for (let k = 1; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, h = 2 * t3 - 3 * t2 + 1, g = t3 - 2 * t2 + t, j = 3 * t2 - 2 * t3, l = t3 - t2, qx = h * x0 + g * ax + j * x1 + l * bx, qy = h * y0 + g * ay + j * y1 + l * by;
      out(px, py, qx, qy, w[i] + (w[i + 1] - w[i]) * t); px = qx; py = qy;
    }
  }
}

type Rec = { n: number; c: number; w: number; /** Points put down so far. */ put: number; t: Tracer; /** Drawn by this hand, so it may be ahead of what's come back. */ mine?: boolean; /** It has been in the list. */ seen?: boolean };
const NEAR = 3, SOON = 12, FAR = 26, CATCH = 280, TRAIL = 420;
/** A sheet of paper being drawn on, here or on somebody else's phone. */
export class Easel {
  private brush: Brush | null = null; private recs: Rec[] = []; private lines: Line[] = []; private live: Rec | null = null; private wait: number[] = []; private last: { x: number; y: number; t: number; in: boolean } | null = null;
  private pace = 0; private owed = 0; private trail: [number, number, number][] | null = null;
  /** Called with each new bunch of points from this hand. `end`: the finger has gone. */
  onInk: (p: number[], n: number, end: boolean) => void = () => {};

  /** Something to draw with. Everything so far is drawn on it. */
  use(b: Brush | null) { this.brush = b; this.again(); }
  /** What's on the paper now. `how`: 'now' at once, 'flow' as it comes from another phone, or how many ms the whole drawing should take. */
  show(lines: Line[], how: 'now' | 'flow' | number) {
    const was = this.recs.filter(r => r !== this.live), same = was.every((r, i) => i < lines.length ? lines[i].n === r.n && (r.mine || r.put * 2 <= lines[i].p.length) : r.mine && !r.seen); this.lines = lines; if (same) this.recs.forEach((r, i) => { if (lines[i]?.n === r.n) r.seen = true; });
    if (typeof how === 'number') { this.pace = lines.reduce((n, l) => n + l.p.length / 2, 0) / Math.max(1, how); this.again(true); return; }
    this.pace = 0; if (!same) return this.again(); if (how === 'now') this.step(1e9);
  }
  /** Draws what's due after `ms` more. True while there's more to come. */
  step(ms: number): boolean {
    if (this.trail) return this.fade();
    const b = this.brush; if (!b) return false; let left = 0; for (const [i, l] of this.lines.entries()) left += Math.max(0, l.p.length / 2 - (this.recs[i]?.put ?? 0));
    if (left <= 0) return false; this.owed += this.pace ? this.pace * ms : Math.max(1, left * Math.min(1, ms / CATCH)); let due = Math.min(left, Math.floor(this.owed)); this.owed = Math.min(1, this.owed - due); if (due < 1) return true; left -= due;
    for (let i = 0; i < this.lines.length && due > 0; i++) {
      const l = this.lines[i]; let r = this.recs[i]; if (!r) { const p = this.recs[i - 1]; if (p) this.settle(p); r = this.recs[i] = { n: l.n, c: l.c, w: l.w, put: 0, t: tracer(l.w, l.c), seen: true }; }
      for (; due > 0 && r.put * 2 < l.p.length; due--, r.put++) r.t.add(l.p[r.put * 2], l.p[r.put * 2 + 1], (a, c, d, e, w) => b.seg(a, c, d, e, w, r.c));
    }
    this.end(this.recs.at(-1)); b.done(); return left > 0;
  }
  /** Clean paper, then everything again. `slow`: from the start, as it was drawn. */
  again(slow = false) { const keep = this.live; this.recs = []; this.owed = 0; this.brush?.wipe(); if (slow) return this.brush?.done(); const p = this.pace; this.pace = 0; if (!this.step(1e9)) this.brush?.done(); this.pace = p; if (keep && !this.recs.some(r => r.n === keep.n)) this.live = null; }

  // This phone's own hand
  /** A finger comes down. `ghost`: the ink goes as soon as it's drawn. */
  down(n: number, c: number, w: number, x: number, y: number, t: number, ghost = false) { if (this.last) this.up(); this.step(1e9); const p = this.recs.at(-1); if (p && !ghost) this.settle(p); this.live = { n, c, w, put: 0, t: tracer(w, c), mine: true }; if (ghost) this.trail = []; else this.recs.push(this.live); this.put(x, y, t); this.paint(); }
  move(x: number, y: number, t: number) {
    const l = this.last; if (!this.live || !l) return;
    const far = Math.hypot(x - l.x, y - l.y); if (far < NEAR || t - l.t < SOON && far < FAR) { this.trail?.push([x, y, t]); this.over = [x, y]; return; }
    this.put(x, y, t);
  }
  /** After one or more moves: shows them. */
  paint() { if (this.trail) { this.fade(); return; } if (this.live) { this.end(this.live); this.brush?.done(); } }
  /** The finger has gone. */
  up() {
    const r = this.live; if (!r) return; if (this.over) { const [x, y] = this.over; this.put(x, y, (this.last?.t ?? 0) + SOON); } this.flush(true); if (!this.trail) { this.settle(r); this.brush?.done(); } this.live = null; this.last = null; this.over = null;
  }
  get drawing() { return !!this.live; }
  /** Hands over the points so far. */
  flush(end = false) { if (this.live && (this.wait.length || end)) { this.onInk(this.wait, this.live.n, end); this.wait = []; } }

  private over: [number, number] | null = null;
  private put(x: number, y: number, t: number) { const r = this.live!; this.last = { x, y, t, in: true }; this.over = null; this.wait.push(Math.round(x), Math.round(y)); r.put++; if (this.trail) this.trail.push([x, y, t]); else r.t.add(Math.round(x), Math.round(y), (a, c, d, e, w) => this.brush?.seg(a, c, d, e, w, r.c)); if (this.wait.length > 140) this.flush(); }
  private settle(r: Rec) { if (r.t.n) { r.t.tail((a, c, d, e, w) => this.brush?.seg(a, c, d, e, w, r.c)); this.brush?.top([], r.c); } }
  private end(r?: Rec) { if (!r) return; const p: number[] = []; r.t.tail((a, c, d, e, w) => p.push(a, c, d, e, w)); if (this.over && r === this.live) p.push(...(p.length ? p.slice(-3, -1) : this.over), ...this.over, p.at(-1) ?? WIDE[r.w]); this.brush?.top(p, r.c); }
  /** Ink that won't stay: only the last moment of it, thinner and thinner. */
  private fade(): boolean {
    const now = this.now(), l = this.trail!.filter(p => now - p[2] < TRAIL), p: number[] = []; this.trail = l; const c = this.live?.c ?? this.ghost, w = WIDE[1]; if (this.live) this.ghost = this.live.c;
    for (let i = 1; i < l.length; i++) p.push(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], Math.max(.5, w * (1 - (now - l[i][2]) / TRAIL))); if (l.length === 1) p.push(l[0][0], l[0][1], l[0][0], l[0][1], w * (1 - (now - l[0][2]) / TRAIL));
    this.brush?.top(p, c); this.brush?.done(); if (!l.length && !this.live) this.trail = null; return l.length > 0 || !!this.live;
  }
  private ghost = 0;
  now = () => performance.now();
}
const tracer = (w: number, c: number) => new Tracer(WIDE[w] * (c === RUBBER ? RUB : 1), c === RUBBER);
