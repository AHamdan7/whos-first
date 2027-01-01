import { Circle, Edge, Polygon, Vec2, World as Flat, type Body } from 'planck';
import { HZ } from '../../stage/flight';

// One ball, from the hand to the last pin lying still. Everything is in metres, seen from above: x to the right, z down the lane from the foul line.
// It can be worked out ahead of what's shown, so a strike is known before it happens and the camera can slow down for it.
/** Half the lane, the ball, a pin at its widest, and where things are. */
export const LANE = .525, BALL = .108, PIN = .06, TALL = .38, HEAD = 18.29, ROW = .264, GAP = .3048, END = 19.42, WALL = .77;
const OIL = 11.2, WET = .045, DRY = .2, G = 9.8, K = 10;       // the front of the lane is oiled and the back isn't, which is why a ball bends late. K: the engine likes things of about one unit
/** Where pin `i` stands: one in front, then two, three and four. */
export const SPOTS = [0, 1, 2, 3].flatMap(r => Array.from({ length: r + 1 }, (_, i) => ({ x: (i - r / 2) * GAP, z: HEAD + r * ROW })));
export type Pins = ({ x: number; z: number } | null)[];
/** What's remembered of each: the ball is x, y, z, how far it has turned forwards and sideways; a pin is x, y, z, how far it has tipped (radians), and which way. */
export const B = 5, NUM = B + 10 * 5;
type Pin = { b: Body; i: number; down: boolean; tilt: number; vt: number; y: number; vy: number; wob: number; wt: number; size: number; gone: boolean; spin: number; x0: number; z0: number };
export type Hit = { t: number; k: 'pins' | 'gutter' | 'bump' | 'pit'; v: number };

/** The ball alone: a hand gives it speed and some turn, it slides, and then it rolls. `side`: how fast its skin moves sideways, m/s. */
export class Roller {
  x: number; z = 0; y = 0; vx: number; vz: number; rx: number; rz: number; a = 0; b = 0; gutter = 0; bump = false;
  constructor(x: number, vx: number, vz: number, side: number) { this.x = x; this.vx = vx; this.vz = vz; this.rx = side; this.rz = vz * .55; }
  /** The floor's pull on a ball that isn't rolling yet. */
  skid(dt: number) { const sx = this.vx - this.rx, sz = this.vz - this.rz, s = Math.hypot(sx, sz), a = (this.z < OIL ? WET : DRY) * G * dt; if (s < a * 3.5) { this.rx = this.vx; this.rz = this.vz; return; } this.vx -= a * sx / s; this.vz -= a * sz / s; this.rx += 2.5 * a * sx / s; this.rz += 2.5 * a * sz / s; }
  turn(dt: number) { this.a += this.rz / BALL * dt; this.b += this.rx / BALL * dt; }
  step(dt: number, bumpers: boolean) {
    this.bump = false; if (!this.gutter) { this.skid(dt); const most = LANE - BALL; if (bumpers && Math.abs(this.x) > most && this.x * this.vx > 0) { this.x = Math.sign(this.x) * most; this.vx *= -.75; this.rx *= -.4; this.bump = true; } else if (Math.abs(this.x) > LANE + .01) this.gutter = Math.sign(this.x); }
    else { const to = this.gutter * (LANE + .118); this.vx = (to - this.x) * 9; this.y = Math.max(-.1, this.y - dt * .9); this.rz = this.vz; }
    this.x += this.vx * dt; this.z += this.vz * dt; this.turn(dt);
  }
}
/** Which way to send a ball that's turning, so that it arrives where a straight one would have. Most of it: a big curl still ends up further round. */
export function lead(x: number, to: number, speed: number, side: number) { let vx = (to - x) / HEAD * speed; if (!side) return vx; const miss = (v: number) => { const r = new Roller(x, v, speed, side); while (r.z < HEAD - .1) { r.skid(1 / 60); r.x += r.vx / 60; r.z += r.vz / 60; } return r.x - to; }; const plain = vx; for (let i = 0; i < 3; i++) vx -= miss(vx) / HEAD * speed * .95; return plain + (vx - plain) * .94; }

