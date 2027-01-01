import { ease, ramp } from '../../stage/camera';
import { throwBall } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World } from '../../stage/World';
import { blend } from '../../stage/blend';
import { LOOK } from './look';

/** The target's size, its middle's height, and one ring, in metres. */
export const R = .61, HIGH = 1.35, RING = R / 10;
export const SPEED = 30, WIND = .1; const FALL = 3;       // a light arrow: it flies in a low arc, which looks better than a real one's
 const FULL = .7, GOLD = RING * .5, LAMPS = [5, 13, 21, 29, 37, 45, 53];
/** What a hit this far from the middle is worth: ten times its ring, and one more in the gold centre. */
export const worth = (r: number) => r > R ? 0 : (10 - Math.min(9, Math.floor(r / RING))) * 10 + (r < GOLD ? 1 : 0);
/** How unsteady a hand is, in rings, this many seconds after it began to draw: it settles in a second, and tires after four. */
export const unsteady = (s: number, easy: boolean) => (easy ? .55 : 1) * (3.8 + 2.6 * Math.exp(-s * 3) + Math.max(0, s - 4) * 1.2);

type Arrow = { x: number; y: number; /** Which way it was going: how far it leans. */ dx: number; dy: number; v: number; i: number };
export class Range extends World {
  phase: 'ready' | 'draw' | 'fly' | 'stuck' | 'rest' = 'ready';
  /** Where the sight is, from the middle of the target, in metres, before the hand's unsteadiness. */ ax = 0; ay = 0; /** Seconds since it began to draw. */ held = 0; /** 0 to 1: how far the bow is drawn. */ pull = 0;
  arrow = { x: 0, y: 1.5, z: .6, dx: 0, dy: 0 }; stuck: Arrow[] = []; private flight: ReturnType<typeof throwBall> | null = null; private ft = 0; private wait = 0; private fx = 0; private fy = 0; private y0 = 0; private low = false; private v = 0;
  private view = { z: 0, s: 0, x: 0, y: .25 }; private i0 = -1; private ring = 0; /** 0: the bow rests. 1: it's up. */ private raised = 0;

  get i() { return this.reel ? this.reel.at('shot', 0)![0] : Math.min(5, this.p.list.length - (this.phase === 'stuck' || this.phase === 'rest' ? 1 : 0)); }
  get far() { return this.p.course.far[this.i >> 1]; } get wind() { return this.p.seed.w[this.i] as number; } get busy() { return this.phase === 'fly'; }
  /** The hand's own movement, in metres: never the same twice, but it can't be used to cheat either, as it isn't shown anywhere else. */
  sway(s = this.held) { const k = unsteady(s, this.p.easy) * RING * (this.p.calm ? .8 : 1), q = this.p.seed.s % 97 + this.i * 7; return { x: k * (.62 * Math.sin(s * 2.1 + q) + .38 * Math.sin(s * 4.7 + q * 2)), y: k * (.62 * Math.sin(s * 2.7 + q * 3) + .38 * Math.sin(s * 3.9 + q)) }; }
  get sight() { const s = this.sway(); return { x: this.ax + s.x, y: this.ay + s.y }; }
  /** How large the target is while aiming: points a metre. Nearer ones are larger, but not by all that much. */
  get zoom() { return Math.min(this.room.w, this.room.h * .7) * .3 * Math.pow(18 / this.far, .42) / R; }

