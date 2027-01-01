import { fly, type Ball } from '../../stage/flight';

// The ball, the ring, the board and the net, in metres. x to the right, y up, z away from whoever's shooting. No drawing.
export const R = .116, /** The ring: its height, how far away, how wide to the middle of the iron, and how thick that is. */ RY = 3.05, RZ = 4.2, RING = .285, IRON = .011, /** The board: how far, and its edges. */ BZ = RZ + RING + .14, BW = .76, BLOW = 2.93, BTOP = 3.92, FROM = { x: 0, y: 1.3, z: 0 }, DRAG = .006;
/** The steepness of every throw: 62 degrees. */ const SLOPE = 1.08;
export type Knock = { k: 'ring' | 'board' | 'net' | 'floor'; v: number };
const known = new Map<number, { v: number; t: number }>();
/** How fast a ball must leave to come down through the middle of a ring that's `x` to the side, and how long that takes. Tried out with the real ball, air and all. */
export function needs(x: number) {
  const key = Math.round(Math.abs(x) * 50), was = known.get(key); if (was) return was; const far = Math.hypot(key / 50, RZ), c = Math.cos(SLOPE), land = (v: number) => { const b: Ball = { ...FROM, vx: 0, vy: Math.sin(SLOPE) * v, vz: c * v, t: 0 }; let z = 0, t = 0; while (b.t < 4) { const y = b.y; z = b.z; t = b.t; fly(b, { drag: DRAG }); if (b.y < RY && b.vy < 0) { const k = (y - RY) / (y - b.y); return { z: z + (b.z - z) * k, t: t + (b.t - t) * k }; } } return { z: 0, t: 0 }; };
  let lo = 6, hi = 12; for (let i = 0; i < 24; i++) { const v = (lo + hi) / 2; if (land(v).z < far) lo = v; else hi = v; } const r = { v: hi, t: land(hi).t }; known.set(key, r); return r;
}

export class Shot implements Ball {
  x = FROM.x; y = FROM.y; z = FROM.z; vx: number; vy: number; vz: number; t = 0; /** It touched iron or board. */ touched = false; /** It came down through the ring. */ in = false; /** It's settled whether it went in. */ over = false; /** Bounces on the floor. */ down = 0; /** It has left the net. */ out = false; /** How it has turned, and round what. */ turn = 0; spin = -9; heard: Knock[] = []; /** When it left. */ born: number; /** Was the ball glowing? */ hot: boolean; tail: number[] = []; private stuck = 0; n: number;
  constructor(to: number, v: number, born: number, hot: boolean, n: number) { const far = Math.hypot(to - this.x, RZ), flat = Math.cos(SLOPE) * v; this.vx = (to - this.x) / far * flat; this.vz = RZ / far * flat; this.vy = Math.sin(SLOPE) * v; this.born = born; this.hot = hot; this.n = n; }
  /** Pushes it off a point it's touching. `vx`: how fast that point goes to the side. */
  private off(px: number, py: number, pz: number, reach: number, give: number, vx: number): number {
    const dx = this.x - px, dy = this.y - py, dz = this.z - pz, d = Math.hypot(dx, dy, dz); if (d >= reach || d < 1e-6) return 0; const nx = dx / d, ny = dy / d, nz = dz / d; this.x = px + nx * reach; this.y = py + ny * reach; this.z = pz + nz * reach;
    const v = (this.vx - vx) * nx + this.vy * ny + this.vz * nz; if (v < 0) { const k = (1 + (v > -.5 ? 0 : give)) * v; this.vx -= k * nx; this.vy -= k * ny; this.vz -= k * nz; } return Math.max(.001, -v);
  }
  /** One step, with the ring at `hx` and going `hv` to the side. `fine`: how many parts a step is cut into near the ring. */
  step(dt: number, hx: number, hv: number, fine = 5) {
    const close = Math.abs(this.z - RZ) < .8 && this.y > RY - .6 && this.y < BTOP + .5, n = close ? fine : 1, h = dt / n; this.turn += this.spin * dt;
    for (let i = 0; i < n; i++) {
      const was = this.y, wx = this.x, wz = this.z; fly(this, { drag: DRAG }, h); const x = hx + hv * h * (i + 1);
      if (close) {
        const px = this.x - x, pz = this.z - RZ, d = Math.hypot(px, pz) || 1e-6, a = this.off(x + px / d * RING, RY, RZ + pz / d * RING, R + IRON, .56, hv); if (a) { this.touched = true; this.spin += (this.vx * .6 - this.spin) * .2; if (a > .35) this.heard.push({ k: 'ring', v: Math.min(1, a / 5) }); }
        const b = this.off(Math.max(x - BW, Math.min(x + BW, this.x)), Math.max(BLOW, Math.min(BTOP, this.y)), BZ, R, .66, hv); if (b) { this.touched = true; if (b > .35) this.heard.push({ k: 'board', v: Math.min(1, b / 5) }); }
        if (Math.abs(this.x - x) < R + .03) { const c = this.off(x, RY - .01, Math.max(RZ + RING, Math.min(BZ, this.z)), R + .02, .4, hv); if (c) { this.touched = true; this.vx += (this.x >= x ? 1 : -1) * h * 4; } }
        // Down through the ring, and only once: where it was and where it is, on either side of it.
        if (!this.in && was >= RY && this.y < RY) { const k = (was - RY) / (was - this.y), cx = wx + (this.x - wx) * k - x, cz = wz + (this.z - wz) * k - RZ; if (Math.hypot(cx, cz) < RING) { this.in = true; this.over = true; this.heard.push({ k: 'net', v: this.touched ? .6 : 1 }); } }
        if (this.in && this.y < RY && this.y > RY - .5) { const k = Math.min(1, h * 9); this.vx += ((x - this.x) * 7 + hv - this.vx) * k; this.vz += ((RZ - this.z) * 7 - this.vz) * k; if (this.vy < -3.4) this.vy += (-3.4 - this.vy) * Math.min(1, h * 16); }
      }
    }
    if (!this.in && !this.over && (this.y < RY - .35 && this.vy < 0 || this.z > BZ + .5)) this.over = true;
    // Resting on the iron doesn't last.
    if (close && Math.hypot(this.vx, this.vy, this.vz) < .5) { this.stuck += dt; if (this.stuck > .35) { this.vz -= 1.1; this.vx += .3; this.stuck = 0; } } else this.stuck = 0;
    if (this.y < R && this.vy < 0) { this.y = R; if (this.vy < -.6) this.heard.push({ k: 'floor', v: Math.min(1, -this.vy / 7) }); this.vy *= -.68; this.vx *= .8; this.vz *= .8; this.down++; this.over = true; }
  }
}

