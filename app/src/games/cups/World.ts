import { Finger } from '../../stage/aim';
import { blend } from '../../stage/blend';
import { ease, ramp } from '../../stage/camera';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World, type Play } from '../../stage/World';
import { LOOK } from './look';
import { END, FOOT, FULL, HAND, hop, R, SHAPES, TALL, toHop, TOP, Toss, WIDE, type Cup } from './toss';

/** An ordinary flick, in points a second, lands in the middle of the glasses; how much further a quicker one goes; how near a throw must be to get help, in metres; where "straight in" ends and "off the table" begins; how often a ball is noted down, ms. */
const FLICK = 1500, MID = 1.88, FURTHER = 1.15, NEAR = .11, SPLIT = 1.5, EVERY = 17;
/** Which shape so many glasses stand in. Two balls can go in at once, so there may be five, or two. */
const shape = (n: number) => n > 6 ? 10 : n > 3 ? 6 : 3;
const CY = 1.25, CZ = -.75, /** How flat a glass's round top looks. */ FLAT = (CY - TALL) / (1.9 - CZ);
type L = typeof LOOK.dark; type Seen = { x: number; y: number; z: number; turn: number; wet: number; a: number; mark: { x: number; z: number; t: number } };
type Gone = { cup: Cup; ball: Toss; t: number };

export class Garden extends World {
  phase: 'ready' = 'ready'; /** For the tests. */ readonly mid = MID; readonly further = FURTHER; cups: Cup[] = []; /** How many glasses this shape is for. */ shape = 10; balls: Toss[] = []; /** In a row. */ row = 0; /** How far along the next ball is, 0 to 1. */ up_ = 0; /** Racks cleared. */ racks = 0;
  private f = new Finger(); private ms = 0; private n = 0; private usual = 0; private gone: Gone[] = []; private late = new Map<Toss, number>(); private judged = new WeakSet<Toss>(); private tape = new Map<Toss, { v: number[]; at: number[]; due: number }>(); private told = ''; private come = 1; private wait = 0; private drops: number[][] = []; private show: Seen | null = null; private what = [0, 0, 0, 0]; private s = 0; private near = 0; private fall = 0; private cheer = 0;
  constructor(p: Play) { super(p); this.ms = p.now() - p.start; for (let i = p.list.length - 1; i >= 0 && p.list[i] > 0; i--) this.row++; const m = p.mark; this.lay(m ? m[0] : 10, m ? m[1] : 1023); this.racks = m?.[2] ?? 0; }
  get hot() { return this.row >= this.p.course.HOT; } get busy() { return this.balls.some(b => !b.over); } private get left() { return Math.max(0, Math.ceil(this.p.course.secs - this.ms / 1000)); }
  private lay(shape: number, mask: number) { this.shape = shape; this.cups = SHAPES[shape].map(([x, z], i) => ({ i, x, z, tx: x, tz: z, shake: 0 })).filter(c => mask >> c.i & 1); }
  private get mask() { return this.cups.reduce((a, c) => a | 1 << c.i, 0); }

