import { fly, type Ball } from '../../stage/flight';

// The table, ten glasses on it, and a ball. In metres: x to the right, y up from the table, z away. No drawing.
export const R = .021, /** A glass: half its width at the top and at the foot, its height, and how high the lemonade stands. */ TOP = .055, FOOT = .041, TALL = .118, FULL = .082, GLASS = .004, /** Where a ball leaves the hand. */ HAND = { x: 0, y: .69, z: .1 }, /** Half the table's width, and its far end. */ WIDE = .46, END = 2.42;
const SLOPE = .45, DRAG = .03, GAP = .12, DEEP = .104, /** How much of its speed a ball keeps when it bounces on the table: up, and along. */ UP = .7, ON = .6;
export type Cup = { i: number; x: number; z: number; /** Where it's sliding to. */ tx: number; tz: number; /** It trembles when it's hit. */ shake: number };
const rows = (n: number, z: number) => Array.from({ length: n }, (_, r) => Array.from({ length: r + 1 }, (_, i) => [(i - r / 2) * GAP, z + r * DEEP])).flat();
/** Where the glasses stand: ten of them, and closer together when there are six and three. */
export const SHAPES: Record<number, number[][]> = { 10: rows(4, 1.72), 6: rows(3, 1.77), 3: rows(2, 1.82) };
export type Knock = { k: 'glass' | 'table' | 'in'; v: number };

