import { ease, ramp } from '../../stage/camera';
import { Finger } from '../../stage/aim';
import { blend } from '../../stage/blend';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World, type Box, type Play } from '../../stage/World';
import { BALL, CUP, FULL, gateAt, Green, inside, THICK, type Hole } from './green';
import { LOOK } from './look';

/** How far the camera looks down, and from how far away. Ten units are a metre. */
const TILT = 1.1, AWAY = 170, UP = Math.cos(TILT), FLAT = Math.sin(TILT), HIGH = 1.9, WIDE = 2, /** How often a putt is noted down, in ms. */ EVERY = 22;
type L = typeof LOOK.dark;
/** The same shape, larger by `d` on every side. */
const grow = (p: number[][], d: number) => { const n = p.length; let area = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const s = area > 0 ? 1 : -1; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = Math.hypot(q[0] - a[0], q[1] - a[1]), v = Math.hypot(b[0] - q[0], b[1] - q[1]), nx = (q[1] - a[1]) / u, ny = -(q[0] - a[0]) / u, mx = (b[1] - q[1]) / v, my = -(b[0] - q[0]) / v, k = d * s / Math.max(.6, 1 + nx * mx + ny * my); return [q[0] + (nx + mx) * k, q[1] + (ny + my) * k]; }); };
const cw = (p: number[][]) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a > 0 ? p : [...p].reverse(); };

export class Greens extends World {
  phase: 'ready' | 'roll' | 'in' | 'wet' | 'most' | 'rest' = 'ready'; /** Which hole of the game, and the strokes at it so far. */ i = 0; n = 0; hole!: Hole; green!: Green; /** What a finger says now: which way, and how hard, 0 to 1. */ aim: { a: number; p: number } | null = null;
  private ghost!: Green; private ms = 0; private gms = 0; private f = new Finger(); private s = 0; private cover = 1; private since = 0; private told = false; private tape: number[] = []; private due = 0; private when = 0; private guide: number[] = []; private sparks: number[][] = []; private ring = 0; private flag = 0; private spin = 0; private dots = new Map<string, number[]>(); private box: Box | null = null; private made = ''; private zoom = { k: 1, x: 30, y: 42 }; private sent = 0;
  constructor(p: Play) { super(p); const s = p.course.at(p.list, p.cfg.holes); this.ms = p.now() - p.start; this.open(Math.min(s.hole, p.cfg.holes - 1), s.n); const m = p.mark; if (m && m[0] === s.hole && s.n) this.green.place(m[1] / 10, m[2] / 10); if (p.done) this.phase = 'rest'; else if (!this.again) p.hud(this.title()); }
  private get again() { return !!this.reel; }
  private title() { return { now: s2(this.hole), args: { n: this.i + 1 }, idle: true, hole: this.i, n: this.n }; }
  /** Starts a hole. */
  private open(i: number, n: number) { this.i = i; this.n = n; this.set(this.p.course.HOLES[this.p.seed.h[i]]); }
  private set(h: Hole) { this.hole = h; this.green = new Green(h, () => this.ms); this.ghost = new Green(h, () => this.gms); this.green.place(h.tee[0], h.tee[1]); this.aim = null; this.since = 0; this.told = false; this.sparks = []; this.flag = 0; this.made = ''; this.phase = 'ready'; }
  get busy() { return this.phase === 'roll'; }
  size(w: number, h: number, room: Box) { super.size(w, h, room); this.made = ''; }

  // --- the finger: pull back, anywhere, and let go ---
  down(x: number, y: number, t: number) { if (this.p.locked || this.p.done || this.phase !== 'ready' || this.reel) return; this.f.down(x, y, t); this.aim = null; this.say(); }
  move(x: number, y: number, t: number) {
    if (!this.f.on) return; this.f.move(x, y, t); const { dx, dy } = this.f, far = Math.hypot(dx, dy); if (far < 14) { this.aim = null; return; } const long = Math.min(170, Math.min(this.room.w, this.room.h) * .42), g = this.green, c = this.cam; this.fit();
    // What's straight back on the screen isn't quite that on the green, which is seen at an angle.
    c.see(g.x, 0, 84 - g.y); const px = c.px, py = c.py; c.see(g.x + 1, 0, 84 - g.y); const ax = c.px - px, ay = c.py - py; c.see(g.x, 0, 83 - g.y); const bx = c.px - px, by = c.py - py, det = ax * by - ay * bx, u = (dx * by - dy * bx) / det, v = (ax * dy - ay * dx) / det; const was = this.aim; this.aim = { a: Math.atan2(-v, -u), p: Math.min(1, (far - 14) / long) }; if (!was || was.p < 1 && this.aim.p === 1) this.p.feel(was ? 'tick' : 'pick'); this.look();
  }
  up(_t: number) { if (!this.f.on) return; this.f.up(); const a = this.aim; this.aim = null; if (!a || this.p.locked || this.p.done || this.phase !== 'ready' || this.green.state !== 'still') return; this.putt(a.a, a.p); }
  cancel() { this.f.up(); this.aim = null; }
  private speed(p: number) { return 5 + p * (FULL - 5); }
  /** Where it would go: the very same ball on the very same green, a moment ahead. Up to the first wall, or past it with easier aim. */
  private look() {
    const { a, p } = this.aim!, g = this.ghost, v = this.speed(p), l = this.guide, far = this.p.easy ? 20 + p * 95 : 9 + p * 34; l.length = 0; this.gms = this.ms; g.place(this.green.x, this.green.y); g.heard.length = 0; g.putt(Math.cos(a) * v, Math.sin(a) * v); let next = 2.4;
    for (let i = 0; i < 480 && g.far < far && (g.state === 'roll' || g.state === 'pipe' && this.p.easy); i++) { this.gms += 1000 / 120; g.step(1 / 120); if (!this.p.easy && g.heard.some(h => h.k === 'wall' || h.k === 'post' || h.k === 'gate')) break; if (g.far >= next && g.state === 'roll') { l.push(g.x, g.y); next += 2.1; } }
  }
  /** One stroke: which way, and how hard from 0 to 1. */
  putt(a: number, p: number) { const v = this.speed(p), g = this.green; this.n++; this.when = Math.round(this.ms); this.tape = [Math.round(g.x * 100), Math.round(g.y * 100)]; this.due = 0; g.heard.length = 0; g.putt(Math.cos(a) * v, Math.sin(a) * v); this.phase = 'roll'; this.s = 0; this.p.feel('putt'); this.p.hud({ now: 'now.roll', idle: true, args: undefined, hole: this.i, n: this.n }); }
  /** The name of the hole gives way to what to do. */
  private say() { if (!this.told) { this.told = true; this.p.hud({ now: this.n ? 'now.more' : 'now.play', idle: false, args: undefined, hole: this.i, n: this.n }); } }

