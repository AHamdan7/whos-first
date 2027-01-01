import { Finger } from '../../stage/aim';
import { blend } from '../../stage/blend';
import { ease, ramp } from '../../stage/camera';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World, type Play } from '../../stage/World';
import { BLOW, BTOP, BW, BZ, FROM, needs, Net, R, RING, ROWS, RY, RZ, Shot, STRINGS } from './ball';
import { LOOK } from './look';

/** Where the camera stands, how often a shot is noted down (ms), an ordinary flick (points a second), and how far off a throw may be before nobody helps it (metres). */
const CY = 1.72, CZ = -2.5, EVERY = 33, FLICK = 1500, NEAR = .6, BACK = 9.5;
/** How far to the side, at the ring, a flick goes that leans one to one: so it flies where the finger went on the screen. */
const REACH = ((CY - FROM.y) / (FROM.z - CZ) + (RY - CY) / (RZ - CZ)) * (RZ - CZ);
type L = typeof LOOK.dark;
/** The lines on the ball: two great circles, and two that bend away from each other. */
const SEAMS = [(a: number) => [0, Math.cos(a), Math.sin(a)], (a: number) => [Math.cos(a), 0, Math.sin(a)], ...[1, -1].map(m => (a: number) => { const u = .62 + .16 * Math.cos(2 * a), r = Math.sqrt(1 - u * u); return [u * m, Math.cos(a) * r, Math.sin(a) * r]; })].map(f => Array.from({ length: 27 }, (_, i) => f(i / 26 * 6.28319)));
type Seen = { x: number; y: number; z: number; turn: number; n: number; hot: boolean; tail: number[] };

export class Court extends World {
  phase: 'ready' = 'ready'; /** In the air. */ balls: Shot[] = []; /** How many in a row. */ row = 0; /** How far along the next ball is, 0 to 1. */ up_ = 0; net = new Net(); /** Where the hoop is, and how fast it goes to the side. */ hx = 0; hv = 0;
  private f = new Finger(); private ms = 0; private n = 0; private usual = 0; private glow = 0; private lit = 0; private odd = false; private moved = 0; private tape = new Map<Shot, { v: number[]; at: number[]; due: number }>(); private show: Seen | null = null; private s = 0; private born = 0; private told = ''; private zoom = 1; private bits: number[][] = [];
  constructor(p: Play) { super(p); this.ms = p.now() - p.start; for (let i = p.list.length - 1; i >= 0 && p.list[i] > 0; i--) this.row++; this.hx = this.hoop(this.ms); }
  get hot() { return this.row >= this.p.course.HOT; }
  /** A ball that left in time still counts. */ get busy() { return this.balls.some(b => !b.over); }
  private hoop(ms: number): number { return this.p.course.hoop(ms / 1000, this.p.seed); }

  // --- the finger: flick up, towards the hoop ---
  down(x: number, y: number, t: number) { if (this.p.locked || this.reel || this.up_ < .6) return; this.f.down(x, y, t); this.p.feel('pick'); }
  move(x: number, y: number, t: number) { if (this.f.on) this.f.move(x, y, t); }
  up(t: number) {
    if (!this.f.on) return; const f = this.f, v = f.speed(t), up = -v.y; f.up(); if (this.p.locked) return; if (up < 260 || f.dy > -20) { if (Math.hypot(f.dx, f.dy) > 12) this.p.hud({ now: 'now.harder' }); return; }
    const lean = (f.dx / -f.dy + v.x / up) / 2; this.throw(Math.max(-1, Math.min(1, lean)) * REACH, Math.log(up / FLICK));
  }
  cancel() { this.f.up(); }
  /** A shot that would come down `to` metres to the side. `hard`: 0 for an ordinary flick, .7 for one twice as quick. */
  throw(to: number, hard: number) {
    // Everyone flicks a little differently: what's ordinary for this person counts as ordinary.
    const e = hard - this.usual, t = needs(this.hx).t, at = this.hoop(this.ms + t * 1000), help = (this.p.easy ? .74 : .28) * Math.max(.35, .86 ** this.row); this.usual = Math.max(-.6, Math.min(.6, this.usual + e * .14));
    let off = to - at, d = Math.max(-.14, Math.min(.14, e * .158)); if (Math.abs(off) < NEAR) { off *= 1 - help * (1 - (off / NEAR) ** 2); if (Math.abs(d) < .08) d *= 1 - help * (1 - (d / .08) ** 2); }
    const b = new Shot(at + off, needs(at + off).v * (1 + d), this.ms, this.hot, this.n++); this.balls.push(b); this.tape.set(b, { v: [], at: [], due: 0 }); this.up_ = 0; this.p.feel('whoosh');
  }

