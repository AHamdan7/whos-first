import { Finger } from '../../stage/aim';
import { blend } from '../../stage/blend';
import { ease, ramp } from '../../stage/camera';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World } from '../../stage/World';
import { LOOK } from './look';
import { Ball, HOLES, LANE, LIP, LONG, place, R, RINGS, RISE, SLATS, START, TOP, WALL, WIDE } from './roll';

/** An ordinary flick, in points a second: it lands in the middle ring. And how much further a quicker one goes, how near a throw must be to get help, and how often a ball is noted down (ms). */
const FLICK = 1500, FURTHER = .62, NEAR = .17, EVERY = 33;
/** The best place to land for each ring worth aiming at. */ const GOALS = [[0, .5, .22], [0, .84, .36], [-.29, .92, .04], [.29, .92, .04]];
/** Numbers as strokes of a brush, on a field of 2 by 3. */
const DIGIT: Record<string, number[][]> = { 0: [[.2, .4, .6, 0, 1.4, 0, 1.8, .4, 1.8, 2.6, 1.4, 3, .6, 3, .2, 2.6, .2, .4]], 1: [[.5, .6, 1.1, 0, 1.1, 3]], 2: [[.2, .6, .6, 0, 1.4, 0, 1.8, .5, 1.8, 1.1, .2, 3, 1.9, 3]], 3: [[.3, 0, 1.8, 0, .9, 1.2, 1.5, 1.3, 1.8, 1.8, 1.8, 2.5, 1.3, 3, .6, 3, .2, 2.6]], 4: [[1.3, 3, 1.3, 0, .1, 2.1, 1.9, 2.1]], 5: [[1.7, 0, .4, 0, .3, 1.3, 1.2, 1.2, 1.8, 1.7, 1.8, 2.4, 1.3, 3, .6, 3, .2, 2.7]] };
type L = typeof LOOK.dark; type Seen = { x: number; y: number; z: number; u: number; v: number; h: number; turn: number; gone: number; board: boolean };
const BULBS = [...Array.from({ length: 13 }, (_, i) => [-.4 + i / 12 * .8, .21, 0]), ...[-1, 1].flatMap(m => Array.from({ length: 5 }, (_, i) => [m * (WIDE + .035), .3 + i * .17, 1]))];

export class Fair extends World {
  phase: 'ready' | 'roll' | 'rest' = 'ready'; ball: Ball | null = null; /** This ball has rolled back once: no third try. */ again = false;
  private f = new Finger(); private up_ = 0; private n = 0; private s = 0; private tape: number[] = []; private last: number[] = []; private due = 0; private show: Seen | null = null; private what = [0, 0, 0]; private lit: { ring: number; t: number; big: boolean } | null = null; private stop: (() => void) | null = null; private back = 0; private tall = 0;
  get busy() { return this.phase === 'roll'; } get gold() { return this.p.course.gold(this.reel ? this.what[1] : this.p.list.length); }

  // --- the finger: flick up the lane ---
  down(x: number, y: number, t: number) { if (this.p.locked || this.p.done || this.phase !== 'ready' || this.reel || this.up_ < .7) return; this.f.down(x, y, t); this.p.feel('pick'); }
  move(x: number, y: number, t: number) { if (this.f.on) this.f.move(x, y, t); }
  up(t: number) {
    if (!this.f.on) return; const f = this.f, v = f.speed(t), up = -v.y; f.up(); if (this.p.locked || this.phase !== 'ready') return; if (up < 240 || f.dy > -20) { if (Math.hypot(f.dx, f.dy) > 12) this.p.hud({ now: 'now.harder' }); return; }
    const far = .5 + FURTHER * Math.log(up / FLICK), lean = Math.max(-1, Math.min(1, (f.dx / -f.dy + v.x / up) / 2)); this.aim(); this.cam.see(0, R, START); const y = this.cam.py; this.cam.see(...place(0, Math.max(.1, Math.min(1, far)))); this.throw(lean * (y - this.cam.py) / this.cam.k, far);
  }
  cancel() { this.f.up(); }
  /** A ball that's meant for this place on the board. One that's nearly right is helped a little. */
  throw(u: number, v: number) {
    for (const [a, b, k] of GOALS) { const d = Math.hypot(u - a, v - b); if (d < NEAR) { const h = (this.p.easy ? k + .28 : k) * (1 - (d / NEAR) ** 2); u += (a - u) * h; v += (b - v) * h; break; } }
    this.ball = new Ball(u, Math.min(1.25, v), this.p.seed + this.p.list.length * 7919 + (this.again ? 3 : 0)); this.phase = 'roll'; this.tape = []; this.last = []; this.due = 0; this.n = this.p.list.length; this.p.feel('deal'); this.stop?.(); this.stop = this.p.rolling(); this.p.hud({ now: 'now.roll', idle: true });
  }
  private quiet() { this.stop?.(); this.stop = null; }

