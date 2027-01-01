import { chance, HZ } from '../../stage/flight';

// A ball, a lane, a lip and a sloping board with rings. In metres. No drawing.
// On the lane: x to the right, y up, z away. On the board: u to the right, v up the slope, h away from it.
export const R = .04, /** Half the lane, from its middle to a rail. */ LANE = .34, /** Where a ball waits. */ START = .78, /** Where the lane starts to rise, where the lip is, and how high that is. */ RISE = 1.75, LIP = 2.02, TOP = .225, /** The board: its slope, half its width, how long it is, and how high the rings stand. */ SLOPE = .593, WIDE = .4, LONG = 1.17, WALL = .05, THIN = .006, /** Below this there's no board: everything that rolls down ends here. */ SLOT = .078;
const S = Math.sin(SLOPE), C = Math.cos(SLOPE), BZ = LIP + .015, BY = TOP - .1, G = 9.8, /** A ball that rolls gathers speed more slowly than one that falls. */ ROLL = 5 / 7;
export type Hole = { u: number; v: number; r: number; worth: number };
export const RINGS = [{ u: 0, v: .42, r: .29, worth: 20 }, { u: 0, v: .455, r: .185, worth: 30 }, { u: 0, v: .49, r: .092, worth: 40 }, { u: 0, v: .845, r: .092, worth: 50 }, { u: -.285, v: .93, r: .072, worth: 100 }, { u: .285, v: .93, r: .072, worth: 100 }];
/** In each ring, at its lowest point. */
export const HOLES: Hole[] = RINGS.map(r => ({ u: r.u, v: r.v - r.r + .066, r: .052, worth: r.worth }));
/** Two slats that keep a ball from lying down behind a corner ring. Between slat and ring is solid wood, as high as the rings. */ export const SLATS = [[.41, 1.1, .275, 1.005], [-.41, 1.1, -.275, 1.005]];
/** A place on the board, in the room. */
export const place = (u: number, v: number, h = 0): [number, number, number] => [u, BY + v * S + h * C, BZ + v * C - h * S];
/** How high the lane is at z, and how steep. */
const high = (z: number) => { const s = Math.max(0, (z - RISE) / (LIP - RISE)); return TOP * s * s; }, steep = (z: number) => Math.atan(2 * TOP * Math.max(0, z - RISE) / (LIP - RISE) ** 2);
const LEAVE = steep(LIP);
/** How fast a ball must leave the lip to come down `v` up the board, and how long that takes. */
function leap(v: number) {
  const dz = LIP - BZ, dy = TOP + R * Math.cos(LEAVE) - BY, v0 = dz * C + dy * S, h0 = dy * C - dz * S, land = (w: number) => { const a = LEAVE - SLOPE, vh = w * Math.sin(a), t = (vh + Math.sqrt(Math.max(0, vh * vh + 2 * G * C * (h0 - R)))) / (G * C); return { t, v: v0 + w * Math.cos(a) * t - G * S * t * t / 2 }; };
  let lo = 0, hi = 8; for (let i = 0; i < 26; i++) { const w = (lo + hi) / 2; if (land(w).v < v) lo = w; else hi = w; } return { w: hi, t: land(hi).t };
}
export type Knock = { k: 'board' | 'ring' | 'rail' | 'hole'; v: number };