  step(dt: number) {
    const p = this.p; if (this.reel) { this.replay(dt); return; }
    const now = p.now() - p.start; this.ms += dt * 1000; const off = now - this.ms; this.ms += Math.abs(off) > 400 ? off : off * Math.min(1, dt * 3); const was = this.hx; this.hx = this.hoop(this.ms); this.hv = (this.hx - was) / dt; if (Math.abs(this.hv) > 2) this.hv = 0;
    this.up_ = Math.min(1, this.up_ + dt * 4.2); for (const b of this.balls) { b.step(dt, this.hx, this.hv); if (b.in && !b.out && b.y < RY - .47) { b.out = true; this.net.flip(b.touched ? .7 : 1); } this.hear(b); this.note(b, dt); if (b.hot && !b.over) { b.tail.push(b.x, b.y, b.z); if (b.tail.length > 42) b.tail.splice(0, 3); } else if (b.tail.length) b.tail.splice(0, 3); } this.balls = this.balls.filter(b => { const on = b.t < 3.4 && b.down < 3; if (!on) this.tape.delete(b); return on; });
    this.strings(dt, this.hx - was, this.balls); this.lit = Math.max(0, this.lit - dt * 1.6); this.glow = ease(this.glow, this.hot ? 1 : 0, dt, 6); this.spark(dt); this.say();
  }
  private strings(dt: number, move: number, balls: { x: number; y: number; z: number }[]) { this.moved += move; this.odd = !this.odd; if (this.odd) { this.net.step(dt * 2, this.moved, balls, this.hx); this.moved = 0; } }
  private spark(dt: number) { for (const b of this.bits) { b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; b[4] -= 5 * dt; b[6] -= dt; } if (this.bits.length && this.bits[0][6] < 0) this.bits = []; }
  private hear(b: Shot) {
    const p = this.p; for (const { k, v } of b.heard) { if (k === 'ring') { this.net.dv += v * 2.6; if (v > .12) p.feel('hit'); } else if (k === 'board') { if (v > .12) p.feel('cup'); } else if (k === 'floor') { if (v > .35 && b.down < 2) p.feel('bounce'); } else this.scored(b); } b.heard.length = 0;
    if (b.over && !b.in && !this.judged.has(b)) { this.judged.add(b); this.row = 0; p.shot(0); p.hud({ run: 0, add: 0 }); }
  }
  private judged = new WeakSet<Shot>();
  private scored(b: Shot) {
    const p = this.p, clean = !b.touched, v = p.course.worth(clean, this.row, this.ms / 1000); this.judged.add(b); this.row++; this.lit = 1; p.feel('net'); if (this.row === p.course.HOT) p.feel('good'); const t = this.tape.get(b)!; p.shot(v, this.path(b, t.v), (clean ? 2000 : 1000) + Math.round(Math.abs(this.hx) * 900)); p.hud({ run: this.row, add: v, n: p.list.length, clean });
    if (!p.calm && (clean || this.row > 2)) { const r = chance(b.n * 31 + 7); this.bits = Array.from({ length: this.hot ? 14 : 8 }, () => { const a = r() * 6.28; return [this.hx + Math.cos(a) * RING * .7, RY - .25, RZ + Math.sin(a) * RING * .7, Math.cos(a) * 1.1, .4 + r() * 1.3, Math.sin(a) * .5, .7]; }); }
  }
  /** What to do, or what's going on. */
  private say() { const s = this.ms / 1000, c = this.p.course, left = Math.max(0, Math.ceil(c.secs - s)), now = s >= c.DOUBLE ? 'now.double' : this.hot ? 'now.hot' : s > c.MOVES && s < c.MOVES + 4 ? 'now.moves' : s > c.FASTER && s < c.FASTER + 3 ? 'now.faster' : 'now.play', key = now + left; if (key !== this.told && s > 0) { this.told = key; this.p.hud({ now, left }); } }