  // --- the finger: flick up; softer, and it bounces first ---
  down(x: number, y: number, t: number) { if (this.p.locked || this.reel || this.up_ < .6) return; this.f.down(x, y, t); this.p.feel('pick'); }
  move(x: number, y: number, t: number) { if (this.f.on) this.f.move(x, y, t); }
  up(t: number) {
    if (!this.f.on) return; const f = this.f, v = f.speed(t), up = -v.y; f.up(); if (this.p.locked) return; if (up < 260 || f.dy > -20) { if (Math.hypot(f.dx, f.dy) > 12) this.p.hud({ now: 'now.harder' }); return; }
    const e = Math.log(up / FLICK) - this.usual, far = MID + FURTHER * e, lean = Math.max(-1, Math.min(1, (f.dx / -f.dy + v.x / up) / 2)); this.aim(); const c = this.cam; c.see(HAND.x, HAND.y, HAND.z); const y = c.py, goal = far > SPLIT ? far : hop(far); c.see(0, TALL, Math.max(1.5, Math.min(2.2, goal))); const x = lean * (y - c.py) / c.k;
    // Everyone flicks a little differently: what's ordinary for this person slowly becomes the ordinary throw. Soft ones are meant to be soft.
    if (far > SPLIT && Math.abs(e) < .5) this.usual = Math.max(-.4, Math.min(.4, this.usual + e * .12)); this.throw(x, goal, far <= SPLIT);
  }
  cancel() { this.f.up(); }
  /** A ball that would come down here, at the height of the glasses. `low`: off the table. */
  throw(x: number, z: number, low = false) {
    let near: Cup | null = null, d = NEAR; for (const c of this.cups) { const q = Math.hypot(c.tx - x, c.tz - z); if (q < d) { d = q; near = c; } }
    if (near) { const h = (this.p.easy ? .66 : .24) * (low ? .5 : 1) * Math.max(.4, .88 ** this.row) * (1 - (d / NEAR) ** 2); x += (near.tx - x) * h; z += (near.tz - z) * h; }
    const far = low ? toHop(z) : z, b = new Toss(low ? x * (far - HAND.z) / (z - HAND.z) : x, far, this.n++); this.balls.push(b); this.tape.set(b, { v: [], at: [], due: 0 }); this.up_ = 0; this.p.feel('whoosh');
  }

  step(dt: number) {
    const p = this.p; for (const c of this.cups) { c.shake *= Math.exp(-dt * 5); c.x = ease(c.x, c.tx, dt, 9); c.z = ease(c.z, c.tz, dt, 9); } this.come = Math.min(1, this.come + dt * 1.9); this.cheer = Math.max(0, this.cheer - dt * .7); for (const d of this.drops) { d[0] += d[3] * dt; d[1] += d[4] * dt; d[2] += d[5] * dt; d[4] -= 9 * dt; d[6] -= dt; } if (this.drops.length && this.drops[0][6] < 0) this.drops = [];
    for (const g of this.gone) { g.t += dt; g.ball.step(dt, []); } this.gone = this.gone.filter(g => g.t < 1.15); if (this.reel) { this.replay(dt); return; }
    const now = p.now() - p.start; this.ms += dt * 1000; const off = now - this.ms; this.ms += Math.abs(off) > 400 ? off : off * Math.min(1, dt * 3);
    // At six and at three they close up, and after ten there's a fresh ten: when nothing is in the air. Until then, no new ball.
    if (this.wait) { if (!this.busy && (this.wait -= dt) <= 0) { this.wait = 0; this.tidy(); } } else this.up_ = Math.min(1, this.up_ + dt * 4.2);
    for (const b of this.balls) { b.step(dt, this.cups); this.note(b, dt); this.hear(b); if (b.over) this.late.set(b, (this.late.get(b) ?? 0) + dt); } this.balls = this.balls.filter(b => { const on = !b.cup && (this.late.get(b) ?? 0) < .8; if (!on && !b.cup) this.tape.delete(b); return on; }); for (const g of this.gone) this.note(g.ball, dt);
    this.say();
  }
  private tidy() {
    const n = this.cups.length; if (n === 0) { this.lay(10, 1023); this.racks++; this.come = 0; this.p.feel('roll'); } else { const to = SHAPES[shape(n)].slice(0, n), left = [...this.cups].sort((a, b) => a.z - b.z || a.x - b.x); to.forEach(([x, z], i) => { let k = 0; left.forEach((c, j) => { if (Math.hypot(c.x - x, c.z - z) < Math.hypot(left[k].x - x, left[k].z - z)) k = j; }); const c = left.splice(k, 1)[0]; c.i = i; c.tx = x; c.tz = z; }); this.shape = shape(n); this.p.feel('deal'); } this.p.keep([this.shape, this.mask, this.racks]);
  }
  private hear(b: Toss) {
    const p = this.p; for (const { k, v } of b.heard) if (k === 'glass') { if (v > .1) p.feel('cup'); } else if (k === 'table') { if (v > .12) p.feel('bounce'); } else this.scored(b); b.heard.length = 0;
    if (b.over && !b.cup && !this.judged.has(b)) { this.judged.add(b); this.row = 0; p.keep([this.shape, this.mask, this.racks]); p.shot(0); p.hud({ run: 0, add: 0 }); }
  }
  private scored(b: Toss) {
    const p = this.p, c = b.cup!, was = this.mask; this.judged.add(b); this.cups = this.cups.filter(q => q !== c); this.gone.push({ cup: c, ball: b, t: 0 }); const last = !this.cups.length, left = Math.max(0, Math.floor(p.course.secs - this.ms / 1000)), v = p.course.worth(this.row, b.bounced, last ? left : 0), t = this.tape.get(b)!; this.row++; this.splash(c); p.feel('splash'); if (this.row === p.course.HOT) p.feel('good'); if (last) { p.feel('bell'); this.cheer = 1; }
    const n = this.cups.length; if (shape(n) !== this.shape || !n) this.wait = n ? .2 : .9;
    // What's left is remembered as it will be, so a pause never brings a glass back.
    p.keep(n === 0 ? [10, 1023, this.racks + 1] : this.wait ? [shape(n), (1 << n) - 1, this.racks] : [this.shape, this.mask, this.racks]); p.shot(v, { dt: EVERY, p: { b: { f: 0, v: t.v }, what: { f: 0, n: 4, v: [this.shape, was, c.i, b.bounced ? 1 : 0] } } }, (b.bounced ? 10000 : 1000) + Math.round(c.z * 1000) + Math.round(Math.abs(c.x) * 100)); p.hud({ run: this.row, add: v, n: p.list.length, cups: n, off: b.bounced, clear: last });
  }
  private splash(c: Cup) { if (this.p.calm) return; const r = chance(this.n * 31 + c.i); this.drops = Array.from({ length: 11 }, () => { const a = r() * 6.28, s = .12 + r() * .22; return [c.x + Math.cos(a) * .02, FULL + .01, c.z + Math.sin(a) * .02, Math.cos(a) * s, .9 + r() * .9, Math.sin(a) * s, .5]; }); }
  private say() { const left = this.left, s = this.ms / 1000; if (s <= 0) return; const now = this.wait && !this.cups.length || this.cheer > .2 ? 'now.clear' : this.hot ? 'now.hot' : this.p.list.length > 4 && this.cups.length > 3 && s % 24 < 9 ? 'now.bounce' : 'now.play', key = now + left; if (key !== this.told) { this.told = key; this.p.hud({ now, left }); } }