  step(dt: number) {
    if (this.lit) { this.lit.t += dt; if (this.lit.t > 1.6) this.lit = null; } if (this.reel) { this.replay(dt); return; } this.up_ = Math.min(1, this.up_ + dt * 4);
    if (this.phase === 'rest') { this.s += dt; if (this.s > .28) { this.phase = 'ready'; this.up_ = 0; this.ball = null; if (!this.p.done && !this.p.locked) this.p.hud({ now: this.gold ? 'now.gold' : 'now.play', idle: false }); } return; } const b = this.ball; if (this.phase !== 'roll' || !b) return;
    const was = b.at; b.step(dt); if (was === 'lane' && b.at === 'board') { this.quiet(); this.p.feel('whoosh'); } for (const { k, v } of b.heard) if (v > .2 && k !== 'hole') this.p.feel(k === 'ring' ? 'cup' : k === 'board' ? 'hit' : 'bounce'); b.heard.length = 0;
    this.due -= dt * 1000; if (this.due <= 0 && this.tape.length < 450) { this.due += EVERY; const at = [b.x, b.y, b.z].map(q => Math.round(q * 1000)); for (let i = 0; i < 3; i++) this.tape.push(this.last.length ? at[i] - this.last[i] : at[i]); this.last = at; }
    if (b.at === 'back') { this.quiet(); this.phase = 'rest'; this.s = 0; if (this.again) { this.again = false; this.p.hud({ now: 'now.lost', add: 0, n: this.n + 1 }); this.p.feel('bad'); this.p.shot(0); } else { this.again = true; this.phase = 'ready'; this.up_ = 1; this.ball = null; this.p.hud({ now: 'now.again', idle: false }); } return; }
    if (b.at === 'in') this.scored(b);
  }
  private scored(b: Ball) {
    this.again = false; this.phase = 'rest'; this.s = 0; const ring = HOLES.indexOf(b.hole!), v = this.p.course.worth(b.worth, this.n); this.lit = { ring, t: 0, big: b.worth >= 50 }; this.p.hud({ add: v, n: this.n + 1, ring: b.worth, now: b.worth === 100 ? 'now.hundred' : b.worth === 50 ? 'now.fifty' : 'now.in', args: { n: v }, idle: true });
    this.p.feel(b.worth === 100 ? 'bell' : b.worth === 50 ? 'good' : b.worth > 10 ? 'pins' : 'hit'); this.p.shot(v, { dt: EVERY, p: { b: { f: 0, v: this.tape }, what: { f: 0, v: [ring, this.n, b.worth] } } }, b.worth * 100 + this.n);
  }

  // --- the best ball again: as it was, and then slowly from nearer ---
  watch(path: Path) { super.watch(path); this.what = this.reel!.at('what', 0)!; this.s = -.4; this.show = { x: 0, y: R, z: START, u: 0, v: 0, h: 0, turn: 0, gone: 0, board: false }; this.lit = null; }
  private replay(dt: number) {
    const r = this.reel!, o = this.show!, one = r.ms / 1000 + .9, was = this.s; this.s += dt; const twice = this.s > one, slow = .4, from = r.ms * .34, ms = twice ? from + (this.s - one) * 1000 * slow : Math.max(0, this.s) * 1000, b = r.at('b', Math.min(ms, r.ms))!; if (was <= one && twice) { o.gone = 0; this.lit = null; } const far = Math.hypot(b[0] / 1000 - o.x, b[2] / 1000 - o.z);
    o.x = b[0] / 1000; o.y = b[1] / 1000; o.z = b[2] / 1000; o.turn += Math.min(.02, far) / R; o.board = o.z > LIP; const [, y0, z0] = place(0, 0), S = Math.sin(.593), C = Math.cos(.593); o.u = o.x; o.v = (o.z - z0) * C + (o.y - y0) * S; o.h = (o.y - y0) * C - (o.z - z0) * S; if (ms >= r.ms) { if (!o.gone) this.lit = { ring: this.what[0], t: 0, big: this.what[2] >= 50 }; o.gone = Math.min(1, o.gone + dt * 6 * (twice ? slow * 1.6 : 1)); } this.tall = ease(this.tall, twice ? 1 : 0, dt, 4);
  }