  // --- a shot as numbers: where the ball was every 33 ms ---
  private note(b: Shot, dt: number) { const t = this.tape.get(b); if (!t) return; t.due -= dt * 1000; if (t.due > 0 || t.v.length > 270) return; t.due += EVERY; const at = [b.x, b.y, b.z].map(v => Math.round(v * 1000)); for (let i = 0; i < 3; i++) t.v.push(t.at.length ? at[i] - t.at[i] : at[i]); t.at = at; }
  /** The numbers go on being added to the same list, so what's sent at the end has the net in it too. */
  private path(b: Shot, v: number[]): Path { return { dt: EVERY, p: { b: { f: 0, v }, what: { f: 0, v: [Math.round(b.born), b.hot ? 1 : 0, b.n % 9] } } }; }
  watch(path: Path) { super.watch(path); const w = this.reel!.at('what', 0)!; this.born = w[0]; this.show = { x: 0, y: 0, z: 0, turn: 0, n: w[2], hot: !!w[1], tail: [] }; this.s = -.3; this.hx = this.hoop(this.born); }
  private replay(dt: number) {
    // Once as it was, and once slowly from nearby.
    const r = this.reel!, one = r.ms / 1000 + .25, twice = this.s > one, was = this.s; this.s += dt; const t = this.s, slow = .42, ms = twice ? (t - one) * 1000 * slow + r.ms * .3 : Math.max(0, t) * 1000, b = r.at('b', ms)!, o = this.show!, x0 = this.hx; if (was <= one && t > one) { o.tail.length = 0; this.net = new Net(); this.lit = 0; } const before = o.y; o.x = b[0] / 1000; o.y = b[1] / 1000; o.z = b[2] / 1000; o.turn = ms * -.009; if (o.hot) { o.tail.push(o.x, o.y, o.z); if (o.tail.length > 42) o.tail.splice(0, 3); }
    this.hx = this.hoop(this.born + Math.min(ms, r.ms)); if (Math.abs(this.hx - x0) > .2) this.moved = 0; else if (!twice || (this.owe += slow) >= 1) { this.owe = 0; this.strings(dt, this.hx - x0, [o]); } if (before > RY - .47 && o.y <= RY - .47 && Math.abs(o.x - this.hx) < RING) this.net.flip(slow < 1 && twice ? .6 : 1); if (before > RY && o.y <= RY && Math.abs(o.x - this.hx) < RING) this.lit = 1; this.lit = Math.max(0, this.lit - dt); this.zoom = ease(this.zoom, twice ? 1.6 : 1, dt, 5);
  }
  private owe = 0;