export class Ball {
  x = 0; y = R; z = START; u = 0; v = 0; h = 0; /** Speed: on the lane along it and across, on the board u, v, h. */ private w: number; private vx: number; private vu = 0; private vv = 0; private vh = 0; t = 0; /** Where it is in its way. */ at: 'lane' | 'board' | 'in' | 'back' = 'lane'; /** The ring it fell into, when it has. */ worth = 0; /** How far it has fallen in: 0 to 1. */ gone = 0; /** How much it has turned. */ turn = 0; hole: Hole | null = null; heard: Knock[] = []; /** On the board for so long. */ private b = 0; private slow = 0; private r: () => number;
  /** A ball that will come down at u, v. Below the board if it's too weak. */
  constructor(u: number, v: number, seed = 1) { this.r = chance(seed); const weak = Math.min(0, v - .03), e = leap(Math.max(.03, v)), up = 2 * G * ROLL * TOP; this.w = Math.sqrt(Math.max(.5, (e.w * e.w + up + .3 * (LIP - START)) * (1 + weak * 1.5))); let t = e.t, z = START, w = this.w; while (z < LIP && w > .3 && t < 9) { const a = steep(z); w -= (G * ROLL * Math.sin(a) + .15) * HZ; z += w * Math.cos(a) * HZ; t += HZ; } this.vx = u / t; }
  private say(k: Knock['k'], v: number) { if (v > .12) this.heard.push({ k, v: Math.min(1, v / 2.5) }); }
  step(dt = HZ) {
    this.t += dt; if (this.at === 'lane') this.lane(dt); else if (this.at === 'board') { this.b += dt; const n = 4; for (let i = 0; i < n && this.at === 'board'; i++) this.board(dt / n); } else if (this.at === 'in') this.gone = Math.min(1, this.gone + dt * 6);
  }
  private lane(dt: number) {
    const a = steep(this.z); this.w -= (G * ROLL * Math.sin(a) + .15 * Math.sign(this.w)) * dt; this.z += this.w * Math.cos(a) * dt; this.x += this.vx * dt; this.turn += this.w * dt / R; const edge = LANE - R; if (Math.abs(this.x) > edge) { this.x = Math.sign(this.x) * edge; this.say('rail', Math.abs(this.vx) * 2); this.vx *= -.75; } this.y = high(this.z) + R * Math.cos(a);
    if (this.w < 0 && this.z <= START) { this.at = 'back'; this.z = START; return; }
    if (this.z >= LIP) { const dz = this.z - BZ, dy = this.y - BY, f = LEAVE - SLOPE; this.at = 'board'; this.u = this.x; this.v = dz * C + dy * S; this.h = dy * C - dz * S; this.vu = this.vx; this.vv = this.w * Math.cos(f); this.vh = this.w * Math.sin(f); }
  }
  /** Pushed off a point that's `reach` away at most. */
  private off(pu: number, pv: number, ph: number, reach: number, give: number, k: Knock['k']) {
    const a = this.u - pu, b = this.v - pv, c = this.h - ph, d = Math.hypot(a, b, c); if (d >= reach || d < 1e-7) return; const nu = a / d, nv = b / d, nh = c / d; this.u = pu + nu * reach; this.v = pv + nv * reach; this.h = ph + nh * reach; const s = this.vu * nu + this.vv * nv + this.vh * nh; if (s < 0) { const e = (1 + (s > -.25 ? 0 : give)) * s; this.vu -= e * nu; this.vv -= e * nv; this.vh -= e * nh; this.say(k, -s); }
  }
  private board(dt: number) {
    const low = this.h < R + .004, hole = HOLES.find(q => (this.u - q.u) ** 2 + (this.v - q.v) ** 2 < q.r * q.r), none = this.v < SLOT || !!hole, k = low && !none ? ROLL : 1; this.vv -= G * S * k * dt; this.vh -= G * C * dt; if (low && !none) { const f = 1 - .35 * dt; this.vu *= f; this.vv *= f; }
    this.u += this.vu * dt; this.v += this.vv * dt; this.h += this.vh * dt; this.turn += this.vv * dt / R;
    if (!none) { if (this.h < R) { this.h = R; if (this.vh < 0) { this.say('board', -this.vh); this.vh = this.vh < -.3 ? this.vh * -.3 : 0; } } }
    else if (hole) { const d = Math.hypot(this.u - hole.u, this.v - hole.v) || 1e-7; if (this.h < R) this.off(hole.u + (this.u - hole.u) / d * hole.r, hole.v + (this.v - hole.v) / d * hole.r, 0, R, .2, 'board'); } else if (this.h < R) this.off(this.u, SLOT, 0, R, .2, 'board');
    if (this.h < WALL + R && Math.abs(this.u) > .3 && this.v > .93 && this.v < 1.005 + (Math.abs(this.u) - .275) * .704 && Math.hypot(Math.abs(this.u) - .285, this.v - .93) > .072) { this.h = Math.min(WALL + R, this.h + dt * 1.6); this.vh = Math.max(0, this.vh); }
    if (this.h < WALL + R) { for (const q of RINGS) { const a = this.u - q.u, b = this.v - q.v, d = Math.hypot(a, b) || 1e-7; if (Math.abs(d - q.r) < R + THIN) this.off(q.u + a / d * q.r, q.v + b / d * q.r, Math.max(0, Math.min(WALL, this.h)), R + THIN, .42, 'ring'); } for (const [a, b, c, d] of SLATS) { const t = Math.max(0, Math.min(1, ((this.u - a) * (c - a) + (this.v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), pu = a + (c - a) * t, pv = b + (d - b) * t; this.off(pu, pv, Math.max(0, Math.min(WALL, this.h)), R + THIN, .3, 'ring'); } }
    if (Math.abs(this.u) > WIDE - R) { const s = Math.sign(this.u); this.u = s * (WIDE - R); if (this.vu * s > 0) { this.say('rail', this.vu * s); this.vu *= -.5; } } if (this.v > LONG - R) { this.v = LONG - R; if (this.vv > 0) { this.say('rail', this.vv); this.vv *= -.3; } } if (this.v < .035) { this.v = .035; if (this.vv < 0) this.vv *= -.2; }
    // Nothing ever lies still up here: after a moment it's nudged, one way or the other.
    if (Math.hypot(this.vu, this.vv) < .05 || this.b > 3) { this.slow += dt; if (this.slow > .22) { this.slow = 0; this.vu += (this.r() - .5) * .5; this.vv += .1; } } else this.slow = 0;
    if (this.h < -R * .6) { this.at = 'in'; this.hole = hole ?? { u: this.u, v: .035, r: .05, worth: 10 }; this.worth = this.hole.worth; this.say('hole', 1); }
    [this.x, this.y, this.z] = place(this.u, this.v, this.h);
  }
  /** Runs it to the end. */
  end() { while (this.at !== 'in' && this.at !== 'back' && this.t < 12) this.step(); return this; }
}