const COLS = 12, DROP = [0, .1, .2, .3, .4], ROUND = [RING, .218, .162, .124, .104];
export const ROWS = DROP.length, STRINGS = COLS;
/** The net: twelve strings, knotted into diamonds, hanging from the ring. Each knot is pulled by its neighbours and pushed away by a ball. */
export class Net {
  /** x, y, z of every knot, row by row from the ring, x counted from the ring's middle. */ p = new Float32Array(COLS * ROWS * 3); private q = new Float32Array(COLS * ROWS * 3); private long: number[] = []; private link: number[] = []; /** How firmly each holds when pulled. Round the net they give, so a ball can squeeze through. */ private firm: number[] = []; /** The ring gives a little when it's hit: how far down its front is, and how fast that changes. */ dip = 0; dv = 0;
  constructor() {
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const a = (i + (j % 2) * .5) / COLS * 6.28319, o = (j * COLS + i) * 3; this.p[o] = Math.cos(a) * ROUND[j]; this.p[o + 1] = RY - DROP[j]; this.p[o + 2] = Math.sin(a) * ROUND[j]; } this.q.set(this.p);
    const tie = (a: number, b: number, firm: number) => { this.link.push(a, b); this.firm.push(firm); this.long.push(Math.hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2])); };
    for (let j = 1; j < ROWS; j++) for (let i = 0; i < COLS; i++) { for (const s of j % 2 ? [0, 1] : [0, -1]) tie(j * COLS + i, (j - 1) * COLS + (i + s + COLS) % COLS, .9); tie(j * COLS + i, j * COLS + (i + 1) % COLS, .22); }
    for (let i = 0; i < 200; i++) this.step(1 / 60, 0, [], 0); // Hung up well before anyone sees it.
  }
  /** The ball has just left it: its hem flips up and out, and falls back. That's the swish. `v`: how hard. */
  flip(v: number) { const { p, q } = this; for (let j = 2; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const o = (j * COLS + i) * 3, k = (j - 1) / (ROWS - 2) * v / 60, a = Math.atan2(p[o + 2], p[o]) + .5; q[o] = p[o] - Math.cos(a) * 1.5 * k; q[o + 1] = p[o + 1] - 3.1 * k * (1 + .25 * Math.sin(i * 2.4)); q[o + 2] = p[o + 2] - Math.sin(a) * 1.5 * k; } }
  /** `move`: how far the ring has gone to the side in this step. Strings stay behind a little. */
  step(dt: number, move: number, balls: { x: number; y: number; z: number }[], hx: number) {
    const { p, q, link, long, firm } = this, g = 7 * dt * dt; this.dv += (-this.dip * 900 - this.dv * 9) * dt; this.dip += this.dv * dt;
    for (let i = 0; i < COLS; i++) { const a = i / COLS * 6.28319; p[i * 3 + 1] = RY - this.dip * (.5 - Math.sin(a) * .5); }
    for (let i = COLS; i < COLS * ROWS; i++) { const o = i * 3; for (let c = 0; c < 3; c++) { const v = (p[o + c] - q[o + c]) * .975; q[o + c] = p[o + c]; p[o + c] += v; } p[o] -= move; q[o] -= move * .92; p[o + 1] -= g; }
    for (let k = 0; k < 4; k++) {
      for (let l = 0; l < long.length; l++) { const a = link[l * 2] * 3, b = link[l * 2 + 1] * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d = Math.hypot(dx, dy, dz) || 1e-6, e = (d - long[l]) / d * (d > long[l] ? firm[l] : .1), top = b < COLS * 3, s = top ? 1 : .5; p[a] -= dx * e * s; p[a + 1] -= dy * e * s; p[a + 2] -= dz * e * s; if (!top) { p[b] += dx * e * s; p[b + 1] += dy * e * s; p[b + 2] += dz * e * s; } }
      for (const b of balls) { const bx = b.x - hx, bz = b.z - RZ; if (Math.abs(bx) > .6 || Math.abs(bz) > .6 || b.y > RY + .2 || b.y < RY - .8) continue; for (let i = COLS; i < COLS * ROWS; i++) { const o = i * 3, dx = p[o] - bx, dy = p[o + 1] - b.y, dz = p[o + 2] - bz, d = Math.hypot(dx, dy, dz); if (d < R + .012 && d > 1e-5) { const e = (R + .012 - d) / d; p[o] += dx * e; p[o + 1] += dy * e; p[o + 2] += dz * e; } } }
    }
  }
}