  // --- a throw as numbers, and shown again: as it was, then slowly from nearer ---
  private note(b: Toss, dt: number) { const t = this.tape.get(b); if (!t) return; t.due -= dt * 1000; if (t.due > 0 || t.v.length > 420 || b.wet > .5) return; t.due += EVERY; const at = [b.x, b.y, b.z].map(v => Math.round(v * 1000)); for (let i = 0; i < 3; i++) t.v.push(t.at.length ? at[i] - t.at[i] : at[i]); t.at = at; }
  watch(path: Path) { super.watch(path); this.what = this.reel!.at('what', 0)!; this.s = -.35; this.again(); }
  private again() { this.lay(this.what[0], this.what[1]); this.come = 1; this.gone = []; this.show = { x: 0, y: HAND.y, z: 0, turn: 0, wet: 0, a: 0, mark: { x: 0, z: 0, t: 9 } }; }
  private replay(dt: number) {
    const r = this.reel!, one = r.ms / 1000 + .5, was = this.s; this.s += dt; if (was <= one && this.s > one) this.again(); const twice = this.s > one, slow = .36, ms = twice ? (this.s - one) * 1000 * slow : Math.max(0, this.s) * 1000, o = this.show!, b = r.at('b', Math.min(ms, r.ms))!, vy = b[1] / 1000 - o.y; o.a = this.s < 0 ? 0 : 1; o.turn += dt * (twice ? 4 : 11); o.mark.t += dt * (twice ? slow : 1);
    if (o.y < TALL * .6 && this.fall < 0 && vy > 0 && !o.wet) o.mark = { x: o.x, z: o.z, t: 0 }; if (vy) this.fall = vy; o.x = b[0] / 1000; o.y = b[1] / 1000; o.z = b[2] / 1000; const c = this.cups.find(c => c.i === this.what[2]); if (c && Math.hypot(o.x - c.x, o.z - c.z) < TOP && o.y < TALL) { if (!o.wet) this.splash(c); o.wet += dt * (twice ? slow : 1); } this.near = ease(this.near, twice ? 1 : 0, dt, 3.5);
  }