const flatPin = (half: number) => new Polygon([[-half, -.42], [-half + .25, -.58], [half - .25, -.5], [half, -.25], [half, .25], [half - .25, .5], [-half + .25, .58], [-half, .42]].map(([x, y]) => new Vec2(x, y)));
export class Throw {
  /** Where everything was, 60 times a second. */ tape: Float32Array[] = []; hits: Hit[] = []; done = false; t = 0; /** When it reached the pins. */ met = 0; /** What fell. */ fell: number[] = [];
  readonly ball: Roller; private flat: Flat | null = null; private bb: Body | null = null; private pins: (Pin | null)[] = []; private n = 0; private out = 0; private rnd: () => number; private bumpers: boolean; private start: Pins;
  constructor(ball: Roller, pins: Pins, bumpers: boolean, rnd: () => number) { this.ball = ball; this.start = pins; this.bumpers = bumpers; this.rnd = rnd; this.keep(); }
  private set() {
    const w = this.flat = new Flat({ gravity: new Vec2(0, 0) }), r = this.rnd; for (const m of [-1, 1]) w.createBody().createFixture({ shape: new Edge(new Vec2(m * WALL * K, 17 * K), new Vec2(m * WALL * K, 21 * K)), restitution: .7, friction: .2, filterCategoryBits: 8, filterMaskBits: 6 });
    this.pins = this.start.map((s, i) => { if (!s) return null; const b = w.createBody({ type: 'dynamic', position: new Vec2((s.x + (r() - .5) * .004) * K, (s.z + (r() - .5) * .004) * K), linearDamping: 0, angularDamping: 1 }); b.createFixture({ shape: new Circle(PIN * K), density: 1.5 / (Math.PI * (PIN * K) ** 2), restitution: .74 + r() * .06, friction: .12, filterCategoryBits: 2, filterMaskBits: 15 }); return { b, i, down: false, tilt: 0, vt: 0, y: 0, vy: 0, wob: 0, wt: 0, size: 0, gone: false, spin: 0, x0: s.x, z0: s.z }; });
    const q = this.ball, b = this.bb = w.createBody({ type: 'dynamic', position: new Vec2(q.x * K, q.z * K), linearVelocity: new Vec2(q.vx * K, q.vz * K), bullet: true }); b.createFixture({ shape: new Circle(BALL * K), density: 11 / (Math.PI * (BALL * K) ** 2), restitution: .55, friction: .12, filterCategoryBits: 1, filterMaskBits: 6 });
  }
  /** A pin that was hit hard enough goes over, the way it was hit, and can take others with it. */
  private fall(p: Pin, v: number, dir: number) {
    p.down = true; p.vt = 3.2 + Math.min(9, v * 1.5) * (.85 + this.rnd() * .3); p.vy = Math.max(0, Math.min(2.4, (v - 1.6) * .34 * this.rnd())); p.b.setAngle(dir); p.b.setAngularVelocity((this.rnd() - .5) * Math.min(14, 2 + v * 2.4)); this.size(p, 0); this.hits.push({ t: this.t, k: 'pins', v: Math.min(1, v / 7) });
  }
  private size(p: Pin, n: number) { p.size = n; for (let f = p.b.getFixtureList(); f;) { const g = f.getNext(); p.b.destroyFixture(f); f = g; } const v = p.b.getLinearVelocity().clone(), a = p.b.getAngularVelocity(), half = [0, 1.1, 1.8][n]; p.b.createFixture({ shape: n ? flatPin(half) : new Circle(PIN * K), density: n ? 1.5 / (half * 2 * 1.05) : 1.5 / (Math.PI * (PIN * K) ** 2), restitution: n ? .3 : .6, friction: .15, filterCategoryBits: 4, filterMaskBits: 11 }); p.b.setLinearVelocity(v); p.b.setAngularVelocity(a); }
  /** One step. False when it's all over. */
  step(): boolean {
    if (this.done) return false; const dt = HZ, q = this.ball; this.t += dt;
    if (!this.flat) { const was = q.gutter; q.step(dt, this.bumpers); if (q.bump) this.hits.push({ t: this.t, k: 'bump', v: .4 }); if (!was && q.gutter) this.hits.push({ t: this.t, k: 'gutter', v: .6 }); if (q.z > HEAD - .45) { this.met = this.t; this.set(); if (q.gutter) this.bb!.setActive(false); } }
    else this.meet(dt);
    if (++this.n % 2 === 0) this.keep(); return !this.done;
  }
  private meet(dt: number) {
    const q = this.ball, b = this.bb!, w = this.flat!; let busy = q.z < END + .5;
    if (q.gutter || q.z > END) { if (q.gutter && q.z < END) q.step(dt, false); else { q.z += q.vz * dt * .5; q.y -= dt * 2.2; b.setActive(false); if (!this.out) { this.out = this.t; this.hits.push({ t: this.t, k: 'pit', v: .5 }); } } }
    else { const v = b.getLinearVelocity(); q.vx = v.x / K; q.vz = v.y / K; q.skid(dt); q.turn(dt); if (q.vz < 1.2) q.vz = 1.2; if (Math.abs(q.x) > LANE) { q.gutter = Math.sign(q.x); b.setActive(false); } else b.setLinearVelocity(new Vec2(q.vx * K, q.vz * K)); }
    w.step(dt, 8, 4); if (b.isActive()) { const c = b.getPosition(); q.x = c.x / K; q.z = c.y / K; }
    for (const p of this.pins) {
      if (!p || p.gone) continue; const v = p.b.getLinearVelocity(), s = Math.hypot(v.x, v.y) / K, c = p.b.getPosition(), x = c.x / K, z = c.y / K;
      if (!p.down) {
        if (s < .004 && !p.wob) continue; busy = true; const far = Math.hypot(x - p.x0, z - p.z0), dir = Math.atan2(v.y, v.x);
        if (s > .42 || far > PIN * .85 && s > .1 || s > .4 && this.rnd() < .02) { this.fall(p, s, dir); continue; }
        if (s > .1 && s > p.spin) { p.spin = s; p.wob = Math.min(.15, s * .26); p.wt = 0; p.b.setAngle(dir); } if (p.wob) { p.wt += dt; p.tilt = p.wob * Math.exp(-p.wt * 2.6) * Math.abs(Math.sin(p.wt * 9)); if (p.wt > 1.6) { p.wob = p.tilt = p.spin = 0; } }
        const k = Math.max(0, 1 - 3.4 * dt / Math.max(.001, s)); p.b.setLinearVelocity(new Vec2(v.x * k, v.y * k)); continue;
      }
      if (p.tilt < Math.PI / 2) { p.vt += Math.sin(p.tilt) * 30 * dt; p.tilt = Math.min(Math.PI / 2, p.tilt + p.vt * dt); } const n = p.tilt > 1.15 ? 2 : p.tilt > .55 ? 1 : 0; if (n !== p.size) this.size(p, n);
      const low = Math.abs(x) > LANE + .05 && z < END ? -.09 : z > END ? -1 : 0; p.vy -= G * dt; p.y += p.vy * dt; if (p.y < low) { p.y = low; p.vy = p.vy < -1.2 ? -p.vy * .25 : 0; }
      if (z > END + .55) { p.gone = true; p.b.setActive(false); continue; } const on = p.y <= low + .004, k = on ? Math.max(0, 1 - (low === -.09 ? .5 : .28) * G * dt / Math.max(.001, s)) : 1; p.b.setLinearVelocity(new Vec2(v.x * k, v.y * k)); if (on) { const a = p.b.getAngularVelocity(); p.b.setAngularVelocity(a * Math.max(0, 1 - 9 * dt / Math.max(.01, Math.abs(a)))); }
      if (s > .05 || p.tilt < 1.57 || p.y > low) busy = true;
    }
    if (!busy || this.t - this.met > 3.6) { this.done = true; this.fell = this.pins.flatMap(p => p?.down ? [p.i] : []); }
  }
  /** The pins still standing, and where: some have moved a little. */
  get left(): Pins { return this.pins.map(p => p && !p.down ? { x: p.b.getPosition().x / K, z: p.b.getPosition().y / K } : null); }
  private keep() {
    const f = new Float32Array(NUM), q = this.ball; f.set([q.x, q.y, q.z, q.a, q.b]);
    for (let i = 0; i < 10; i++) { const p = this.pins[i], s = this.start[i], o = B + i * 5; if (p) { const c = p.b.getPosition(); f.set([c.x / K, p.gone ? -9 : p.y, c.y / K, p.tilt, p.b.getAngle()], o); } else if (s) f.set([s.x, 0, s.z, 0, 0], o); else f[o + 1] = -9; }
    this.tape.push(f);
  }
}