  // --- the finger ---
  down(x: number, y: number) {
    if (this.p.locked || this.p.done || this.phase !== 'ready' || this.reel) return; this.phase = 'draw'; this.held = 0; this.pull = 0; this.fx = x; this.fy = this.y0 = y; this.low = false; const q = this.p.seed.s / 1e6 * 6.28 + this.i * 2.4; this.ax = Math.cos(q) * RING * 3.5; this.ay = -RING * (4.5 + Math.sin(q) * 1.5); this.p.feel('deal'); this.p.hud({ now: 'now.aim', args: undefined });
  }
  move(x: number, y: number) {
    if (this.phase !== 'draw') return; const k = (this.p.easy ? .75 : 1) / this.zoom, most = R * 1.7; this.ax = Math.max(-most, Math.min(most, this.ax + (x - this.fx) * k)); this.ay = Math.max(-most, Math.min(most, this.ay - (y - this.fy) * k)); this.fx = x; this.fy = y;
    const low = y > Math.max(this.room.y + this.room.h, this.y0) + 40; if (low !== this.low) { this.low = low; this.p.hud({ now: low ? 'now.lower' : 'now.aim' }); }
  }
  up() {
    if (this.phase !== 'draw') return; if (this.low || this.pull < .35 || this.p.locked) return this.cancel();
    const { x, y } = this.sight; this.loose(x, y, this.pull);
  }
  cancel() { if (this.phase === 'draw') { this.phase = 'ready'; this.p.hud({ now: 'now.play' }); } }
  /** Lets an arrow go. It's aimed so that it would hit exactly there, if the bow is fully drawn and there's no wind. */
  loose(x: number, y: number, pull: number) {
    const far = this.far, T = (far - .6) / SPEED, k = .6 + .4 * pull; this.flight = throwBall({ x: 0, y: 1.5, z: .6, vx: x / T * k, vy: ((HIGH + y - 1.5) / T + FALL / 2 * T) * k, vz: SPEED * k }, { g: FALL, wind: this.wind * WIND }, b => b.z >= far || b.y < 0);
    const e = this.flight.end, over = e.z >= far ? (e.z - far) / e.vz : 0; e.x -= e.vx * over; e.y -= e.vy * over; e.z -= e.vz * over;       // it stops in the target, not a step behind it
    const r = Math.hypot(e.x, e.y - HIGH); this.v = e.z >= far - .01 ? worth(r) : 0; this.ft = 0; this.phase = 'fly'; this.p.feel('whoosh'); this.begin(x, y, pull);
  }
  private aim = [0, 0, 0]; private begin(x: number, y: number, pull: number) { this.aim = [x * 1000, y * 1000, pull * 100]; }
  /** The shot as it's shown again: which arrow, what it was worth, where the sight was. The flight is worked out afresh from that, so a few numbers are enough. */
  private path(): Path { return { dt: 66, p: { shot: { f: 0, v: [this.i, this.v, 0] }, aim: { f: 0, v: this.aim.map(Math.round) } } }; }

  watch(path: Path) { super.watch(path); this.held = 1.4; this.pull = 1; const [x, y] = this.reel!.at('aim', 0)!; this.ax = x / 1000; this.ay = y / 1000; this.phase = 'draw'; this.view = { z: 0, s: this.zoom * .7, x: 0, y: 0 }; }

  step(dt: number) {
    const p = this.p; if (this.i !== this.i0) { this.i0 = this.i; p.hud({ wind: this.wind, far: this.far, i: this.i }); } this.ring = Math.max(0, this.ring - dt);
    if (this.reel) { if (this.phase === 'draw' && this.t > 1.5) { const [x, y, k] = this.reel.at('aim', 0)!; this.v = this.reel.at('shot', 0)![1]; const v = this.v; this.loose(x / 1000, y / 1000, k / 100); this.v = v; } }
    else if (this.phase === 'draw') { this.held += dt; this.pull = ramp(this.held, 0, FULL); if (p.locked) this.cancel(); }
    this.raised = ease(this.raised, this.phase === 'draw' ? 1 : 0, dt, 14);
    if (this.phase === 'fly') {
      this.ft += dt * (this.reel ? .45 : 1); const f = this.flight!, b = f.at(this.ft); Object.assign(this.arrow, { x: b.x, y: b.y, z: b.z, dx: b.vx / b.vz, dy: b.vy / b.vz });
      if (this.ft >= f.secs) { const e = f.end, hit = e.z >= this.far - .01 && Math.hypot(e.x, e.y - HIGH) < R * 1.12; if (hit || e.y <= .02) this.stuck.push({ x: e.x, y: e.y, dx: this.arrow.dx, dy: this.arrow.dy, v: this.v, i: this.i }); const v = this.v; if (!this.reel) { const path = this.path(); this.phase = 'stuck'; this.wait = 1.5; this.ring = 1.5; p.shot(v, path); p.feel(v >= 90 ? 'good' : 'hit'); p.hud({ now: v ? 'now.hit' : 'now.miss', args: { n: Math.floor(v / 10) }, last: v }); } else { this.phase = 'rest'; this.ring = 9; p.feel('hit'); } }
    }
    if (this.phase === 'stuck') { this.wait -= dt; if (this.wait <= 0) { this.phase = p.done ? 'rest' : 'ready'; if (!p.done) { if (!(p.list.length % 2)) this.stuck = []; p.hud({ now: 'now.play', args: undefined }); } } }
    // The camera: wide while waiting, close while aiming, behind the arrow as it flies. `s` is how large a metre is at the target.
    const c = this.view, on = this.phase, near = this.far - 3.4, q0 = Math.min(.9, c.s / 250), z = on === 'fly' ? Math.min(near, Math.max(0, (this.arrow.z - q0 * this.far) / (1 - q0))) : on === 'stuck' || on === 'rest' && this.reel ? near : 0, aim = on === 'draw';
    const s = aim ? this.zoom : on === 'ready' || on === 'rest' && !this.reel ? this.zoom * .42 : this.zoom * (this.reel ? 1.15 : 1.02), q = aim ? this.sight : null; c.z = ease(c.z, z, dt, 5); c.s = c.s ? ease(c.s, s, dt, aim ? 7 : 5) : s; c.x = ease(c.x, q ? q.x * .35 : 0, dt, 6); c.y = ease(c.y, q ? q.y * .35 : on === 'ready' || on === 'rest' && !this.reel ? .12 : 0, dt, 6);
  }