  // --- the picture ---
  /** Low enough to see over the near glasses and into them. Nothing is tilted, so glasses stand straight. */
  private aim() { const r = this.room, c = this.cam, top = (CY - TALL - .09) / (2.06 - CZ), low = (CY - HAND.y + .035) / (HAND.z - CZ), tall = r.h + 30, F = Math.min(tall / (low - top + .075), r.w * .76 / (.47 / (MID - CZ))); c.x = 0; c.y = CY; c.z = CZ; c.tilt = 0; c.f = F; c.cx = r.x + r.w / 2; c.cy = r.y + tall - low * F - Math.max(0, tall - (low - top + .075) * F) * .25; }
  draw(pen: Pen) {
    this.aim(); const { w, h, p, cam: c, room: r } = this, l = LOOK[p.dark ? 'dark' : 'light'], key = [w, h, r.y, r.h, p.dark, p.look.table, p.look.wood].join();
    const all = () => {
      pen.still('garden' + key, () => this.place(pen, l)); this.lanterns(pen, l); const balls: Seen[] = this.show ? this.show.a ? [this.show] : [] : this.balls.map(b => ({ x: b.x, y: b.y, z: b.z, turn: b.turn, wet: 0, a: Math.min(1, (.8 - (this.late.get(b) ?? 0)) * 4), mark: b.mark }));
      for (const b of balls) { if (!b.wet && b.z < END && Math.abs(b.x) < WIDE && c.see(b.x, 0, b.z)) { const q = Math.max(.12, 1 - b.y / .9); pen.soft(c.px, c.py, R * (2.4 - q) * c.k, R * (2.4 - q) * .5 * c.k, l.shade, .55 * q * b.a); } if (b.mark.t < .35 && c.see(b.mark.x, 0, b.mark.z)) { const q = b.mark.t / .35; pen.hoop(c.px, c.py, (.02 + q * .05) * c.k, (.02 + q * .05) * c.k * .47, 1.6, l.shine, (1 - q) * .7); } }
      // From the back to the front: each glass, and a ball between them where it is. One that's in is behind the front of its glass.
      const list: { z: number; cup?: Cup; ball?: Seen; gone?: Gone }[] = [...this.cups.map(cup => ({ z: cup.z, cup })), ...this.gone.map(gone => ({ z: gone.cup.z, gone })), ...balls.filter(b => !b.wet).map(ball => ({ z: ball.z + (ball.y > TALL ? 0 : .01), ball }))].sort((a, b) => b.z - a.z), into = balls.find(b => b.wet);
      for (const q of list) { if (q.ball) this.orb(pen, l, q.ball); else if (q.gone) { const g = q.gone, k = ramp(g.t, .55, 1.15), s = g.cup.x < -.01 || g.cup.x < .01 && g.cup.i % 2 ? -1 : 1; this.glass(pen, l, g.cup, s * k * k * .5, 1 - k, { ...g.ball, a: 1, wet: g.ball.wet }); } else this.glass(pen, l, q.cup!, 0, 1, into && this.what[2] === q.cup!.i ? into : undefined); }
      for (const d of this.drops) if (c.see(d[0], Math.max(.005, d[1]), d[2])) pen.disc(c.px, c.py, .006 * c.k * Math.min(1, d[6] * 3), l.juice[0], .95);
    };
    if (this.near > .002) { const a = this.near, z = 1 + a * .7; c.see(0, TALL, MID); const x = c.px, y = c.py; pen.put(x + (r.x + r.w / 2 - x) * a - x * z, y + (r.y + r.h * .5 - y) * a - y * z, z, z, 0, all); } else all();
    if (!this.reel && !p.locked && !p.done && !this.wait) this.hand(pen, l);
    pen.fade(0, 0, w, r.y + 18, [p.look.bg, p.look.bg + 'DC', p.look.bg + '00'], { at: [0, .6, 1] }); const lo = Math.max(24, h - r.y - r.h); pen.fade(0, h - lo, w, lo, [p.look.bg + '00', p.look.bg + (p.dark ? 'B0' : '80')]);
  }
  private hand(pen: Pen, l: L) {
    const c = this.cam, f = this.f, u = ramp(this.up_, 0, 1), pull = f.on ? Math.max(-60, Math.min(90, -f.dy * .35)) : 0; if (!c.see(HAND.x, HAND.y, HAND.z)) return; const x = c.px + (f.on ? Math.max(-50, Math.min(50, f.dx * .3)) : 0), y = c.py + (1 - u) * 90 - pull + (this.p.calm || f.on ? 0 : Math.sin(this.t * 2.6) * 1.6), r = R * c.k; if (this.hot) pen.soft(x, y, r * 2.2, r * 2.2, l.glow, .8); this.pong(pen, l, x, y, r, this.n * 2 + u, 1);
    if (!this.p.list.length && !this.balls.length && !f.on) { const t = (this.t * .8) % 1; for (let i = 0; i < 3; i++) { const q = y - r * 1.5 - i * 15 - t * 10; pen.trail([x - 10, q + 7, x, q, x + 10, q + 7], 3, l.lamp, Math.max(0, Math.sin((t - i * .18) * Math.PI)) * .95); } }
  }
  private orb(pen: Pen, l: L, b: Seen) { const c = this.cam; if (c.see(b.x, b.y, b.z)) this.pong(pen, l, c.px, c.py, R * c.k, b.turn, b.a); }
  private pong(pen: Pen, l: L, x: number, y: number, r: number, turn: number, a: number) { pen.ball(x, y, r, l.ball, a); const k = Math.cos(turn), s = Math.sin(turn); let o: number[] = []; for (let i = 0; i <= 18; i++) { const g = i / 18 * 6.2832, Y = Math.cos(g), Z = Math.sin(g), y2 = Y * k - Z * s, z2 = Y * s + Z * k; if (z2 < 0) o.push(x + (.3 * y2 + .1) * r, y - y2 * r * .97); else { if (o.length > 3) pen.trail(o, Math.max(.8, r * .1), l.band, a * .7); o = []; } } if (o.length > 3) pen.trail(o, Math.max(.8, r * .1), l.band, a * .7); pen.soft(x - r * .35, y - r * .42, r * .4, r * .32, l.shine, a * .9); }