export class Toss implements Ball {
  x = HAND.x; y = HAND.y; z = HAND.z; vx: number; vy: number; vz: number; t = 0; /** It bounced on the table before it touched a glass. */ bounced = false; private touched = false; /** The glass it's in. */ cup: Cup | null = null; /** Nothing more can come of it. */ over = false; down = 0; turn = 0; heard: Knock[] = []; /** Where it last hit the table. */ mark = { x: 0, z: 0, t: 9 }; /** Seconds in the lemonade. */ wet = 0; n: number;
  /** A ball that would come down `far` away, as high as a glass, and `to` to the side there. */
  constructor(to: number, far: number, n = 0) { const d = Math.hypot(to, far - this.z), v = speed(d); this.n = n; this.vy = Math.sin(SLOPE) * v; this.vx = to / d * Math.cos(SLOPE) * v; this.vz = (far - this.z) / d * Math.cos(SLOPE) * v; }
  private off(nx: number, ny: number, nz: number, deep: number, give: number) { this.x += nx * deep; this.y += ny * deep; this.z += nz * deep; const v = this.vx * nx + this.vy * ny + this.vz * nz; if (v >= 0) return 0; const k = (1 + (v > -.3 ? 0 : give)) * v; this.vx -= k * nx; this.vy -= k * ny; this.vz -= k * nz; return -v; }
  step(dt: number, cups: Cup[], fine = 4) {
    this.turn += dt * 11; this.mark.t += dt; if (this.cup) { this.sink(dt); return; } const low = this.y < TALL + .12, n = low ? fine : 1, h = dt / n;
    for (let i = 0; i < n; i++) {
      const was = this.y, wx = this.x, wz = this.z; fly(this, { drag: DRAG }, h);
      if (low) for (const c of cups) {
        const dx = this.x - c.x, dz = this.z - c.z, d = Math.hypot(dx, dz) || 1e-7; if (d > TOP + R + .02) continue;
        // In, if it comes down through the top, inside the rim. Once its middle is below the rim there's no way back out.
        if (was >= TALL && this.y < TALL) { const k = (was - TALL) / (was - this.y), cx = wx + (this.x - wx) * k - c.x, cz = wz + (this.z - wz) * k - c.z; if (Math.hypot(cx, cz) < TOP - GLASS) { this.cup = c; this.over = true; this.heard.push({ k: 'in', v: 1 }); return; } }
        // the rim: a ring of glass
        const ax = this.x - c.x - dx / d * TOP, ay = this.y - TALL, az = this.z - c.z - dz / d * TOP, a = Math.hypot(ax, ay, az) || 1e-7; if (a < R + GLASS) { const v = this.off(ax / a, ay / a, az / a, R + GLASS - a, .45); if (v > .15) { this.heard.push({ k: 'glass', v: Math.min(1, v / 3) }); c.shake = Math.min(1, v / 2.5); } this.touched = true; }
        // its side
        else if (this.y < TALL && this.y > 0) { const wall = FOOT + (TOP - FOOT) * this.y / TALL, deep = wall + R - d; if (deep > 0) { const v = this.off(dx / d, 0, dz / d, deep, .5); if (v > .15) { this.heard.push({ k: 'glass', v: Math.min(1, v / 3) }); c.shake = Math.min(1, v / 2.5); } this.touched = true; } }
      }
      if (this.y < R && this.vy < 0 && this.z < END && Math.abs(this.x) < WIDE) { const v = -this.vy; this.y = v < .35 ? R : R + (R - this.y) * UP; if (v > .3) this.heard.push({ k: 'table', v: Math.min(1, v / 4) }); this.vy = v < .35 ? 0 : v * UP; this.vx *= ON; this.vz *= ON; if (!this.down++ && !this.touched) this.bounced = true; else this.over = true; this.mark = { x: this.x, z: this.z, t: 0 }; }
    }
    if (this.y < -.1 || this.t > 4) this.over = true;
  }
  /** In the glass: down through the lemonade, up again, and it floats. */
  private sink(dt: number) {
    const c = this.cup!, was = this.wet; this.wet += dt; const s = this.wet, room = FOOT + (TOP - FOOT) * Math.max(0, this.y) / TALL - R - GLASS; void was; this.y += this.vy * dt; const deep = FULL - this.y; this.vy += (-9.8 + (deep > -R ? Math.min(1, (deep + R) / (2 * R)) * 21 : 0)) * dt; if (deep > 0) this.vy *= Math.exp(-dt * 9); this.vx *= Math.exp(-dt * 7); this.vz *= Math.exp(-dt * 7); this.x += this.vx * dt; this.z += this.vz * dt; this.y = Math.max(R + .006, this.y);
    const dx = this.x - c.x, dz = this.z - c.z, d = Math.hypot(dx, dz) || 1e-7; if (d > room) { this.x = c.x + dx / d * room; this.z = c.z + dz / d * room; this.vx *= -.4; this.vz *= -.4; } void s;
  }
}
/** How fast for so many metres, to come down as high as a glass. Found by trying, air and all, and remembered. */
const SPEEDS: number[] = [];
function speed(d: number) { const q = Math.max(.2, Math.min(3.4, d)) * 50, i = Math.floor(q), of = (i: number) => SPEEDS[i] ??= (() => { let lo = .5, hi = 9; for (let k = 0; k < 22; k++) { const v = (lo + hi) / 2, b: Ball = { x: 0, y: HAND.y, z: 0, vx: 0, vy: Math.sin(SLOPE) * v, vz: Math.cos(SLOPE) * v, t: 0 }; let y = b.y, z = 0; while (b.y > TALL || b.vy > 0) { y = b.y; z = b.z; fly(b, { drag: DRAG }); } z += (b.z - z) * (y - TALL) / (y - b.y); if (z < i / 50) lo = v; else hi = v; } return hi; })(); return of(i) + (of(i + 1) - of(i)) * (q - i); }
/** For a throw that bounces first: where it comes down afterwards, for how far it was thrown. */
const HOPS: number[] = [];
export function hop(far: number) { const q = Math.max(.5, Math.min(1.7, far)) * 50, i = Math.floor(q), of = (i: number) => HOPS[i] ??= (() => { const b = new Toss(0, i / 50); while (b.down < 1 && b.t < 4) b.step(1 / 120, []); let y = b.y, z = b.z; while (b.down < 2 && (b.y > TALL || b.vy > 0) && b.t < 4) { y = b.y; z = b.z; b.step(1 / 120, []); } return z + (b.z - z) * Math.min(1, (y - TALL) / (y - b.y || 1)); })(); return of(i) + (of(i + 1) - of(i)) * (q - i); }
/** And the other way round: how far to throw for it to hop to `z`. */
export function toHop(z: number) { let lo = .6, hi = 1.69; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (hop(m) < z) lo = m; else hi = m; } return hi; }