  // --- the picture ---
  draw(pen: Pen) {
    const { cam, w, h, p, room } = this, L = LOOK[p.dark ? 'dark' : 'light'], far = this.far, v = this.view, mx = room.x + room.w / 2, my = room.y + room.h * .46; cam.x = 0; cam.y = 1.6; cam.z = v.z; cam.f = v.s * (far - v.z); cam.hold(v.x, HIGH + v.y, far, mx, my);
    const sky = cam.cy, wood = p.look.wood, deep = p.look.deep, t = this.t;
    // sky, hills and trees, far enough not to move much
    pen.fade(0, sky - h * 1.1, w, h * 1.1 + 2, L.sky, { at: [0, .45, .82, 1] }); pen.rect(0, sky, w, Math.max(0, h - sky), L.near);
    if (p.dark) for (let i = 0; i < 26; i++) { const x = (i * 97 % 101) / 101 * w, y = sky - h * (.08 + (i * 53 % 89) / 89 * .75); pen.disc(x, y, .6 + i % 3 * .35, L.star, .35 + .3 * Math.sin(t * .8 + i)); }
    pen.soft(w * .78, sky - h * .25, 90, 90, L.moon, p.dark ? .22 : .7); pen.disc(w * .78, sky - h * .25, p.dark ? 15 : 20, L.moon, p.dark ? .95 : .9);
    const k = 1 + (v.s / this.zoom - .42) * .35; this.hills(pen, L.far, sky, 46 * k, 1.7, .4, k); this.hills(pen, L.hill, sky, 26 * k, 2.9, 2.2, k); pen.soft(mx, sky, w * .9, 60 * k, p.dark ? L.glow : L.haze, p.dark ? .16 : .55);
    // the ground: mown in stripes
    const g: number[] = [], G = (a: number[], c: string, al = 1) => pen.poly(cam.poly(a, g), c, al); G([-60, 0, 0, 60, 0, 0, 60, 0, 300, -60, 0, 300], L.grass[0]);
    for (let z = Math.floor(v.z / 4) * 4, n = z / 4; z < 64; z += 4, n++) { const q = blend(L.lane[n & 1], L.haze, z / 110), o = blend(L.grass[n & 1], L.haze, z / 110); G([-60, 0, z, 60, 0, z, 60, 0, z + 4, -60, 0, z + 4], o); G([-2.3, 0, z, 2.3, 0, z, 2.3, 0, z + 4, -2.3, 0, z + 4], q); }
    pen.fade(0, sky, w, 70 * k, [L.haze, L.haze + '00'], { a: p.dark ? .5 : .6 });
    // behind the target, from the back to the front: trees, lamps
    for (let i = 9; i >= 0; i--) { const z = 62 - i * 0 - (9 - i) * 5.6; for (const x of [-7.5 - i % 3 * 1.6, 7.9 + (i + 1) % 3 * 1.7]) if (z < far - 1 || z > far) this.tree(pen, x, z, 5.4 + i * 37 % 5 * .45, L); }
    for (let i = LAMPS.length - 1; i >= 0; i--) if (LAMPS[i] >= far) this.lamp(pen, LAMPS[i], L);
    this.target(pen, L, wood, deep);
    for (let i = LAMPS.length - 1; i >= 0; i--) if (LAMPS[i] < far) this.lamp(pen, LAMPS[i], L);
    if (this.phase === 'fly' && cam.see(this.arrow.x, this.arrow.y, this.arrow.z)) this.shaft(pen, this.arrow.x, this.arrow.y, this.arrow.z, this.arrow.dx, this.arrow.dy, L);
    if (this.phase === 'draw' || this.phase === 'ready' && !p.done) { const up = this.raised, x = room.x + room.w / 2, y = room.y + room.h * .8; if (up > .98) this.bow(pen, L, wood, deep); else pen.put(x, y, 1, 1, -58 * (1 - up), () => pen.put(-x, -y, 1, 1, 0, () => this.bow(pen, L, wood, deep))); }
    // the edges are always the darkest, so the scores can sit there
    pen.fade(0, 0, w, room.y + 30, [p.look.bg, p.look.bg + 'D0', p.look.bg + '00'], { at: [0, .6, 1] }); const low = h - room.y - room.h + 40; pen.fade(0, h - low, w, low, [p.look.bg + '00', p.look.bg + 'E0'], {}); pen.soft(mx, my, Math.max(w, 300) * 1.1, h * .8, L.edge + '00', 0);
  }
  private hills(pen: Pen, c: string, y: number, high: number, waves: number, from: number, k: number) { const a = [-10, y + 2], n = 22; for (let i = 0; i <= n; i++) { const x = (i / n - .5) / k; a.push(this.w * i / n, y - high * (.55 + .3 * Math.sin(x * 6.3 * waves + from) + .15 * Math.sin(x * 15 * waves + from * 3))); } a.push(this.w + 10, y + 2); pen.poly(a, c); }
  private tree(pen: Pen, x: number, z: number, high: number, L: typeof LOOK.dark) {
    const { cam } = this; if (!cam.see(x, 0, z) || cam.k < 1) return; const { px, py, k } = cam; if (px < -60 * k || px > this.w + 60 * k) return; const a = high * k, b = k * .62, c = blend(L.tree, L.haze, z / 120), lit = blend(L.treeLit, L.haze, z / 120), s = this.p.calm ? 0 : Math.sin(this.t * .7 + x) * b * .06;
    pen.soft(px + b * .6, py, b * 2, b * .5, L.shade, this.p.dark ? .5 : .22); const half = (m: number) => [px + s, py - a, px + b * .5 * m + s * .7, py - a * .72, px + b * .92 * m, py - a * .36, px + b * .8 * m, py - a * .12, px + b * .2 * m, py, px, py]; pen.poly([...half(-1), px + b * .2, py, px + b * .8, py - a * .12, px + b * .92, py - a * .36, px + b * .5 + s * .7, py - a * .72], c); pen.poly(half(-1), lit, .55);
  }
  private lamp(pen: Pen, z: number, L: typeof LOOK.dark) {
    const { cam } = this, dark = this.p.dark; for (const x of [-2.75, 2.75]) {
      if (!cam.see(x, 0, z) || cam.k > 900) continue; const { px, py, k } = cam; if (px < -2 * k || px > this.w + 2 * k) continue; const c = blend(L.post, L.haze, z / 130), y = py - 1.7 * k, r = .13 * k, f = 1 + (this.p.calm ? 0 : .05 * Math.sin(this.t * 7 + z * 3 + x));
      if (dark) pen.soft(px, py, 1.7 * k, .34 * k, L.glow, .3 * f); else pen.soft(px + .35 * k, py, .6 * k, .07 * k, L.shade, .28); pen.line(px, py, px, y, Math.max(1, .05 * k), c);
      pen.line(px, y, px + (x < 0 ? .22 : -.22) * k, y, Math.max(1, .04 * k), c); const lx = px + (x < 0 ? .22 : -.22) * k, ly = y + .2 * k; if (dark) pen.soft(lx, ly, .75 * k, .75 * k, L.glow, .5 * f); pen.oval(lx, ly, r, r * 1.25, dark ? L.lamp : L.lamp); pen.oval(lx, ly, r * .55, r * .8, L.lampIn); pen.line(lx - r * .7, ly - r * 1.2, lx + r * .7, ly - r * 1.2, Math.max(1, .035 * k), c); pen.line(lx - r * .6, ly + r * 1.2, lx + r * .6, ly + r * 1.2, Math.max(1, .03 * k), c);
    }
  }
  private target(pen: Pen, L: typeof LOOK.dark, wood: string, deep: string) {
    const { cam, far, p } = this, back = far + .5; cam.see(0, 0, far); const gy = cam.py, K = cam.k, gx = cam.px; if (p.dark) pen.soft(gx, gy, 3.2 * K, .62 * K, L.glow, .5); pen.soft(gx + (p.dark ? 0 : .3 * K), gy + .02 * K, 1.1 * K, .15 * K, L.shade, p.dark ? .75 : .4);
    cam.see(0, 2.2, back); const ly = cam.py, lx = cam.px; pen.line(lx, ly, lx + .1 * K, gy - .06 * K, .055 * K, deep); cam.see(0, 2.25, far); const ty = cam.py; for (const m of [-1, 1]) { pen.line(gx + m * .09 * K, ty, gx + m * .72 * K, gy, .075 * K, deep); pen.line(gx + m * .085 * K - .012 * K, ty, gx + m * .715 * K - .012 * K, gy, .045 * K, wood); } pen.line(gx - .5 * K, gy - .62 * K, gx + .5 * K, gy - .62 * K, .07 * K, wood);
    cam.see(0, HIGH, far); const x = cam.px, y = cam.py; if (p.dark) pen.soft(x, y - .3 * K, 1.9 * K, 1.9 * K, L.lamp, .2); pen.disc(x + .05 * K, y + .03 * K, R * 1.15 * K, L.straw[2]); pen.ball(x, y, R * 1.13 * K, L.straw);
    const cs = [L.white, L.white, L.ink, L.ink, p.look.table, p.look.table, L.red, L.red, L.gold, L.gold]; for (let i = 0; i < 10; i++) { const r = (10 - i) * RING * K; pen.disc(x, y, r, cs[i]); pen.ring(x, y, r, Math.max(.5, K * .0035), i === 2 || i === 3 ? L.white : L.line, i === 2 || i === 3 ? .35 : 1); } pen.disc(x, y, GOLD * K, L.goldIn); pen.ring(x, y, GOLD * K, Math.max(.5, K * .003), L.line);
    pen.soft(x - .2 * K, y - .25 * K, R * 1.1 * K, R * 1.1 * K, L.lampIn, p.dark ? .16 : .25); if (p.dark) pen.soft(x, y + R * .9 * K, R * 1.1 * K, R * .7 * K, L.shade, .28);
    for (const a of this.stuck) { const on = a === this.stuck[this.stuck.length - 1] && this.ring > 0; if (a.y < .05) { cam.see(a.x, a.y, far); } this.shaft(pen, a.x, a.y, far, a.dx, a.dy, L, on); }
    // the ribbon, on top of the stand, so it's in sight while aiming: it shows the wind
    cam.see(0, 2.5, far); const bx = cam.px, top = cam.py; pen.line(bx, ty, bx, top, Math.max(1.5, .03 * K), deep); pen.disc(bx, top, .035 * K, p.look.trim);
    const n = 9, s = Math.abs(this.wind) / 9, side = this.wind < 0 ? -1 : 1, fall = (1 - s) * 1.25 + .06, len = .62 * K, a: number[] = [], b: number[] = []; let qx = bx, qy = top + .08 * K; for (let i = 0; i <= n; i++) { const u = i / n, an = fall + (p.calm ? 0 : Math.sin(this.t * (4 + s * 9) - u * 6) * (.12 + .25 * s) * u), wide = .1 * K * (1 - u * .45); a.push(qx - Math.sin(an) * wide * side, qy - wide * .5 + 0); b.unshift(qx, qy + wide); qx += Math.cos(an) * len / n * side; qy += Math.sin(an) * len / n; } const flip: number[] = []; for (let i = 0; i < b.length; i += 2) flip.push(b[i], b[i + 1]); pen.poly([...a, ...flip], L.red);
  }
  /** An arrow, its point at (x, y, z), pointing away from us. */
  private shaft(pen: Pen, x: number, y: number, z: number, dx: number, dy: number, L: typeof LOOK.dark, on = false) {
    const { cam } = this; if (!cam.see(x, y, z)) return; const x1 = cam.px, y1 = cam.py, k1 = cam.k, len = .72; if (!cam.see(x - dx * len - .09, y - dy * len + .1, z - len)) return; const x2 = cam.px, y2 = cam.py, k2 = cam.k;
    if (on) { const r = 1 - Math.min(1, this.ring / 1.5); pen.ring(x1, y1, (.05 + r * .12) * k1, .012 * k1, L.goldIn, this.reel ? .9 : 1 - r); } pen.line(x1 + .01 * k1, y1 + .02 * k1, x2 + .03 * k1, y2 + .05 * k1, .02 * k1, L.shade, .28); pen.line(x1, y1, x2, y2, Math.max(1.4, .017 * (k1 + k2) / 2), L.shaft); const f = .05 * k2, ux = x1 - x2, uy = y1 - y2, back = .26;
    for (const a of [-2.3, -.1, 2.1]) { const ex = Math.cos(a) * f, ey = Math.sin(a) * f; pen.poly([x2, y2, x2 + ex, y2 + ey, x2 + ex + ux * back * .7, y2 + ey + uy * back * .7, x2 + ux * back, y2 + uy * back], a === -.1 ? this.p.look.table : L.feather); } pen.disc(x2, y2, Math.max(1.4, .014 * k2), L.red);
  }
  /** My own bow: close, so it's large, with the arrow pointing at the sight. */
  private bow(pen: Pen, L: typeof LOOK.dark, wood: string, deep: string) {
    const { cam, far, phase, room, t } = this, on = phase === 'draw', q = on ? this.sight : { x: 0, y: 0 }; cam.see(q.x, HIGH + q.y, far); const u = Math.min(room.w / 390, room.h / 500, 1.2), idle = on ? 0 : 1, up = this.raised, rx = room.x + room.w / 2, ry = room.y + room.h * .8 + Math.sin(t * 1.4) * 3, x = on ? rx + (cam.px - rx) * up : rx, y = on ? ry + (cam.py - ry) * up : ry, pull = on ? this.pull : 0, tall = 190 * u, bx = x - 42 * u, curve = (30 + pull * 26) * u;
    const limb = (m: number) => { const tx = bx + curve, ty = y + m * tall; pen.bend(bx, y + m * 24 * u, bx - 9 * u, y + m * tall * .62, tx, ty, 11 * u, deep); pen.bend(bx - 1.5 * u, y + m * 24 * u, bx - 10.5 * u, y + m * tall * .62, tx - 1 * u, ty, 6.5 * u, wood); pen.disc(tx, ty, 3.4 * u, this.p.look.trim); return [tx, ty]; }, [ax, ay] = limb(-1), [cx, cy] = limb(1);
    const nx = x + 2 * u + pull * 14 * u, ny = y + (64 + pull * 120) * u; pen.line(ax, ay, nx, ny, 1.6 * u, L.cord, .8); pen.line(cx, cy, nx, ny, 1.6 * u, L.cord, .8);       // the string, drawn back towards us
    pen.line(bx, y - 26 * u, bx, y + 26 * u, 15 * u, deep); pen.line(bx - 1, y - 26 * u, bx - 1, y + 26 * u, 10 * u, wood); pen.line(bx - 5 * u, y - 10 * u, bx + 5 * u, y - 10 * u, 2 * u, this.p.look.trim); pen.line(bx - 5 * u, y + 10 * u, bx + 5 * u, y + 10 * u, 2 * u, this.p.look.trim);
    const px = x - 20 * u, py = y + 9 * u; pen.poly([px - 1.5 * u, py, px + 1.5 * u, py, nx + 4.5 * u, ny, nx - 4.5 * u, ny], L.shaft); pen.poly([px - 2.6 * u, py + 2 * u, px, py - 9 * u, px + 2.6 * u, py + 2 * u], L.cord); for (const m of [-1, 1]) pen.poly([nx + m * 3 * u, ny + 4 * u, nx + m * 14 * u, ny + 8 * u, nx + m * 9 * u, ny - 34 * u, nx + m * 2.4 * u, ny - 44 * u], m < 0 ? this.p.look.table : L.feather);
    if (on) { const a = .35 + .65 * pull; pen.ring(x, y, 13 * u, 4.6, L.shade, .35 * a); pen.ring(x, y, 13 * u, 2.4, L.sight, a); pen.disc(x, y, 2.6, L.shade, .5 * a); pen.disc(x, y, 1.9, L.sight, a); if (pull < 1) pen.arc(x, y, 19 * u, 19 * u, -90, 360 * pull, 2.6, this.p.look.acc); if (this.p.easy && !idle) this.guide(pen, L); }
  }
  /** Easier aim: dots showing where the wind will take it. */
  private guide(pen: Pen, L: typeof LOOK.dark) { const { cam, far } = this, s = this.sight, T = (far - .6) / SPEED, push = this.wind * WIND * T * T / 2; for (let i = 1; i <= 4; i++) { const u = i / 4; cam.see(s.x + push * u, HIGH + s.y, far); pen.disc(cam.px, cam.py, i === 4 ? 4.2 : 2.2, L.shade, .5); pen.disc(cam.px, cam.py, i === 4 ? 3.2 : 1.6, this.p.look.acc); } }
}