  // --- the picture ---
  /** The camera stands well back and looks over the lip; the whole cabinet always fits. */
  private aim() {
    const c = this.cam, r = this.room; c.x = 0; c.y = 1.86; c.z = -3.5; c.tilt = .225; c.f = 1; c.cx = c.cy = 0; c.see(0, ...this.head(.27)); const top = c.py; c.see(0, 0, START - .1); const low = c.py; c.see(WIDE + .1, ...this.head(0)); const wide = c.px; const tall = r.h + 34 /* the ball sits beside the button below, not under it */, F = Math.min(tall / (low - top), r.w * .485 / wide); c.f = F; c.cx = r.x + r.w / 2; c.cy = r.y + 3 - top * F + Math.max(0, tall - (low - top) * F) * .4;
  }
  /** A place on the sign above the board: so high above its foot. */ private head(up: number): [number, number] { const [, y, z] = place(0, LONG); return [y + up, z + .02]; }
  draw(pen: Pen) {
    this.aim(); const { w, h, p, room: r } = this, l = LOOK[p.dark ? 'dark' : 'light'], key = [w, h, r.y, r.h, p.dark, p.look.table, p.look.wood].join(), b = this.ball, t = this.t;
    const o: Seen | null = this.show ?? (b && b.at !== 'back' ? { x: b.x, y: b.y, z: b.z, u: b.u, v: b.v, h: b.h, turn: b.turn, gone: this.phase === 'rest' ? Math.min(1, this.s * 6) : 0, board: b.at !== 'lane' } : null);
    const all = () => {
      pen.still('fair' + key, () => this.place(pen, l)); this.wheel(pen, l); pen.still('box' + key, () => this.box(pen, l)); this.lights(pen, l);
      if (this.lit) { const q = this.lit, a = Math.max(0, 1 - q.t / 1.4), g = RINGS[q.ring]; if (g) { this.cam.see(...place(g.u, g.v, .03)); pen.soft(this.cam.px, this.cam.py, (g.r + .12) * this.cam.k, (g.r + .1) * this.cam.k, l.glow, a * .75); this.ring(pen, l, g, 'all', a); } else { this.cam.see(...place(0, .05)); pen.soft(this.cam.px, this.cam.py, .5 * this.cam.k, .09 * this.cam.k, l.glow, a); } }
      if (o?.board && o.gone < 1) { this.orb(pen, l, o); if (o.h < WALL + R) for (const q of RINGS) { const d = Math.hypot(o.u - q.u, o.v - q.v); if (d > q.r + R * 2.2 && Math.abs(o.u - q.u) > q.r) continue; if (d < q.r) pen.still(`near${RINGS.indexOf(q)}` + key, () => this.ring(pen, l, q, 'near')); else if (o.v > q.v) pen.still(`all${RINGS.indexOf(q)}` + key, () => this.ring(pen, l, q, 'all')); } }
      pen.still('lane' + key, () => this.lane(pen, l)); if (o && !o.board) this.orb(pen, l, o); if (!this.reel && this.phase === 'ready' && !p.locked && !p.done) this.next(pen, l, t);
    };
    if (this.tall > .002) { const c = this.cam, a = this.tall, z = 1 + a * .45; c.see(...place(0, .55)); const x = c.px, y = c.py; pen.put(x + (r.x + r.w / 2 - x) * a - x * z, y + (r.y + r.h * .45 - y) * a - y * z, z, z, 0, all); } else all();
    pen.fade(0, 0, w, r.y + 16, [p.look.bg, p.look.bg + 'E0', p.look.bg + '00'], { at: [0, .7, 1] }); const lo = h - r.y - r.h + 16; pen.fade(0, h - lo, w, lo, [p.look.bg + '00', p.look.bg + (p.dark ? 'D8' : 'B0')]);
  }
  private next(pen: Pen, l: L, t: number) {
    const u = ramp(this.up_, 0, 1), f = this.f, pull = f.on ? Math.max(-.12, Math.min(.16, -f.dy / 900)) : 0, o: Seen = { x: f.on ? Math.max(-.2, Math.min(.2, f.dx / 900)) : 0, y: R, z: START - .3 + u * .3 + pull, u: 0, v: 0, h: 0, turn: u * 5 + pull / R, gone: 0, board: false }; this.orb(pen, l, o);
    if (!this.p.list.length && !f.on) { const c = this.cam; c.see(0, R, START); const q = R * c.k, k = (t * .8) % 1; for (let i = 0; i < 3; i++) { const y = c.py - q * 1.4 - i * 15 - k * 10; pen.trail([c.px - 10, y + 7, c.px, y, c.px + 10, y + 7], 3, l.ivory, Math.max(0, Math.sin((k - i * .18) * Math.PI)) * .95); } }
  }
  /** A wooden ball with a painted band, or the gold one. */
  private orb(pen: Pen, l: L, o: Seen) {
    const c = this.cam, gold = this.gold; if (o.board) { if (c.see(...place(o.u, o.v, 0))) pen.soft(c.px, c.py, R * 1.7 * c.k, R * 1.3 * c.k, l.shade, (1 - o.gone) * Math.max(.15, .7 - Math.max(0, o.h - R) * 3)); } else if (c.see(o.x, Math.max(0, o.y - R), o.z)) pen.soft(c.px, c.py, R * 1.5 * c.k, R * .75 * c.k, l.shade, .6);
    if (!c.see(o.x, o.y, o.z)) return; const r = R * c.k * (1 - o.gone * .3), a = 1 - o.gone, x = c.px, y = c.py + o.gone * r * .8; if (gold) pen.soft(x, y, r * 2, r * 2, l.glow, .5 * a); pen.ball(x, y, r, gold ? l.gold : l.ball, a); const s = Math.sin(o.turn), k = Math.cos(o.turn), q: number[] = []; for (const m of [-.16, .16]) { const half: number[] = []; for (let i = 0; i <= 20; i++) { const g = i / 20 * 6.2832, Y = Math.cos(g), Z = Math.sin(g), y2 = (Y * k - Z * s), z2 = Y * s + Z * k, e = Math.sqrt(1 - m * m); if (z2 < .05) half.push(x + (m * .94 + y2 * .16) * r, y - y2 * e * r); else if (half.length > 3) { pen.trail(half.splice(0), Math.max(.8, r * .09), gold ? l.gold[2] : l.band, .8 * a); } else half.length = 0; } if (half.length > 3) pen.trail(half, Math.max(.8, r * .09), gold ? l.gold[2] : l.band, .8 * a); } void q; pen.soft(x - r * .34, y - r * .42, r * .42, r * .34, l.shine, .55 * a);
  }