  // --- the picture ---
  private aim() { const r = this.room, c = this.cam, tall = (BTOP + .12 - CY) / (BZ - CZ), low = (CY - FROM.y) / (FROM.z - CZ), F = Math.min((r.h - 34) / (tall + low), r.w / .42); c.x = 0; c.y = CY; c.z = CZ; c.tilt = 0; c.f = F; c.cx = r.x + r.w / 2; c.cy = r.y + 8 + tall * F + Math.max(0, r.h - 34 - (tall + low) * F) * .7; }
  draw(pen: Pen) {
    this.aim(); const { w, h, p, cam, room: r, net } = this, l = LOOK[p.dark ? 'dark' : 'light'], hx = this.hx;
    const all = () => {
      pen.still(['court', w, h, r.y, r.h, p.dark, p.look.table, p.look.wood].join(), () => this.place(pen, l)); const balls: Seen[] = this.show ? this.s > 0 || !this.reel ? [this.show] : [] : this.balls;
      for (const b of balls) if (cam.see(b.x, 0, b.z)) { const k = cam.k, q = Math.max(.15, 1 - b.y / 4.5); pen.soft(cam.px, cam.py, R * (2.1 - q) * k, R * (2.1 - q) * k * .34, l.shade, (p.dark ? .6 : .35) * q); }
      this.stand(pen, l, hx); for (const b of balls) if (b.z > BZ) this.ball(pen, l, b); this.board(pen, l, hx);
      const inFront = (b: Seen) => b.z < RZ - RING, ring = (front: boolean) => { const o: number[] = []; for (let i = 0; i <= 14; i++) { const a = (front ? Math.PI : 0) + i / 14 * Math.PI; cam.see(hx + Math.cos(a) * RING, RY - net.dip * (.5 - Math.sin(a) * .5), RZ + Math.sin(a) * RING); o.push(cam.px, cam.py); } const k = cam.f / (RZ - CZ); pen.trail(o, .034 * k, l.ring[1]); pen.trail(o, .02 * k, this.glow > .5 ? blend(l.ring[0], l.fire, .5) : l.ring[0]); if (front) pen.trail(o.slice(8, 22), .007 * k, l.ring[2]); };
      if (this.lit) { cam.see(hx, RY - .1, RZ); pen.soft(cam.px, cam.py, .75 * cam.k, .6 * cam.k, l.glow, this.lit * (p.dark ? .6 : .8)); }
      this.mesh(pen, l, hx, false); ring(false); for (const b of balls) if (b.z <= BZ && !inFront(b)) this.ball(pen, l, b); this.mesh(pen, l, hx, true); ring(true); const near = balls.filter(b => b.z <= BZ && inFront(b)).sort((a, b) => b.z - a.z); for (const b of near) this.ball(pen, l, b);
      for (const s of this.bits) if (cam.see(s[0], s[1], s[2])) { const q = Math.max(0, s[6] / .7); pen.disc(cam.px, cam.py, .018 * cam.k * q + .6, this.hot ? l.fire : p.look.trim, q); }
    };
    if (this.zoom > 1.001) { cam.see(hx, RY - .1, RZ); const z = this.zoom, x = cam.px, y = cam.py, m = (z - 1) / .6; pen.put(x + (r.x + r.w / 2 - x) * m - x * z, y + (r.y + r.h * .42 - y) * m - y * z, z, z, 0, all); } else all();
    // the next ball, in front of everything
    if (!this.reel && !p.locked && !p.done) { const u = ramp(this.up_, 0, 1), f = this.f, pull = f.on ? Math.max(-.1, Math.min(.5, -f.dy / 400)) : 0; const b: Seen = { x: FROM.x + (f.on ? f.dx / cam.f * 1.2 : 0), y: FROM.y - (1 - u) * .5 + pull * .25 + (p.calm || f.on ? 0 : Math.sin(this.t * 3) * .006), z: FROM.z, turn: -u * 2 + pull * -2, n: this.n, hot: this.hot, tail: [] }; this.ball(pen, l, b); if (!this.p.list.length && !this.balls.length && !f.on) { const t = (this.t * .8) % 1; cam.see(b.x, b.y, b.z); const q = R * cam.k; for (let i = 0; i < 3; i++) { const y = cam.py - q * 1.35 - i * 15 - t * 10; pen.trail([cam.px - 10, y + 7, cam.px, y, cam.px + 10, y + 7], 3, l.lamp, Math.max(0, Math.sin((t - i * .18) * Math.PI)) * .9); } } }
    pen.fade(0, 0, w, r.y + 20, [p.look.bg, p.look.bg + 'D8', p.look.bg + '00'], { at: [0, .6, 1] }); const lo = h - r.y - r.h + 20; pen.fade(0, h - lo, w, lo, [p.look.bg + '00', p.look.bg + (p.dark ? 'D0' : 'A8')]); if (this.hot && !this.reel) { pen.fade(0, 0, w * .16, h, [l.fire + (p.dark ? '38' : '50'), l.fire + '00'], { side: true }); pen.fade(w * .84, 0, w * .16, h, [l.fire + '00', l.fire + (p.dark ? '38' : '50')], { side: true }); }
  }
  private ball(pen: Pen, l: L, b: Seen) {
    const { cam } = this; for (let i = 0; i < b.tail.length; i += 3) { const u = (i + 3) / b.tail.length; if (cam.see(b.tail[i], b.tail[i + 1], b.tail[i + 2])) pen.soft(cam.px, cam.py, R * cam.k * (.5 + u * .8), R * cam.k * (.5 + u * .8), l.fire, u * .3); }
    if (!cam.see(b.x, b.y, b.z)) return; const { px, py, k } = cam, r = R * k; if (b.hot) pen.soft(px, py, r * 2.1, r * 2.1, l.fire, .75); pen.ball(px, py, r, l.ball); const c = Math.cos(b.turn), s = Math.sin(b.turn), yaw = .5 + b.n * .7, cy = Math.cos(yaw), sy = Math.sin(yaw), w = Math.max(.7, r * .045);
    for (const q of SEAMS) { let o: number[] = []; for (const [x, y, z] of q) { const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y2 = y * c - z1 * s, z2 = y * s + z1 * c; if (z2 < .06) o.push(px + x1 * r * .985, py - y2 * r * .985); else { if (o.length > 3) pen.trail(o, w, l.seam, .75); o = []; } } if (o.length > 3) pen.trail(o, w, l.seam, .75); }
    pen.soft(px - r * .32, py - r * .42, r * .5, r * .42, l.shine, b.hot ? .5 : .3);
  }
  private mesh(pen: Pen, l: L, hx: number, front: boolean) {
    const { cam, net } = this, p = net.p, k = cam.f / (RZ - CZ), w = Math.max(.9, .009 * k); for (let i = 0; i < STRINGS; i++) for (const m of [0, 1]) { const o: number[] = []; let z = 0, c = i; for (let j = 0; j < ROWS; j++) { if (j) c = m ? (j % 2 ? c : c + 1) : (j % 2 ? c - 1 : c); const a = (j * STRINGS + (c + STRINGS) % STRINGS) * 3; z += p[a + 2]; cam.see(hx + p[a], p[a + 1], RZ + p[a + 2]); o.push(cam.px, cam.py); } if (z < 0 === front) pen.trail(o, w, l.net, front ? .95 : .5); }
  }
  private board(pen: Pen, l: L, hx: number) {
    const { cam, p } = this; cam.see(hx, CY, BZ); const k = cam.k, x = cam.px, y = (v: number) => cam.cy - (v - CY) * k, dark = p.dark; pen.put(x, y(BLOW), k, k, 0, () => pen.still('board' + dark + p.look.trim, () => {
      const H = BTOP - BLOW; pen.round(-BW - .035, -H - .035, BW * 2 + .07, H + .07, .07, l.steel[1]); pen.round(-BW, -H, BW * 2, H, .045, l.board, dark ? .93 : 1); pen.fade(-BW, -H, BW * 2, H, [l.shine + '70', l.shine + '00', l.shade + (dark ? '50' : '22')]); pen.trail([-BW + .05, -.05, BW - .05, -.05, BW - .05, -H + .05, -BW + .05, -H + .05], .028, l.boardLine, .95, true); pen.trail([-.3, -.16, .3, -.16, .3, -.6, -.3, -.6], .034, l.boardLine, 1, true);
      for (const r of [0, 45]) pen.put(0, -.79, 1, 1, r, () => pen.trail([-.042, -.042, .042, -.042, .042, .042, -.042, .042], .011, p.look.trim, .9, true)); pen.poly([-BW + .1, -H, -BW + .5, -H, -BW + .12, 0, -BW, 0, -BW, -H + .3], l.shine, .18);
    }));
    cam.see(hx, RY, BZ); const ax = cam.px, ay = cam.py, ak = cam.k; cam.see(hx, RY, RZ + RING); const bk = cam.k; pen.poly([ax - .1 * ak, ay - .05 * ak, ax + .1 * ak, ay - .05 * ak, cam.px + .07 * bk, cam.py + .01 * bk, cam.px - .07 * bk, cam.py + .01 * bk], l.ring[1]); pen.round(ax - .13 * ak, ay - .1 * ak, .26 * ak, .14 * ak, .02 * ak, l.ring[1]);
  }
  /** The post behind the board. It stands on a rail, and rolls along it when the hoop moves. */
  private stand(pen: Pen, l: L, hx: number) {
    const { cam } = this, Z = BZ + 1.1; cam.see(hx, 0, Z); const x = cam.px, y = cam.py, k = cam.k; cam.see(-1.6, 0, Z); const x0 = cam.px; cam.see(1.6, 0, Z); pen.line(x0, y, cam.px, y, .07 * k, l.steel[1]); pen.line(x0, y - .02 * k, cam.px, y - .02 * k, .02 * k, l.steel[2]); pen.soft(x, y + .03 * k, .7 * k, .12 * k, l.shade, .6);
    pen.round(x - .38 * k, y - .3 * k, .76 * k, .24 * k, .05 * k, l.steel[1]); pen.round(x - .38 * k, y - .3 * k, .76 * k, .06 * k, .03 * k, l.steel[2]); for (const m of [-.25, .25]) { pen.disc(x + m * k, y - .05 * k, .07 * k, l.edge); pen.disc(x + m * k, y - .05 * k, .03 * k, l.steel[2]); } const top = cam.cy - (3.3 - CY) * k; pen.fade(x - .07 * k, top, .14 * k, y - .28 * k - top, [l.steel[2], l.steel[0], l.steel[1]], { side: true }); pen.rect(x - .09 * k, top - .03 * k, .18 * k, .08 * k, l.steel[2]);
  }
  /** What never moves: the sky, the houses, the wall, the floor and the lamps. */
  private place(pen: Pen, l: L) {
    const { w, h, cam, p } = this, dark = p.dark, hor = cam.cy, r = chance(417), cloth = p.look.table, trim = p.look.trim; cam.see(0, 2.7, BACK); const wall = cam.py, wk = cam.k; cam.see(0, 0, BACK); const foot = cam.py; pen.fade(0, -4, w, wall + 8, l.sky, { at: [0, .45, .8, 1] });
    if (dark) { for (let i = 0; i < 60; i++) pen.disc(r() * w, r() * wall * .7, .4 + r() * .8, l.star, .25 + r() * .6); const mx = w * .17, my = this.room.y + 46; pen.soft(mx, my, 60, 60, l.glow, .22); pen.disc(mx, my, 13, l.star, .95); pen.disc(mx + 6, my - 3, 11.5, l.sky[1]); } else { const sx = w * .16, sy = wall - wk * .9; pen.soft(sx, sy, w * .75, w * .75, l.glow, .9); pen.soft(sx, sy, 50, 50, l.lamp, 1, .5); }
    // the houses, far and near
    for (const [z, c, n] of [[21, 1, 9], [15, 0, 7]] as const) { cam.see(0, 0, z); const k = cam.k, base = wall + 4; for (let i = 0; i < n; i++) { const bw = (2 + r() * 2.2) * k, bh = (z > 18 ? 2.2 + r() * 4 : .8 + r() * 2.6) * k + (hor - wall), x = (i + r() * .5 - .3) / n * w * 1.12 - w * .06, col = l.town[c]; pen.rect(x, base - bh, bw, bh, col); pen.rect(x - 2, base - bh - 3, bw + 4, 4, blend(col, l.shade, .2)); const kind = Math.floor(r() * 3); if (kind === 0) pen.arc(x + bw / 2, base - bh - 2, bw * .2, bw * .2, 180, 180, bw * .14, col); else if (kind === 1) { pen.rect(x + bw * .2, base - bh - 12, 9, 10, col); pen.rect(x + bw * .2 - 1, base - bh - 14, 11, 3, col); } for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if (r() < (dark ? .42 : .7)) { const q = bw * .11, X = x + bw * (.16 + a * .28), Y = base - bh + 10 + b * q * 2.9; if (Y < base - 8) { pen.round(X, Y, q, q * 1.5, q * .5, dark ? l.win : blend(col, l.win, .55), dark ? .45 + r() * .5 : .8); } } } }
    for (const [x, s] of [[-3.9, 1.1], [3.7, 1.25], [5.2, .9], [-5.4, 1]]) { cam.see(x, 2.5, BACK + 1); const k = cam.k * s; pen.poly([cam.px - .34 * k, cam.py + .6 * k, cam.px - .28 * k, cam.py - .5 * k, cam.px, cam.py - 1.9 * k, cam.px + .28 * k, cam.py - .5 * k, cam.px + .34 * k, cam.py + .6 * k], l.leaf[0]); pen.soft(cam.px - .1 * k, cam.py - .5 * k, .2 * k, 1.1 * k, l.leaf[1], .9); }
    // the wall, with a band of tiles
    pen.fade(0, wall, w, foot - wall + 1, l.wall); pen.rect(0, wall - .05 * wk, w, .1 * wk, l.cap); const ty = cam.cy - (1.55 - CY) * wk, s = .24 * wk; pen.rect(0, ty - s * 1.15, w, s * 2.3, blend(cloth, l.shade, dark ? .35 : .05), dark ? .8 : .75); for (let x = cam.cx % (s * 2) - s * 2; x < w + s * 2; x += s * 2) { pen.trail([x, ty - s * .92, x + s * .92, ty, x, ty + s * .92, x - s * .92, ty], Math.max(.8, .018 * wk), trim, .8, true); for (const a of [0, 45]) pen.put(x, ty, 1, 1, a, () => pen.rect(-s * .24, -s * .24, s * .48, s * .48, a ? l.line : trim, .75)); } for (const q of [-1, 1]) pen.line(0, ty + q * s * 1.15, w, ty + q * s * 1.15, Math.max(.8, .02 * wk), trim, .7); pen.fade(0, foot - .5 * wk, w, .5 * wk, [l.shade + '00', l.shade + (dark ? '70' : '28')]);
    // the floor
    pen.fade(0, foot, w, h - foot, [l.floor[1], l.floor[0]]); const fl = (q: number[], c: string, a = 1) => { const o: number[] = []; for (let i = 0; i < q.length; i += 2) o.push(q[i], 0, q[i + 1]); pen.poly(cam.poly(o), c, a); }, ln = (q: number[], close = false) => { const o: number[] = []; for (let i = 0; i < q.length; i += 2) if (cam.see(q[i], 0, q[i + 1])) o.push(cam.px, cam.py); pen.trail(o, Math.max(1.4, .016 * cam.f / 5), l.line, dark ? .7 : .95, close); }, N = -1.3, Q = BZ + .55, round = (cx: number, cz: number, rr: number, from: number, to: number) => Array.from({ length: 31 }, (_, i) => { const a = from + (to - from) * i / 30; return [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]; }).flat();
    fl([-1.9, N, 1.9, N, 1.9, Q, -1.9, Q], blend(cloth, l.shade, dark ? .25 : 0), .92); fl(round(0, .55, 1.35, 0, 6.283), blend(cloth, l.shine, dark ? .1 : .2), .9); ln(round(0, .55, 1.35, 0, 6.283), true); ln([-1.9, N, -1.9, Q]); ln([1.9, N, 1.9, Q]); ln([-7, Q, 7, Q]); ln([-1.9, .55, 1.9, .55]); ln(round(0, RZ, .95, Math.PI, 2 * Math.PI)); for (const z of [1.7, 2.6, 3.5]) for (const m of [-1, 1]) ln([m * 1.9, z, m * 2.06, z]);
    // two lamps, a string of bulbs, and their light on the floor
    if (dark) { cam.see(0, 0, 3.3); pen.soft(cam.px, cam.py, 3.1 * cam.k, .85 * cam.k, l.glow, .42); cam.see(0, 0, 0); pen.soft(cam.px, cam.py, 1.5 * cam.k, .6 * cam.k, l.glow, .2); pen.soft(w / 2, foot - 1.4 * wk, 4 * wk, 2 * wk, l.glow, .22); } else { cam.see(-1, 0, 3); pen.soft(cam.px, cam.py, 3.4 * cam.k, .8 * cam.k, l.lamp, .55); }
    for (const m of [-1, 1]) { cam.see(m * 1.98, 0, 8.6); const x = cam.px, y = cam.py, k = cam.k, t = cam.cy - (4.6 - CY) * k; pen.rect(x - .05 * k, t, .1 * k, y - t, l.steel[1]); pen.round(x - (m > 0 ? .5 : .05) * k, t - .08 * k, .55 * k, .16 * k, .05 * k, l.steel[1]); pen.round(x - (m > 0 ? .46 : .03) * k, t + .03 * k, .5 * k, .07 * k, .03 * k, l.lamp); if (dark) { const c = x - m * .22 * k; pen.soft(c, t + .1 * k, 1.5 * k, 1.1 * k, l.glow, .8); pen.polyFade([c - .3 * k, t + .1 * k, c + .3 * k, t + .1 * k, c - m * 1.2 * k + 1.9 * k, foot + .4 * k, c - m * 1.2 * k - 1.9 * k, foot + .4 * k], [l.glow + '30', l.glow + '00']); } }
    { const y0 = cam.cy - (4.5 - CY) * cam.f / (8.6 - CZ), o: number[] = [], B: number[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, x = -10 + u * (w + 20), y = y0 + Math.sin(u * Math.PI * 2 + Math.PI / 2) ** 2 * -18 + 30; o.push(x, y); if (i % 2) B.push(x, y); } pen.trail(o, 1.2, l.steel[1], .9); for (let i = 0; i < B.length; i += 2) { if (dark) pen.soft(B[i], B[i + 1] + 5, 15, 15, l.glow, .6); pen.disc(B[i], B[i + 1] + 5, 2.7, l.bulb); } }
    if (dark) { pen.fade(0, 0, w * .2, h, [l.edge + 'A0', l.edge + '00'], { side: true }); pen.fade(w * .8, 0, w * .2, h, [l.edge + '00', l.edge + 'A0'], { side: true }); }
  }
}