  // --- a putt as numbers ---
  private path(): Path { const t = this.tape, v = [t[0], t[1]]; for (let i = 2; i < t.length; i++) v.push(t[i] - t[i - 2]); return { dt: EVERY, p: { b: { f: 0, n: 2, v }, what: { f: 0, v: [this.p.seed.h[this.i], this.when, 0] } } }; }
  watch(path: Path) { super.watch(path); const w = this.reel!.at('what', 0)!; this.set(this.p.course.HOLES[w[0]] ?? this.hole); this.when = w[1]; this.phase = 'roll'; this.s = -.7; this.cover = 1; const b = this.reel!.at('b', 0)!; this.green.place(b[0] / 100, b[1] / 100); this.zoom = { k: 1.3, x: b[0] / 100, y: b[1] / 100 }; }

  step(dt: number) {
    const p = this.p, g = this.green; this.cover = Math.max(0, this.cover - dt * 2.4); this.ring = Math.max(0, this.ring - dt); this.since += dt; for (const s of this.sparks) { s[0] += s[3] * dt; s[1] += s[4] * dt; s[2] += s[5] * dt; s[5] -= 46 * dt; s[6] -= dt; } if (this.sparks.length && this.sparks[0][6] < 0) this.sparks = [];
    if (this.reel) { this.replay(dt); return; }
    // What moves by itself follows the room's clock, and catches up gently.
    const now = p.now() - p.start; this.ms += dt * 1000; const off = now - this.ms; this.ms += Math.abs(off) > 400 ? off : off * Math.min(1, dt * 3);
    if (this.phase === 'ready' && !this.told && this.since > 1.9) this.say(); this.others(dt);
    const was = [g.x, g.y]; if (this.phase === 'ready' || this.phase === 'roll') g.step(dt); this.spin += Math.hypot(g.x - was[0], g.y - was[1]); this.flag = ease(this.flag, Math.hypot(g.x - this.hole.cup[0], g.y - this.hole.cup[1]) < 14 || this.phase === 'in' ? 1 : 0, dt, 7);
    if (this.phase === 'ready') { if (g.state === 'wet' || g.state === 'in') g.again(); g.heard.length = 0; if (this.aim && this.hole.gate) { this.sent += dt; if (this.sent > .1) { this.sent = 0; this.look(); } } if (p.locked) { this.f.up(); this.aim = null; } return; }
    this.s += dt;
    if (this.phase === 'roll') {
      for (const k of g.heard) this.hear(k.k, k.v); g.heard.length = 0; this.due += dt * 1000; if (this.due >= EVERY) { this.due -= EVERY; this.tape.push(Math.round(g.x * 100), Math.round(g.y * 100)); } this.sent += dt; if (this.sent > .5) { this.sent = 0; if (g.state === 'roll') this.where(g.x, g.y, this.n); }
      if (g.state === 'in') this.over(1); else if (g.state === 'wet') this.over(2); else if (g.state === 'still') this.over(0);
    } else if (this.phase === 'wet') { if (this.s > .9) { g.again(); this.phase = 'ready'; this.since = 9; this.told = true; p.hud({ now: 'now.back', idle: false, args: undefined, hole: this.i, n: this.n }); } }
    else if (this.phase === 'in' || this.phase === 'most') { const long = this.phase === 'in' ? 1.5 : 1.3; if (!p.done) this.cover = ramp(this.s, long - .35, long); if (this.s > long) { if (p.done) this.phase = 'rest'; else { const s = p.course.at(p.list, p.cfg.holes); this.open(s.hole, s.n); this.cover = 1; p.hud(this.title()); p.feel('deal'); } } }
  }
  private hear(k: string, v: number) { const p = this.p; if (k === 'wall' || k === 'gate') { if (v > .08) p.feel(v > .35 ? 'hit' : 'tick'); } else if (k === 'post') p.feel('bounce'); else if (k === 'pipe') p.feel('whoosh'); else if (k === 'wet') p.feel('splash'); else if (k === 'rim') p.feel('tick'); }
  private where(x: number, y: number, n: number) { this.p.at([this.i, Math.round(x * 10), Math.round(y * 10), n]); }
  private over(v: number) {
    const p = this.p, g = this.green, i = this.i, ace = v === 1 && this.n === 1, n = v === 2 ? this.n + 1 : this.n, done = v === 1 || n >= p.course.MOST, far = Math.max(1, Math.round(g.far)); this.tape.push(Math.round(g.x * 100), Math.round(g.y * 100)); this.n = Math.min(n, p.course.MOST); this.s = 0; this.ring = .9;
    if (v === 2) { const b = g.from; p.keep([i, Math.round(b[0] * 10), Math.round(b[1] * 10)]); } else p.keep(done ? undefined : [i, Math.round(g.x * 10), Math.round(g.y * 10)]);
    if (done) p.at([i + 1, 0, 0, 0]); else if (v === 2) this.where(g.from[0], g.from[1], this.n); else this.where(g.x, g.y, this.n);
    if (v === 1) { this.phase = 'in'; p.feel('cup'); if (ace || this.n < this.hole.par) p.feel('good'); this.party(ace ? 34 : this.n <= this.hole.par ? 14 : 0); } else if (done) { this.phase = 'most'; p.feel('bad'); } else if (v === 2) this.phase = 'wet'; else { this.phase = 'ready'; this.since = 9; this.told = false; }
    const par = this.n - this.hole.par; p.hud({ now: v === 1 ? ace ? 'now.ace' : par < 0 ? 'now.under' : par ? 'now.in' : 'now.par' : done ? 'now.most' : v === 2 ? 'now.wet' : 'now.more', args: { n: this.n }, idle: v > 0 || done, hole: i, n: this.n }); if (!v && !done) this.told = true;
    p.shot(v, v === 1 ? this.path() : undefined, v === 1 ? (ace ? 10000 : 0) + far : 0);
  }
  private party(n: number) { const r = chance(Math.round(this.ms)), [x, y] = this.hole.cup; this.sparks = Array.from({ length: this.p.calm ? Math.min(6, n) : n }, () => { const a = r() * 6.283, v = 4 + r() * 11; return [x, y, 1, Math.cos(a) * v, Math.sin(a) * v, 16 + r() * 14, 1.1, Math.floor(r() * 3)]; }); }
  /** The others on this hole: where they last said they were, and gliding there. */
  private others(dt: number) { for (const o of this.p.others) { const d = this.dots.get(o.id), on = o.at[0] === this.i && (o.at[1] || o.at[2]); if (!on) { if (d) { d[2] -= dt * 2; if (d[2] <= 0) this.dots.delete(o.id); } continue; } const x = o.at[1] / 10, y = o.at[2] / 10; if (!d) this.dots.set(o.id, [x, y, 0]); else { d[0] = ease(d[0], x, dt, 4); d[1] = ease(d[1], y, dt, 4); d[2] = Math.min(1, d[2] + dt * 2); } } }
  private replay(dt: number) {
    const r = this.reel!, fast = Math.max(1, r.ms / 4300), g = this.green; this.s += dt; const ms = Math.max(0, this.s * 1000 * fast), b = r.at('b', ms)!, x = b[0] / 100, y = b[1] / 100; this.spin += Math.hypot(x - g.x, y - g.y); g.x = x; g.y = y; this.ms = this.when + ms; g.step(0); const end = ms >= r.ms; if (end && this.phase === 'roll') { this.phase = 'in'; this.ring = .9; this.party(30); this.s = r.ms / 1000 / fast; this.sent = this.s; } this.flag = ease(this.flag, Math.hypot(x - this.hole.cup[0], y - this.hole.cup[1]) < 14 ? 1 : 0, dt, 7);
    const z = this.zoom; z.k = ease(z.k, end ? 1.7 : 1.35, dt, 2); z.x = ease(z.x, end ? this.hole.cup[0] : x, dt, 4); z.y = ease(z.y, end ? this.hole.cup[1] : y, dt, 4);
  }