  /** A ring of brass that stands up from the board: its far half shows its inside, its near half its outside. `a`: lit, so much. */
  private ring(pen: Pen, l: L, q: typeof RINGS[number], part: 'near' | 'far' | 'all', a = 0) {
    const c = this.cam, pt = (g: number, h: number, o: number[]) => { if (c.see(...place(q.u + Math.cos(g) * q.r, q.v + Math.sin(g) * q.r, h))) o.push(c.px, c.py); }, half = (from: number) => { const lo: number[] = [], hi: number[] = []; for (let i = 0; i <= 20; i++) { pt(from + i / 20 * Math.PI, 0, lo); pt(from + i / 20 * Math.PI, WALL, hi); } const back: number[] = []; for (let i = hi.length - 2; i >= 0; i -= 2) back.push(hi[i], hi[i + 1]); return { lo, hi, band: [...lo, ...back] }; }, thick = .013 * c.k, glow = (x: string) => a ? blend(x, l.bulb, a * .6) : x;
    if (part !== 'near') { const f = half(0); pen.polyFade(f.band, [glow(l.brass[2]), glow(blend(l.brass[2], l.brass[1], .6)), glow(l.brass[2])], { side: true }); pen.trail(f.hi, thick, glow(l.brass[1])); pen.trail(f.hi, thick * .4, glow(l.brass[0]), .9); }
    if (part !== 'far') { const n = half(Math.PI); pen.polyFade(n.band, [glow(l.brass[2]), glow(l.brass[1]), glow(l.brass[0]), glow(l.brass[1]), glow(l.brass[2])], { side: true, at: [0, .2, .38, .7, 1] }); pen.trail(n.lo, Math.max(.7, thick * .3), l.shade, .5); pen.trail(n.hi, thick, glow(l.brass[1])); pen.trail(n.hi, thick * .45, glow(l.brass[0])); }
  }
  /** A number painted on something: `at(x, y)` says where on the screen a place on it is. `s`: its height. */
  private paint(pen: Pen, text: number, x: number, y: number, s: number, at: (x: number, y: number) => number[], c: string, a = 1) { const t = String(text), k = s / 3, w = t.length * 2.5 - .5; [...t].forEach((d, i) => { for (const q of DIGIT[d]) { const o: number[] = []; for (let j = 0; j < q.length; j += 2) o.push(...at(x + (q[j] + i * 2.5 - w / 2) * k, y + (1.5 - q[j + 1]) * k)); pen.trail(o, Math.max(1, s * .17 * this.cam.k), c, a); } }); }
  /** The board: cloth, holes, rings, slats, the sides and the sign above it. */
  private box(pen: Pen, l: L) {
    const c = this.cam, p = this.p, wood = p.look.wood, deep = p.look.deep, cloth = p.look.table, on = (q: number[], h = 0) => { const o: number[] = []; for (let i = 0; i < q.length; i += 2) if (c.see(...place(q[i], q[i + 1], h))) o.push(c.px, c.py); return o; }, flat = (u: number, v: number) => on([u, v]), up = (x: number, y: number) => { c.see(x, ...this.head(y)); return [c.px, c.py]; }, dark = p.dark, W = WIDE, O = W + .075;
    c.see(0, 0, 1.4); pen.soft(c.px, c.py + .1 * c.k, .75 * c.k, .2 * c.k, l.shade, .6);
    // the two outer sides, from the front of the lane to the top of the board
    for (const m of [-1, 1]) { const top: number[] = [], out: number[] = [], low: number[] = [], rim = [[-.9, .1], [1.2, .1], [1.75, .16], [2.1, .46], [2.35, .74]], [hy, hz] = this.head(.06); rim.push([hz, hy]); for (const [z, y] of rim) { c.see(m * W, y, z); top.push(c.px, c.py); c.see(m * O, y, z); out.push(c.px, c.py); c.see(m * W, z > LIP ? place(0, (z - LIP - .015) / Math.cos(.593))[1] : 0, z); low.push(c.px, c.py); } const back = (q: number[]) => { const o: number[] = []; for (let i = q.length - 2; i >= 0; i -= 2) o.push(q[i], q[i + 1]); return o; }; const foot: number[] = []; for (const [z] of rim) { c.see(m * O, -.05, z); foot.push(c.px, c.py); } pen.poly([...out, ...back(foot)], blend(deep, l.shade, .35)); pen.polyFade([...low, ...back(top)], [blend(wood, l.shade, .15), blend(deep, l.shade, dark ? .45 : .25)]); pen.polyFade([...top, ...back(out)], [blend(wood, l.shine, dark ? .16 : .25), wood, blend(wood, l.shade, .2)]); pen.trail(top, 1.3, l.brass[1], .9); pen.trail(out, 1, l.shade, .35); }
    // the cloth
    const face = on([-W, 0, W, 0, W, LONG, -W, LONG]); pen.polyFade(face, [blend(cloth, l.shade, dark ? .25 : .05), cloth, blend(cloth, l.shade, dark ? .35 : .12)]); pen.inside(face, () => { const q = flat(0, .62); pen.soft(q[0], q[1], .5 * c.k, .42 * c.k, l.glow, dark ? .34 : .42); for (const m of [-1, 1]) { const a = flat(m * W, 0), b = flat(m * W, LONG), d = flat(m * (W - .06), LONG), e = flat(m * (W - .06), 0); pen.poly([...a, ...b, ...d, ...e], l.shade, .22); } const s = flat(0, LONG); pen.fade(s[0] - W * c.k, s[1], W * 2 * c.k, .1 * c.k, [l.shade + '90', l.shade + '00']); });
    for (const r of [.355, .375]) { const o: number[] = []; for (let i = 0; i <= 40; i++) { const g = i / 40 * 6.2832; o.push(...flat(Math.cos(g) * Math.min(r, .385), .44 + Math.sin(g) * r)); } pen.trail(o, r < .36 ? 1.6 : .8, p.look.trim, .7, true); }
    const disc = (u: number, v: number, r: number, col: string, a = 1) => { const o: number[] = []; for (let i = 0; i < 26; i++) { const g = i / 26 * 6.2832; o.push(u + Math.cos(g) * r, v + Math.sin(g) * r); } pen.poly(on(o), col, a); return on(o); }, hole = (i: number) => { const q = HOLES[i]; disc(q.u, q.v, q.r + .009, l.brass[1]); const o = disc(q.u, q.v, q.r, l.hole); pen.inside(o, () => { const a = flat(q.u, q.v + q.r * .5); pen.soft(a[0], a[1], q.r * 1.1 * c.k, q.r * .5 * c.k, blend(deep, l.shine, .1), .55); }); };
    pen.poly(on([-W, 0, W, 0, W, .078, -W, .078]), l.hole);
    // From the back to the front, so a nearer ring stands before what's in it
    for (const [a, b, d, e] of SLATS) { const foot = on([a, b, d, e]), top = on([a, b, d, e], WALL); const s = Math.sign(a); pen.poly([...on([a, b, d, e, d, e - .03, s * W, .93], WALL)], blend(wood, l.shine, .1)); pen.poly([...foot, top[2], top[3], top[0], top[1]], blend(wood, l.shade, .3)); pen.trail(top, 2, l.brass[1]); }
    for (const i of [4, 5]) { disc(RINGS[i].u, RINGS[i].v, RINGS[i].r, l.ivory, .95); hole(i); this.ring(pen, l, RINGS[i], 'all'); } disc(0, .845, .092, l.ivory, .95); hole(3); this.paint(pen, 50, 0, .894, .036, flat, l.band); this.ring(pen, l, RINGS[3], 'all'); for (const i of [4, 5]) this.paint(pen, 100, RINGS[i].u, .815, .046, flat, l.ivory);
    disc(0, .42, .29, blend(cloth, l.ivory, .2)); this.ring(pen, l, RINGS[0], 'far'); disc(0, .455, .185, blend(cloth, l.ivory, .55)); this.ring(pen, l, RINGS[1], 'far'); disc(0, .49, .092, l.ivory); this.ring(pen, l, RINGS[2], 'far'); hole(2); this.paint(pen, 40, 0, .543, .036, flat, l.band); this.ring(pen, l, RINGS[2], 'near'); hole(1); for (const m of [-1, 1]) this.paint(pen, 30, m * .138, .44, .042, flat, blend(l.band, l.shade, .1)); this.ring(pen, l, RINGS[1], 'near'); hole(0); for (const m of [-1, 1]) this.paint(pen, 20, m * .235, .37, .05, flat, l.ivory); this.ring(pen, l, RINGS[0], 'near');
    // the sign: a striped awning with a scalloped edge over a board of wood
    const A = up(-O, 0), B = up(O, 0), T = up(O, .27), tw = B[0] - A[0], hh = A[1] - T[1]; pen.fade(A[0], T[1], tw, hh, [blend(wood, l.shine, .08), wood, deep]); pen.rect(A[0], A[1] - 2, tw, 3, l.brass[1]); const n = 11, sw = tw / n; for (let i = 0; i < n; i++) { const x = A[0] + i * sw, col = i % 2 ? l.tent[1] : l.tent[0]; pen.rect(x, T[1] - 1, sw + .5, hh * .36, col); pen.disc(x + sw / 2, T[1] + hh * .36, sw / 2, col); } pen.fade(A[0], T[1] - 1, tw, hh * .42, [l.shine + '30', l.shade + (dark ? '48' : '18')]); pen.round(A[0] - 4, T[1] - 5, tw + 8, 7, 3.5, l.brass[1]); pen.round(A[0] - 2, T[1] - 4.4, tw + 4, 2.4, 1.2, l.brass[0], .8);
    for (const [x, y, side] of BULBS) { const q = side ? this.side(x, y) : up(x, .055); pen.disc(q[0], q[1], .0155 * c.k, l.brass[2]); pen.disc(q[0], q[1], .0115 * c.k, l.off); }
  }
  /** A bulb on one of the sides. */ private side(x: number, v: number) { const c = this.cam, [, y, z] = place(0, v); c.see(x, y + .1 + v * .11, z); return [c.px, c.py]; }
  private lights(pen: Pen, l: L) { const c = this.cam, go = this.lit?.big && !this.p.calm ? 9 : this.p.calm ? 0 : 1.6; BULBS.forEach(([x, y, side], i) => { const a = go ? .45 + .55 * Math.max(0, Math.sin(this.t * go - i * (this.lit?.big ? 1.57 : .7))) : .8; c.see(x, ...this.head(.055)); const q = side ? this.side(x, y) : [c.px, c.py]; pen.soft(q[0], q[1], .055 * c.k, .055 * c.k, l.glow, a * (this.p.dark ? .7 : .5)); pen.disc(q[0], q[1], .0115 * c.k, l.bulb, a); }); }
  /** The lane and its lip. In front of the board, so a ball that rolls down behind the lip is gone. */
  private lane(pen: Pen, l: L) {
    const c = this.cam, p = this.p, wood = p.look.wood, high = (z: number) => TOP * Math.max(0, (z - RISE) / (LIP - RISE)) ** 2, q = (pts: number[][]) => { const o: number[] = []; for (const [x, y, z] of pts) if (c.see(x, y, z)) o.push(c.px, c.py); return o; }, base = blend(l.lane[0], wood, .35), zs = [RISE, 1.8, 1.85, 1.9, 1.94, 1.98, LIP];
    pen.polyFade(q([[-LANE, 0, -.9], [LANE, 0, -.9], [LANE, 0, RISE], [-LANE, 0, RISE]]), [blend(base, l.shade, .1), base, blend(base, l.shine, p.dark ? .1 : .2)]); for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1]; pen.poly(q([[-LANE, high(a), a - .004], [LANE, high(a), a - .004], [LANE, high(b), b], [-LANE, high(b), b]]), blend(base, l.shine, (p.dark ? .1 : .2) + i * .045)); }
    for (let i = 1; i < 6; i++) { const x = -LANE + i / 6 * LANE * 2; pen.trail(q([[x, 0, -.9], [x, 0, RISE], ...zs.map(z => [x, high(z), z])]), 1, l.shade, .22); } const r = chance(7); for (let i = 0; i < 16; i++) { const j = Math.floor(r() * 6), x = -LANE + j / 6 * LANE * 2, z = r() * 1.7 - .3; pen.trail(q([[x, 0, z], [x + LANE / 3, 0, z]]), 1, l.shade, .25); }
    for (const [z, s] of [[1.02, .045], [1.25, .042], [1.48, .038]]) for (const m of [-.5, 0, .5]) { const x = m * LANE * .95; pen.poly(q([[x - s * .5, 0, z], [x, 0, z + s * 2.4], [x + s * .5, 0, z], [x, 0, z + s * .5]]), m ? l.brass[1] : l.ivory, .85); } c.see(0, 0, 1.2); pen.soft(c.px, c.py, .25 * c.k, .17 * c.k, l.shine, p.dark ? .1 : .25);
    { const y = (v: number) => TOP * v * v, at = (x: number, v: number) => { c.see(x, y(v) + .002, RISE + (LIP - RISE) * v - .003); return [c.px, c.py]; }; const A = at(-.075, .985), B = at(.075, .985), C = at(.075, .7), D = at(-.075, .7); pen.poly([...A, ...B, ...C, ...D], l.brass[1]); pen.trail([...A, ...B, ...C, ...D], 1.2, l.brass[0], 1, true); this.paint(pen, 10, 0, 0, .062, (x, h) => at(x, .855 + h * 1.9), l.dark); }
    for (const m of [-1, 1]) { const a = m * LANE, b = m * (LANE + .06), pts = [-.9, 1.5, RISE, 1.85, 1.94, LIP]; const top = pts.map(z => [a, high(z) + .055, z]), out = pts.map(z => [b, high(z) + .055, z]), low = pts.map(z => [a, high(z), z]); pen.poly(q([...low, ...[...top].reverse()]), blend(p.look.deep, l.shade, .2)); pen.polyFade(q([...top, ...[...out].reverse()]), [blend(wood, l.shine, .22), wood]); pen.trail(q(top), 1.2, l.brass[1], .8); } pen.trail(q([[-LANE, TOP, LIP], [LANE, TOP, LIP]]), .016 * c.k, l.brass[1]); pen.trail(q([[-LANE, TOP + .003, LIP], [LANE, TOP + .003, LIP]]), .006 * c.k, l.brass[0]);
  }
  /** The fair behind: the sky, tents, and the ground. */
  private place(pen: Pen, l: L) {
    const { w, h, cam: c, p } = this; c.see(0, 0, 6); const hor = Math.min(h * .62, c.py), r = chance(83); pen.fade(0, 0, w, hor + 2, l.sky, { at: [0, .4, .78, 1] }); if (p.dark) for (let i = 0; i < 50; i++) pen.disc(r() * w, r() * hor * .6, .4 + r() * .8, l.star, .25 + r() * .6); else pen.soft(w * .14, hor - 120, w * .7, w * .7, l.glow, .8);
    for (let i = 0; i < 9; i++) { const x = (i + r() * .6 - .3) / 8 * w, s = 26 + r() * 34; pen.soft(x, hor + 4, s * 1.3, s, l.far[i % 2], 1, .6); } for (const [x, s] of [[.02, 78], [.97, 92], [.2, 46], [.82, 50]]) { const X = x * w, top = hor - s * 1.25, n = 6; for (let i = 0; i < n; i++) { const a = X - s * .7 + i / n * s * 1.4, b = X - s * .7 + (i + 1) / n * s * 1.4; pen.poly([X, top, b, hor - s * .5, b, hor + 3, a, hor + 3, a, hor - s * .5], i % 2 ? l.tent[1] : l.tent[0], p.dark ? .5 : .75); } pen.poly([X, top, X + s * .7, hor - s * .5, X + s * .7, hor + 3, X, hor + 3], l.shade, p.dark ? .35 : .1); pen.line(X, top, X, top - 12, 1.4, l.brass[1]); pen.poly([X, top - 12, X + 11, top - 8.5, X, top - 5], l.band); if (p.dark) pen.soft(X, hor - 6, s * .7, s * .5, l.glow, .4); }
    pen.fade(0, hor, w, h - hor, [l.ground[1], l.ground[0]]); if (p.dark) { pen.soft(w / 2, hor + 40, w * .7, 130, l.glow, .2); pen.fade(0, 0, w * .14, h, [l.edge + '90', l.edge + '00'], { side: true }); pen.fade(w * .86, 0, w * .14, h, [l.edge + '00', l.edge + '90'], { side: true }); }
  }
  /** A big wheel far behind, turning slowly. */
  private wheel(pen: Pen, l: L) { const { w } = this, x = w * .87, y = this.room.y + 44, r = Math.min(74, w * .19), a = this.p.calm ? 10 : this.t * 5; pen.put(x, y, 1, 1, a % 360, () => pen.still('wheel' + this.p.dark + r, () => { pen.ring(0, 0, r, 2.2, l.spoke); pen.ring(0, 0, r * .82, 1, l.spoke, .8); for (let i = 0; i < 12; i++) { const g = i / 12 * 6.2832, c = Math.cos(g), s = Math.sin(g); pen.line(0, 0, c * r, s * r, 1, l.spoke, .8); if (this.p.dark) pen.soft(c * r, s * r, 7, 7, l.glow, .8); pen.disc(c * r, s * r, this.p.dark ? 1.9 : 3.4, this.p.dark ? l.bulb : i % 2 ? l.tent[0] : l.brass[1]); } pen.disc(0, 0, 5, l.brass[1]); })); }
}