  /** One glass, scaled for how far away it is. `dx`: how far it has slid off. A ball in it is drawn between its back and its front. */
  private glass(pen: Pen, l: L, c: Cup, dx: number, a: number, ball?: Seen) {
    const q = this.cam, z = c.z + (1 - ramp(this.come, 0, 1)) * .5, show = a * Math.min(1, this.come * 2); if (show < .02 || !q.see(c.x + dx, 0, z)) return; const x = q.px + (this.p.calm ? 0 : Math.sin(this.t * 46) * c.shake * .006 * q.k), y = q.py, k = q.k, kind = Math.floor(chance(this.p.seed + this.racks * 97 + c.i * 13 + this.shape)() * 4), dark = this.p.dark;
    const put = (name: string, f: () => void) => pen.put(x, y, k, k, 0, () => pen.still(name + dark, f)); if (show < 1) { /* leaving or arriving: it grows or shrinks a little, since pictures kept for later can't fade */ } const s = show < 1 ? Math.max(.01, show) : 1, e = FLAT, body = (y0: number, y1: number) => { const w = (h: number) => FOOT + (TOP - FOOT) * h / TALL; return { w0: w(y0), w1: w(y1) }; };
    const draw = () => {
      put('back' + kind, () => { const { w0, w1 } = body(.012, FULL); pen.soft(.012, .004, FOOT * 1.75, FOOT * .8, l.shade, dark ? .75 : .4); pen.soft(.045, .002, .07, .02, l.juice[1], dark ? .3 : .45); pen.oval(0, 0, FOOT, FOOT * .47, l.glass, .5); pen.poly([-TOP, -TALL, TOP, -TALL, FOOT, 0, -FOOT, 0], l.glass, dark ? .1 : .28); pen.oval(0, -.012, w0, w0 * .46, l.juice[2]); pen.polyFade([-w1, -FULL, w1, -FULL, w0, -.012, -w0, -.012], [l.juice[1], l.juice[0], l.juice[1], l.juice[2]], { side: true, at: [0, .3, .7, 1] }); pen.oval(0, -FULL, w1, w1 * e, l.top); pen.hoop(0, -FULL, w1 * .96, w1 * e * .95, .0025, l.juice[1], .8);
        if (kind === 1 || kind === 3) { pen.put(-.008, -FULL - .002, 1, e * 1.05, 20, () => { pen.disc(0, 0, .03, l.peel); pen.disc(0, 0, .0255, l.flesh); for (let i = 0; i < 4; i++) { const g = i / 4 * Math.PI; pen.line(-Math.cos(g) * .024, -Math.sin(g) * .024, Math.cos(g) * .024, Math.sin(g) * .024, .0022, l.peel, .6); } }); } if (kind >= 2) for (const [mx, my, t] of [[.02, .004, 25], [.006, .011, -30]]) pen.put(mx, -FULL + my - .004, 1, .6, t, () => { pen.oval(0, 0, .018, .0085, l.mint[0]); pen.line(-.016, 0, .016, 0, .0016, l.mint[1]); }); pen.arc(0, -TALL, TOP, TOP * e, 180, 180, .0038, l.rim, dark ? .55 : .8); });
      if (ball) { const t = ball.wet, g = body(0, FULL).w1; for (const d of [0, .18]) { const v = (t - d) / .6; if (v > 0 && v < 1) pen.hoop(x, y - FULL * k, g * v * k, g * v * e * k, 1.3, l.shine, (1 - v) * .9); } q.see(ball.x + dx, ball.y, ball.z); this.pong(pen, l, q.px, q.py, R * k, ball.turn, 1); }
      put('front' + (kind === 0 ? 1 : 0), () => { const { w0, w1 } = body(.012, FULL), front: number[] = []; for (let i = 0; i <= 12; i++) { const g = i / 12 * Math.PI; front.push(Math.cos(g) * w1, -FULL + Math.sin(g) * w1 * e); } const foot: number[] = []; for (let i = 0; i <= 12; i++) { const g = Math.PI - i / 12 * Math.PI; foot.push(Math.cos(g) * w0, -.012 + Math.sin(g) * w0 * .46); } pen.polyFade([...front, ...foot], [l.juice[0], l.juice[1]], { a: .62 }); pen.poly([-TOP * .8, -TALL + .012, -TOP * .55, -TALL + .018, -FOOT * .5, -.002, -FOOT * .74, -.006], l.shine, dark ? .3 : .55); pen.poly([TOP * .74, -TALL + .016, TOP * .84, -TALL + .012, FOOT * .8, -.01, FOOT * .72, -.008], l.shine, dark ? .18 : .4); pen.arc(0, 0, FOOT, FOOT * .47, 10, 160, .003, l.shine, .5); pen.trail([-TOP, -TALL, -FOOT, 0], .0022, l.rim, dark ? .35 : .7); pen.trail([TOP, -TALL, FOOT, 0], .0022, l.rim, dark ? .35 : .7); pen.arc(0, -TALL, TOP, TOP * e, 0, 180, .0048, l.rim, dark ? .85 : 1); if (!dark) pen.arc(0, -TALL, TOP * 1.03, TOP * e * 1.06, 0, 180, .0015, l.juice[2], .55);
        if (kind === 0) pen.put(TOP * .78, -TALL - .006, 1, 1, 18, () => { pen.disc(0, 0, .027, l.peel); pen.disc(0, 0, .0225, l.flesh); for (let i = 0; i < 4; i++) { const g = i / 4 * Math.PI; pen.line(-Math.cos(g) * .021, -Math.sin(g) * .021, Math.cos(g) * .021, Math.sin(g) * .021, .002, l.peel, .65); } }); });
    }; if (s < 1) pen.put(x * (1 - s), y * (1 - s), s, s, 0, draw); else draw();
  }
  /** Paper lanterns on a cord, swaying a little. */
  private lanterns(pen: Pen, l: L) { const { w, t, p } = this, r = this.room, y0 = r.y + 26, n = 5; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = u * w, y = y0 + Math.sin(u * Math.PI) * 15 - 15 + (i % 2) * 5, s = Math.min(19, w * .046) * (i % 2 ? .84 : 1); pen.put(x, y, 1, 1, p.calm ? 0 : Math.sin(t * .9 + i * 1.7) * 3.4, () => pen.still(`lamp${i % 3}${p.dark}${s}`, () => { const c = l.paper[i % 3]; if (p.dark) pen.soft(0, s * 1.5, s * 4, s * 4, l.glow, .55); pen.line(0, -2, 0, s * .6, 1.2, l.cord); pen.oval(0, s * 1.5, s, s * .94, c); pen.soft(0, s * 1.55, s * .8, s * .8, l.lamp, p.dark ? .95 : .7); for (const q of [-.5, 0, .5]) pen.hoop(0, s * (1.5 + q * 1.1), s * Math.sqrt(1 - q * q), s * .1, .7, l.cord, .3); pen.rect(-s * .34, s * .5, s * .68, 2.4, l.cord); pen.rect(-s * .34, s * 2.38, s * .68, 2.4, l.cord); })); } }
  private place(pen: Pen, l: L) {
    const { w, h, cam: c, p } = this, dark = p.dark, r = chance(271), wood = p.look.wood, cloth = p.look.table, trim = p.look.trim, q = (pts: number[][]) => { const o: number[] = []; for (const [x, y, z] of pts) if (c.see(x, y, z)) o.push(c.px, c.py); return o; }; c.see(0, 0, END); const far = c.py, fk = c.k, hor = far - 62; pen.fade(0, 0, w, hor + 30, l.sky, { at: [0, .4, .78, 1] });
    if (dark) { for (let i = 0; i < 60; i++) pen.disc(r() * w, r() * hor * .75, .4 + r() * .8, l.star, .25 + r() * .6); } else { pen.soft(w * .2, hor - 30, w * .8, w * .8, l.glow, .95); pen.soft(w * .2, hor - 30, 44, 44, l.lamp, 1, .5); }
    // trees and a hedge with flowers, a low wall, and the grass
    for (const [x, s] of [[.04, 74], [.93, 88], [.3, 40], [.72, 46]]) { const X = x * w, Y = hor + 6; pen.trail([X, Y + 12, X + 2, Y - s * .6, X - s * .16, Y - s * .95], s * .09, l.trunk); pen.trail([X + 1, Y - s * .5, X + s * .22, Y - s * .9], s * .06, l.trunk); for (let i = 0; i < 9; i++) { const g = r() * 6.28, d = Math.sqrt(r()) * s * .55; pen.soft(X + Math.cos(g) * d, Y - s * 1.12 + Math.sin(g) * d * .62, s * .42, s * .34, l.hedge[i % 3], .95, .55); } }
    for (let i = 0; i < 22; i++) { const x = (i + r() * .6) / 21 * w, s = 15 + r() * 15; pen.soft(x, hor + 14, s * 1.3, s, l.hedge[i % 3], 1, .65); if (r() < .7) for (let k = 0; k < 3; k++) pen.disc(x + (r() - .5) * 24, hor + 6 + (r() - .5) * 14, 1.4 + r() * 1.3, l.flower, dark ? .6 : .9); } pen.fade(0, hor + 20, w, 34, l.wall); pen.rect(0, hor + 18, w, 4, blend(l.wall[0], l.shine, dark ? .12 : .4)); pen.fade(0, hor + 52, w, h - hor, [l.grass[1], l.grass[0]]);
    if (dark) { pen.soft(w / 2, far - 20, w * .75, 120, l.glow, .3); }
    // the table: boards, a runner with a border, and what else is on it
    const E = [[-WIDE, 0, -.4], [WIDE, 0, -.4], [WIDE, 0, END], [-WIDE, 0, END]], top = q(E), base = blend(wood, l.shine, dark ? .1 : .3); pen.poly(q([[-WIDE, 0, END], [WIDE, 0, END], [WIDE, -.05, END], [-WIDE, -.05, END]]), l.shade); pen.polyFade(top, [blend(base, l.shade, dark ? .25 : .02), base, blend(base, l.shade, dark ? .3 : .08)]); for (let i = 1; i < 6; i++) { const x = -WIDE + i / 6 * WIDE * 2; pen.trail(q([[x, 0, .2], [x, 0, END]]), 1.2, l.shade, .3); } pen.trail(q([[-WIDE, 0, END], [WIDE, 0, END]]), 1.6, l.shine, dark ? .22 : .5); for (const m of [-1, 1]) pen.trail(q([[m * WIDE, 0, .2], [m * WIDE, 0, END]]), 2, l.shade, .35);
    const H = .272, run = q([[-H, 0, -.4], [H, 0, -.4], [H, 0, END], [-H, 0, END]]); pen.trail(q([[-H - .006, 0, .2], [-H - .006, 0, END], [H + .006, 0, END], [H + .006, 0, .2]]), 4, l.shade, .25); pen.polyFade(run, [blend(cloth, l.shade, dark ? .3 : .02), cloth, blend(cloth, l.shade, dark ? .12 : .06)]); for (const [d, k, a] of [[.022, 2, .9], [.036, .9, .7]]) pen.trail(q([[-H + d, 0, .2], [-H + d, 0, END - d], [H - d, 0, END - d], [H - d, 0, .2]]), k, trim, a);
    for (let z = .95; z < END - .1; z += .155) for (const m of [-1, 1]) { const x = m * (H - .058), s = .014; pen.trail(q([[x - s, 0, z], [x, 0, z + s * 1.5], [x + s, 0, z], [x, 0, z - s * 1.5]]), 1, trim, .65, true); } c.see(0, 0, 1.84); pen.soft(c.px, c.py, .36 * c.k, .2 * c.k, l.glow, dark ? .5 : .4);
    { c.see(-.338, 0, 2.27); const x = c.px, y = c.py, k = c.k; pen.soft(x + .01 * k, y, .085 * k, .035 * k, l.shade, .6); const J = [-.05, 0, .05, 0, .062, -.1, .046, -.17, .052, -.21, -.052, -.21, -.046, -.17, -.062, -.1].map((v, i) => i % 2 ? y + v * k : x + v * k), f = [-.049, -.004, .049, -.004, .061, -.1, .051, -.15, -.051, -.15, -.061, -.1].map((v, i) => i % 2 ? y + v * k : x + v * k); pen.arc(x - .06 * k, y - .125 * k, .034 * k, .05 * k, 90, 180, .012 * k, l.glass, .55); pen.poly(J, l.glass, dark ? .22 : .45); pen.polyFade(f, [l.juice[1], l.juice[0], l.juice[2]], { side: true }); pen.oval(x, y - .15 * k, .051 * k, .018 * k, l.top); pen.hoop(x, y - .21 * k, .052 * k, .018 * k, 1.4, l.rim, .9); pen.poly([x - .036 * k, y - .19 * k, x - .026 * k, y - .19 * k, x - .034 * k, y - .03 * k, x - .044 * k, y - .03 * k], l.shine, .45); }
    { c.see(.345, 0, 2.25); const x = c.px, y = c.py, k = c.k; pen.soft(x, y, .095 * k, .035 * k, l.shade, .6); for (const [a, b, s] of [[-.035, -.066, .03], [.033, -.068, .031], [0, -.086, .032], [-.012, -.06, .03]]) { pen.ball(x + a * k, y + b * k, s * k, [l.flesh, l.peel, l.juice[2]]); } const o: number[] = []; for (let i = 0; i <= 14; i++) { const g = i / 14 * Math.PI; o.push(x + Math.cos(g) * .08 * k, y - .055 * k + Math.sin(g) * .055 * k); } pen.polyFade(o, l.bowl); pen.arc(x, y - .055 * k, .08 * k, .016 * k, 0, 180, 1.6, l.shine, .5); } void fk;
    if (dark) { pen.fade(0, 0, w * .16, h, [l.edge + 'A0', l.edge + '00'], { side: true }); pen.fade(w * .84, 0, w * .16, h, [l.edge + '00', l.edge + 'A0'], { side: true }); } pen.trail(Array.from({ length: 31 }, (_, i) => { const u = i / 30; return [u * w, this.room.y + 26 + Math.sin(u * Math.PI) * 15 - 17]; }).flat(), 1.3, l.cord);
  }
}