  // --- the picture ---
  /** Puts the camera where the whole hole is in the free part of the screen. */
  private fit() {
    const r = this.room, key = this.hole.id + r.x + ',' + r.y + ',' + r.w + ',' + r.h; if (key === this.made) return; this.made = key; const c = this.cam; c.x = 30; c.tilt = TILT; c.y = AWAY * FLAT; c.z = 42 - AWAY * UP; c.f = 1000; c.cx = c.cy = 0; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of grow(this.hole.edge, WIDE + .6)) for (const h of [0, HIGH]) { c.see(x, h, 84 - y); x0 = Math.min(x0, c.px); x1 = Math.max(x1, c.px); y0 = Math.min(y0, c.py); y1 = Math.max(y1, c.py); } const s = Math.min(r.w * .96 / (x1 - x0), r.h * .98 / (y1 - y0), 2.6); c.f = 1000 * s; c.cx = r.x + r.w / 2 - s * (x0 + x1) / 2; c.cy = r.y + r.h / 2 - s * (y0 + y1) / 2;
  }
  private at(x: number, y: number, h = 0) { this.cam.see(x, h, 84 - y); return this.cam; }
  private shape(p: number[][], h = 0) { const o: number[] = []; for (const [x, y] of p) { this.cam.see(x, h, 84 - y); o.push(this.cam.px, this.cam.py); } return o; }
  draw(pen: Pen) {
    this.fit(); const { w, h, p } = this, l = LOOK[p.dark ? 'dark' : 'light'], z = this.zoom, k = this.reel ? z.k : 1, r = this.room; pen.rect(0, 0, w, h, l[this.hole.world as 'sea'][0]); let tx = 0, ty = 0; if (k !== 1) { const c = this.at(z.x, z.y); tx = r.x + r.w / 2 - c.px * k; ty = r.y + r.h * .5 - c.py * k; } const come = this.reel || p.calm ? 0 : 1 - ramp(this.since, 0, .7);
    const all = () => { pen.still(['golf', this.hole.id, w, h, r.y, r.h, p.dark, p.look.table, p.look.wood].join(), () => this.place(pen, l)); this.alive(pen, l); }; if (k !== 1) pen.put(tx, ty, k, k, 0, all); else if (come) { const s = 1 + come * .06; pen.put(w / 2 * (1 - s), (r.y + r.h / 2) * (1 - s), s, s, 0, all); } else all();
    pen.fade(0, 0, w, r.y + 16, [p.look.bg, p.look.bg + 'D0', p.look.bg + '00'], { at: [0, .6, 1] }); const lo = h - r.y - r.h + 16; pen.fade(0, h - lo, w, lo, [p.look.bg + '00', p.look.bg + (p.dark ? 'D0' : 'A0')]); if (this.cover > 0) pen.rect(0, 0, w, h, p.look.bg, this.cover);
  }
  /** Everything that stands still: recorded once for each hole. */
  private place(pen: Pen, l: L) {
    const { w, h, p } = this, H = this.hole, dark = p.dark, wood = p.look.wood, deep = p.look.deep, felt = blend(p.look.table, l.grass, .88), edge = cw(H.edge), rnd = chance(H.id.length * 977 + H.tee[0]), mid = this.at(30, 42), k = mid.k, mx = mid.px, my = mid.py; this.ground(pen, l, rnd);
    // the ground it stands on
    const foot = grow(edge, WIDE + 1.6), sea = H.world === 'sea'; pen.put(.9 * k, 1.3 * k, 1, 1, 0, () => pen.poly(this.shape(grow(edge, WIDE + 1.9)), l.shade, dark ? .5 : .2)); if (sea) { const deck = grow(edge, WIDE + 4); pen.poly(this.shape(deck, -3), l.plank[2]); const d = this.shape(deck); pen.poly(d, l.plank[0]); pen.inside(d, () => { for (let y = -8; y < 96; y += 3.4) { const a = this.shape([[-10, y], [70, y], [70, y + 3.1], [-10, y + 3.1]]); pen.poly(a, l.plank[1], .35 + (Math.abs(Math.round(y * 7)) % 5) * .12); } }); } else pen.poly(this.shape(foot), l.kerb);
    const out = grow(edge, WIDE), n = edge.length; for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n]; if (a[0] - b[0] > .05) pen.poly([...this.shape([a, b]), ...this.shape([b, a], HIGH)], blend(deep, l.shade, .15 + .3 * Math.abs(b[1] - a[1]) / Math.hypot(a[0] - b[0], a[1] - b[1]))); }
    // the green
    const g = this.shape(edge); pen.polyFade(g, [blend(felt, l.shine, dark ? .08 : .14), felt, blend(felt, l.shade, dark ? .3 : .12)], { at: [0, .5, 1] });
    pen.inside(g, () => {
      for (let y = -6; y < 90; y += 12) pen.poly(this.shape([[-9, y], [70, y], [70, y + 6], [-9, y + 6]]), l.shine, dark ? .028 : .07);
      for (const q of H.hill ?? []) { const s = this.shape(q.at), [px, py] = q.push, side = Math.abs(px) > Math.abs(py), up = (side ? px : py) > 0, cs = [l.shine + (dark ? '30' : '58'), l.shine + '00', l.shade + (dark ? '70' : '38')]; pen.polyFade(s, up ? cs : [...cs].reverse(), { side }); pen.trail(s, Math.max(.8, .12 * k), l.shine, dark ? .14 : .4, true); }
      for (const [x, y, rx, ry] of H.sand ?? []) { const c = this.at(x, y); pen.oval(c.px, c.py, rx * c.k, ry * c.k * FLAT, l.sand[1]); pen.oval(c.px + .2 * k, c.py + .55 * k, (rx - .35) * c.k, (ry - .5) * c.k * FLAT, l.sand[0]); pen.soft(c.px - rx * .2 * k, c.py + ry * .15 * k, rx * .7 * k, ry * .5 * k, l.sand[2], .5); for (let i = 0; i < rx * 4; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * .86; pen.disc(c.px + Math.cos(a) * rx * q * k, c.py + Math.sin(a) * ry * q * k * FLAT, .13 * k, i % 2 ? l.sand[1] : l.sand[2], .7); } }
      for (const [x, y, rx, ry] of H.water ?? []) { const c = this.at(x, y); pen.oval(c.px, c.py, (rx + .5) * c.k, (ry + .5) * c.k * FLAT, l.stone[0]); pen.oval(c.px, c.py, rx * c.k, ry * c.k * FLAT, blend(l.wet[0], l.shade, .4)); } for (const [x, y, rx, ry] of H.water ?? []) { const c = this.at(x, y); pen.oval(c.px + .1 * k, c.py + .6 * k, (rx - .1) * c.k, (ry - .45) * c.k * FLAT, l.wet[0]); pen.soft(c.px - rx * .2 * k, c.py + ry * .2 * k, rx * .8 * k, ry * .6 * k, l.wet[1], .8); }
      // the walls keep some light from it
      pen.put(.75 * k, 1.1 * k, 1, 1, 0, () => pen.trail(g, 1.9 * k, l.shade, dark ? .34 : .13, true)); if (dark) { pen.soft(mx, my - 6 * k, 30 * k, 36 * k, l.glow, .2); } else pen.soft(mx - 12 * k, my - 24 * k, 34 * k, 34 * k, l.lamp, .3);
    });
    { const c = this.at(H.tee[0], H.tee[1]); pen.round(c.px - 3.4 * k, c.py - 2.2 * k, 6.8 * k, 4.4 * k, .7 * k, l.shade, .16); for (const m of [-1, 1]) pen.disc(c.px + m * 4.6 * k, c.py, .45 * k, p.look.trim); }
    // its walls: the sides we can see, and the top
    for (let i = 0; i < n; i++) { const a = edge[i], b = edge[(i + 1) % n]; if (b[0] - a[0] > .05) pen.poly([...this.shape([a, b]), ...this.shape([b, a], HIGH)], blend(blend(wood, deep, .55), l.shade, dark ? .3 : .05)); } const top = this.shape(grow(edge, WIDE / 2), HIGH); pen.trail(top, WIDE * k, blend(wood, l.shade, dark ? .12 : 0), 1, true); pen.trail(this.shape(grow(edge, WIDE * .5), HIGH + .1), WIDE * .36 * k, blend(wood, l.shine, .16), 1, true); pen.trail(this.shape(grow(edge, .12), HIGH), Math.max(.8, .2 * k), p.look.trim, .9, true);
    for (const q of H.walls ?? []) this.block(pen, cw(q), l, wood, deep, k); for (const [x, y, r] of H.posts ?? []) { const a = this.at(x, y), ax = a.px, ay = a.py, r1 = r * a.k; pen.soft(ax + .8 * k, ay + .9 * k, r1 * 1.5, r1 * 1.3, l.shade, .5); pen.oval(ax, ay, r1, r1 * FLAT, blend(deep, l.shade, .3)); const b = this.at(x, y, HIGH * 1.1); pen.rect(ax - r1, b.py, r1 * 2, ay - b.py, blend(deep, l.shade, .1)); pen.oval(b.px, b.py, r1, r1 * FLAT, p.look.trim); pen.oval(b.px, b.py, r1 * .78, r1 * .78 * FLAT, l.flag); pen.oval(b.px - r1 * .2, b.py - r1 * .2, r1 * .34, r1 * .22, l.shine, .35); }
    if (H.pipe) { const { in: a, out: b } = H.pipe; for (let i = 2; i < 9; i++) { const t = i / 10, c = this.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); pen.disc(c.px, c.py, .32 * k, p.look.trim, .5); } for (const [q, out] of [[a, 0], [b, 1]] as const) { const c = this.at(q[0], q[1]); pen.oval(c.px, c.py + .2 * k, 3.1 * k, 3.1 * k * FLAT, l.shade, .4); pen.oval(c.px, c.py, 2.9 * k, 2.9 * k * FLAT, p.look.trim); pen.oval(c.px, c.py, 2.3 * k, 2.3 * k * FLAT, blend(p.look.trim, l.shade, .55)); pen.oval(c.px, c.py + .25 * k, 2 * k, 1.9 * k * FLAT, l.cup); if (out) { const t = H.pipe.turn * Math.PI / 180, e = (d: number, s: number) => [b[0] + Math.cos(t) * d - Math.sin(t) * s, b[1] + Math.sin(t) * d + Math.cos(t) * s]; for (const d of [4.2, 5.8]) pen.trail(this.shape([e(d, -1.1), e(d + 1, 0), e(d, 1.1)]), .4 * k, p.look.trim, .8); } } }
    { const [x, y] = H.cup, c = this.at(x, y); pen.oval(c.px, c.py, (CUP + .35) * k, (CUP + .35) * k * FLAT, p.look.trim); pen.oval(c.px, c.py, CUP * k, CUP * k * FLAT, l.cup); pen.oval(c.px, c.py + .45 * k, CUP * .8 * k, CUP * .55 * k, l.stone[2], .5); }
    if (H.gate) { const q = H.gate, [a, b] = q.gap; pen.trail(this.shape(q.up ? [[q.x, a], [q.x, b]] : [[a, q.y], [b, q.y]]), .7 * k, l.shade, .35); }
    for (const [name, x, y, s] of [...H.things].sort((a, b) => a[2] - b[2])) { const c = this.at(x, y); pen.put(c.px, c.py, c.k * s, c.k * s, 0, () => this.thing(pen, l, name)); }
    if (dark) { pen.fade(0, 0, w * .22, h, [l.edge + 'B0', l.edge + '00'], { side: true }); pen.fade(w * .78, 0, w * .22, h, [l.edge + '00', l.edge + 'B0'], { side: true }); }
  }
  private block(pen: Pen, q: number[][], l: L, wood: string, deep: string, k: number) { pen.put(.8 * k, 1.2 * k, 1, 1, 0, () => pen.poly(this.shape(q), l.shade, this.p.dark ? .4 : .18)); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[0] - b[0] > .05) pen.poly([...this.shape([a, b]), ...this.shape([b, a], HIGH)], blend(blend(wood, deep, .6), l.shade, .1)); } const t = this.shape(q, HIGH); pen.poly(t, wood); pen.trail(t, .5 * k, blend(wood, l.shine, .18), 1, true); pen.trail(t, Math.max(.8, .16 * k), this.p.look.trim, .8, true); }

  private ground(pen: Pen, l: L, rnd: () => number) {
    const { w, h } = this, H = this.hole, c = l[H.world as 'sea'], k = this.at(30, 42).k, dark = this.p.dark; pen.fade(0, 0, w, h, [c[0], c[1], c[0]]);
    if (H.world === 'hills') { for (let i = 0; i < 9; i++) { const x = rnd() * w, y = rnd() * h, r = (14 + rnd() * 22) * k; pen.soft(x, y, r, r * .5, i % 2 ? c[2] : c[1], .9); pen.arc(x, y + r * .2, r * .9, r * .42, 200, 140, Math.max(1, .3 * k), c[3], .25); } for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, s = (.7 + rnd() * .8) * k; pen.bend(x, y, x + s * .1, y - s * .8, x + (rnd() - .5) * s, y - s, Math.max(.8, .18 * k), c[3], .55); if (i % 6 === 0) pen.disc(x + s, y, .32 * k, i % 12 ? l.flower : l.lamp, dark ? .4 : .9); } }
    if (H.world === 'garden') { for (let i = -9; i < 16; i++) for (let j = -9; j < 20; j++) { if ((i + j) % 2) continue; const x = i * 6, y = j * 6, s = 5.7; pen.poly(this.shape([[x, y - s], [x + s, y], [x, y + s], [x - s, y]]), (i * 3 + j * 5) % 4 ? c[2] : c[1], .9); } for (let i = -3; i < 6; i++) for (let j = -3; j < 8; j++) { const a = this.at(i * 12 + 6, j * 12 + 6); for (const r of [0, 45]) pen.put(a.px, a.py, k, k * FLAT, r, () => pen.rect(-.75, -.75, 1.5, 1.5, c[3], .8)); } }
    if (H.world === 'desert') for (let i = 0; i < 8; i++) { const y = h * (i / 7 - .04), a = (5 + rnd() * 6) * k, q = rnd() * 6, top: number[] = []; for (let x = -10; x <= w + 20; x += 16) top.push(x, y + Math.sin(x / w * 4.2 + q) * a); pen.polyFade([...top, w + 20, y + 22 * k, -10, y + 22 * k], [c[2], c[1] + '90', c[0] + '00'], { at: [0, .35, 1] }); pen.trail(top, Math.max(1, .3 * k), c[3], .55); }
    if (H.world === 'sea') { for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h, s = (1.5 + rnd() * 3) * k; pen.bend(x - s, y, x, y - .7 * k, x + s, y, Math.max(.8, .22 * k), i % 3 ? c[2] : c[3], .3 + rnd() * .4); } pen.soft(w * .78, h * .25, w * .3, h * .5, l.glow, dark ? .16 : .35); }
  }
  /** What stands around a hole. One unit is a tenth of a metre on the ground; what's high is drawn upwards. */
  private thing(pen: Pen, l: L, name: string) {
    const T = l.tree, S = l.stone, dark = this.p.dark, sh = (rx: number, ry: number, a = .5) => pen.soft(rx * .35, ry * .35, rx, ry, l.shade, dark ? a : a * .7);
    if (name === 'cedar') { sh(10, 5.5, .8); pen.poly([-.8, .3, .8, .3, .45, -7, -.45, -7], l.bark); [[7.4, 3], [6.3, 5.6], [5, 8], [3.5, 10.2], [1.9, 12.2]].forEach(([r, y], i) => { const o = i % 2 ? .6 : -.6; pen.oval(o, -y + .7, r, r * .4, T[2]); for (const [dx, q] of [[-.55, .55], [.55, .5], [0, .72]]) { pen.oval(o + dx * r, -y, r * q, r * q * .46, T[1]); pen.oval(o + dx * r - r * .08, -y - r * .07, r * q * .76, r * q * .28, T[0], .8); } }); }
    if (name === 'bush') { sh(4.5, 2.6, .7); for (const [x, y, r] of [[-2, -.8, 2.2], [1.9, -.7, 2], [0, -1.9, 2.6]]) { pen.disc(x, y, r, T[1]); pen.disc(x - r * .2, y - r * .28, r * .66, T[0], .8); } for (const [x, y] of [[-1.8, -2], [.6, -3], [2.2, -1.6]]) pen.disc(x, y, .38, l.flower); }
    if (name === 'rock') { sh(5, 2.6, .8); pen.poly([-3.8, .8, -3.2, -1.9, -.8, -3.3, 2.4, -2.4, 3.8, .6, 1, 1.5], S[1]); pen.poly([-3.2, -1.9, -.8, -3.3, 2.4, -2.4, .4, -1.1], S[0]); pen.poly([.4, -1.1, 2.4, -2.4, 3.8, .6, 1, 1.5], S[2]); }
    if (name === 'hedge') { sh(8, 4.5, .7); pen.round(-5.5, -3, 11, 6.2, 1, T[2]); pen.round(-5.5, -5.2, 11, 6, 1.1, T[1]); pen.round(-5, -4.8, 10, 4.8, 1, T[0], .55); for (let i = 0; i < 9; i++) pen.disc(-4.4 + i * 1.1, -4 + i % 3 * 1.5, .34, i % 2 ? T[1] : l.flower, .9); }
    if (name === 'lamp') { if (dark) pen.soft(0, 0, 13, 9, l.glow, .5); sh(2, 1.2); pen.rect(-.3, -9, .6, 9, l.iron); pen.round(-1, -.6, 2, 1, .4, l.iron); pen.poly([-1.5, -9, 1.5, -9, 1.1, -12, -1.1, -12], l.iron); pen.poly([-1.1, -9.3, 1.1, -9.3, .8, -11.7, -.8, -11.7], l.lamp); pen.poly([-1.4, -12, 1.4, -12, 0, -13.6], this.p.look.trim); pen.soft(0, -10.5, 5.5, 5.5, l.glow, dark ? .9 : .35); }
    if (name === 'fountain') { sh(13, 8, .8); pen.oval(0, .9, 11, 7.6, S[2]); pen.oval(0, 0, 11, 7.6, S[0]); pen.oval(0, .2, 9.4, 6.3, l.wet[0]); pen.soft(-2, .8, 7, 4.5, l.wet[1], .9); pen.hoop(0, .6, 5.6, 3.5, .25, l.wet[2], .5); pen.hoop(0, .6, 3.4, 2.1, .25, l.wet[2], .7); pen.rect(-1, -4, 2, 4.6, S[1]); pen.oval(0, -3.4, 4, 2.2, S[2]); pen.oval(0, -4, 4, 2.2, S[0]); pen.oval(0, -3.9, 3.2, 1.6, l.wet[1]); for (const m of [-1, 1]) { pen.bend(0, -9, m * 2.6, -9.6, m * 3.2, -3.8, .32, l.wet[2], .85); pen.bend(0, -9, m * 1.2, -9.4, m * 1.6, -4.2, .3, l.wet[2], .7); } pen.disc(0, -8.9, .5, l.wet[2]); if (dark) pen.soft(0, -4, 9, 7, l.glow, .25); }
    if (name === 'tent') { sh(12, 5.5, .9); const t = l.tent; pen.poly([-10, 1.4, -6.6, -5.6, -2.4, -4.9, 0, -7.6, 3, -4.9, 7, -5.4, 10, 1.4], t[0]); pen.poly([0, -7.6, 3, -4.9, 7, -5.4, 10, 1.4, 3.4, 1.4], t[1]); pen.poly([-3, 1.4, -.2, -4.6, 2.6, 1.4], t[2]); pen.soft(-.2, 0, 7, 4.5, l.glow, dark ? .9 : .4); for (const [a, b] of [[-8.9, -1], [-5.2, -3.6]]) pen.line(a, b, a + 3.4, b + .5, .36, this.p.look.trim, .8); pen.line(-6.6, -5.6, -12, 2.2, .14, S[0], .7); pen.line(7, -5.4, 12, 2.2, .14, S[0], .7); }
    if (name === 'palm') { sh(7, 4, .7); pen.bend(0, .4, 1.4, -5, .3, -10, 1.1, l.bark); for (const [x, y, a] of [[-6, -8.4, 0], [-4.6, -12.8, 0], [0, -14.2, 1], [5, -12.6, 1], [6.4, -8, 0], [-3.2, -5.9, 1], [3.9, -5.6, 1]]) { pen.bend(.3, -10, x * .5, y - 1.4, x, y, 1.15, a ? T[1] : T[2]); pen.bend(.3, -10.2, x * .5, y - 1.7, x * .94, y - .2, .45, T[0], .9); } pen.disc(.3, -9.9, .8, l.bark); }
    if (name === 'boat') { pen.soft(.8, 1.6, 8.5, 3.6, l.shade, .6); const b = l.hull; pen.poly([-7, -.6, -4.6, 2.2, 3.6, 2.4, 7.6, -1.2, 5, -1.4, -5, -1.4], b[1]); pen.poly([-7, -1, -4, -2.6, 4, -2.7, 7.6, -1.5, 4, .7, -4.4, .6], b[0]); pen.poly([-5.8, -1, -3.6, -2.1, 3.7, -2.2, 6.2, -1.4, 3.6, .1, -4, .1], b[2]); for (const x of [-2, 1.6]) pen.line(x, -2, x + .3, 0, .6, b[1]); pen.line(.2, -1, .2, -13, .36, l.bark); pen.poly([.6, -12.6, .6, -2.6, 6.6, -3.2], l.sail[0]); pen.poly([-.2, -11.4, -.2, -3, -4.2, -3.2], l.sail[1]); for (const x of [-7.5, 7]) pen.bend(x - 1.5, 2.6, x, 1.9, x + 1.5, 2.6, .25, l.wet[2], .6); }
    if (name === 'bollard') { sh(2.6, 1.6, .8); pen.rect(-1.1, -2.6, 2.2, 2.8, l.iron); pen.oval(0, .2, 1.1, .8, l.iron); pen.oval(0, -2.7, 1.6, 1.1, blend(l.iron, l.shine, .2)); pen.hoop(0, -1, 1.4, .8, .5, l.sand[0]); }
  }
  /** What moves. */
  private alive(pen: Pen, l: L) {
    const { p, green: g, t } = this, H = this.hole, k = this.at(30, 42).k, trim = p.look.trim, easy = p.calm ? 0 : t;
    for (const q of H.hill ?? []) { const a = Math.atan2(q.push[1], q.push[0]), c = Math.cos(a), s = Math.sin(a), xs = q.at.map(v => v[0]), ys = q.at.map(v => v[1]); for (let x = Math.min(...xs) + 4; x < Math.max(...xs); x += 8) for (let y = Math.min(...ys) + 4; y < Math.max(...ys); y += 7) { if (!inside(q.at, x + 2, y + 1.5) || !inside(q.at, x - 2, y - 1.5)) continue; const w = .5 + .5 * Math.sin((x * c + y * s) * .35 - easy * 3); pen.trail(this.shape([[x - c * .8 + s * 1.2, y - s * .8 - c * 1.2], [x + c * .8, y + s * .8], [x - c * .8 - s * 1.2, y - s * .8 + c * 1.2]]), .42 * k, l.shine, .16 + w * .3); } }
    for (const [x, y, rx, ry] of H.water ?? []) for (let i = 0; i < 5; i++) { const q = (i * .37 + .13) % 1, yy = y + (q - .5) * ry * 1.5, wide = Math.sqrt(Math.max(0, 1 - ((yy - y) / ry) ** 2)) * rx, xx = x + Math.sin(easy * .5 + i * 2.1) * wide * .35, c = this.at(xx, yy), s = Math.min(wide * .35, 3.2) * k; pen.bend(c.px - s, c.py, c.px, c.py - .5 * k, c.px + s, c.py, .26 * k, l.wet[2], .35 + .25 * Math.sin(easy + i)); }
    const roll = this.phase === 'roll', hide = g.state === 'pipe' || this.phase === 'wet' || this.phase === 'most' && g.state !== 'still', drop = this.phase === 'in' ? ramp(this.s - (this.reel ? this.sent : 0), 0, .22) : 0;
    for (const [, d] of this.dots) { const c = this.at(d[0], d[1], BALL); pen.disc(c.px, c.py, BALL * 1.05 * c.k, l.dot, .34 * d[2]); pen.ring(c.px, c.py, BALL * 1.05 * c.k, Math.max(.8, .16 * k), l.shade, .35 * d[2]); }
    // where it will go
    if (this.aim && g.state === 'still') { const a = this.aim, hot = blend(l.weak, l.strong, a.p), q = this.guide; for (let i = 0; i < q.length; i += 2) { const c = this.at(q[i], q[i + 1], .1), u = 1 - i / (q.length + 6); pen.disc(c.px, c.py, (.28 + .36 * u) * k, l.shade, .3 * u); pen.disc(c.px, c.py, (.22 + .34 * u) * k, hot, .35 + .65 * u); } const c0 = this.at(g.x, g.y, BALL), x = c0.px, y = c0.py, back = 3 + a.p * 9, b = this.at(g.x - Math.cos(a.a) * back, g.y - Math.sin(a.a) * back, BALL); pen.line(x, y, b.px, b.py, .55 * k, l.shade, .3); pen.line(x, y, b.px, b.py, .36 * k, hot); pen.disc(b.px, b.py, .95 * k, hot); pen.ring(x, y, (BALL + .9) * k, .34 * k, hot); }
    else if (this.phase === 'ready' && !p.locked && !this.f.on && g.state === 'still' && !this.reel) { const c = this.at(g.x, g.y), q = (easy * .7) % 1; pen.hoop(c.px, c.py, (BALL + .8 + q * 1.8) * k, (BALL + .8 + q * 1.8) * k * FLAT, .3 * k, trim, 1 - q); }
    if (!hide && drop < 1) { const c = this.at(g.x, g.y); pen.soft(c.px + .45 * k, c.py + .35 * k, 1.5 * k, 1.1 * k, l.shade, .6 * (1 - drop)); const b = this.at(g.x + (H.cup[0] - g.x) * drop, g.y + (H.cup[1] - g.y) * drop, BALL - drop * 3.4), r = BALL * 1.08 * b.k * (1 - drop * .25), x = b.px, y = b.py; pen.ball(x, y, r, l.ball); const s = Math.sin(this.spin), v = Math.hypot(g.vx, g.vy) || 1; if (roll && Math.cos(this.spin) > 0 && !this.reel) pen.disc(x + g.vx / v * s * r * .7, y + g.vy / v * s * r * .7, r * .2, trim, .8 * Math.cos(this.spin)); }
    if (H.gate) this.bar(pen, l, k);
    if (this.phase === 'wet' && this.ring > 0) { const c = this.at(g.x, g.y), q = 1 - this.ring / .9; for (const o of [0, .22, .44]) { const u = q - o; if (u > 0) pen.hoop(c.px, c.py, (1 + u * 7) * k, (1 + u * 7) * k * FLAT, .36 * k, l.wet[2], Math.max(0, .9 - u * 1.5)); } for (let i = 0; i < 7; i++) { const a = i * .9, u = q * 1.6; if (u < 1) { const d = this.at(g.x + Math.cos(a) * u * 3.4, g.y + Math.sin(a) * u * 2, Math.sin(u * 3.14) * 6); pen.disc(d.px, d.py, .34 * k, l.wet[2], 1 - u); } } }
    // the flag: out of the way when a ball comes near
    { const [x, y] = H.cup, c = this.at(x, y), up = this.flag * 5 * k, a = 1 - this.flag * .75, x0 = c.px, y0 = c.py - up, y1 = y0 - 10.5 * k, wave = Math.sin(easy * 2.2) * .5 * k; pen.line(x0 + .3 * k, c.py + .1 * k, x0 + 4 * k, c.py + 1.6 * k, .3 * k, l.shade, .3 * (1 - this.flag)); pen.line(x0, y0, x0, y1, .4 * k, l.pole, a); pen.poly([x0, y1, x0 + 2.8 * k, y1 + .5 * k + wave, x0 + 5.8 * k, y1 + 1.5 * k - wave, x0 + 2.9 * k, y1 + 2.7 * k + wave * .6, x0, y1 + 3.5 * k], l.flag, a); pen.disc(x0, y1, .42 * k, trim, a); if (this.phase === 'in' && this.ring > 0) { const q = 1 - this.ring / .9; pen.hoop(c.px, c.py, (CUP + q * 9) * k, (CUP + q * 9) * k * FLAT, .5 * k, trim, 1 - q); } }
    for (const s of this.sparks) { const c = this.at(s[0], s[1], Math.max(0, s[2])), q = Math.max(0, Math.min(1, s[6] * 1.6)); pen.put(c.px, c.py, k, k, t * 300 + s[7] * 40, () => pen.rect(-.42, -.42, .84, .84, s[7] ? s[7] > 1 ? l.flag : l.lamp : trim, q)); }
  }
  private bar(pen: Pen, l: L, k: number) {
    const q = this.hole.gate!, c = gateAt(q, this.ms), r = THICK, s = q.w / 2 - r, e = (m: number): [number, number] => q.up ? [c.x, c.y + s * m] : [c.x + s * m, c.y], line = (h: number, w: number, col: string, a = 1, dx = 0, dy = 0) => { const A = this.at(...e(-1), h), x = A.px, y = A.py, B = this.at(...e(1), h); pen.line(x + dx, y + dy, B.px + dx, B.py + dy, w * k, col, a); };
    // It slides into the walls at both ends.
    const [u, v] = q.gap, hole = q.up ? [[q.x - 6, u], [q.x + 6, u], [q.x + 6, v - 1.2], [q.x - 6, v - 1.2]] : [[u, q.y - 6], [v, q.y - 6], [v, q.y + 6], [u, q.y + 6]]; pen.inside(this.shape(hole), () => {
    line(0, r * 2, l.shade, .4, .8 * k, k); line(0, r * 2, blend(this.p.look.deep, l.shade, .3)); line(HIGH * .5, r * 2, blend(this.p.look.deep, l.shade, .1)); line(HIGH, r * 2, l.flag); line(HIGH + .1, r * 1.1, blend(l.flag, l.shine, .2)); for (const m of [-.6, 0, .6]) { const A = this.at(q.up ? c.x : c.x + s * m, q.up ? c.y + s * m : c.y, HIGH + .1); pen.disc(A.px, A.py, .62 * k, l.ball[1]); } });
  }
}
const s2 = (h: Hole) => 'hole.' + h.id;
