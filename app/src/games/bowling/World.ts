import { ease, ramp } from '../../stage/camera';
import { Finger } from '../../stage/aim';
import { blend } from '../../stage/blend';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import { Recorder, type Path } from '../../stage/path';
import { World } from '../../stage/World';
import { LOOK } from './look';
import { B, BALL, END, GAP, HEAD, LANE, lead, NUM, Roller, SPOTS, TALL, Throw, type Pins } from './roll';

/** How far from the ball the camera stands, and how near the pins it stops. */
const BACK = 7.2, NEAR = 8.6, MOST = LANE - BALL;
/** How far to the side a ball ends for a flick that leans one to one. */ const REACH = 2.1;
/** A pin, from its foot to the top of its head: how high, and how wide there. Both in parts of its height. */
const SHAPE = [[0, .068], [.02, .075], [.15, .115], [.3, .157], [.42, .145], [.55, .098], [.67, .062], [.76, .063], [.87, .085], [.94, .07], [.985, .035], [1, 0]];
const wide = (h: number) => { for (let i = 1; i < SHAPE.length; i++) if (h <= SHAPE[i][0]) { const [a, x] = SHAPE[i - 1], [b, y] = SHAPE[i], t = (h - a) / (b - a), s = t * t * (3 - 2 * t); return x + (y - x) * s; } return 0; };
const EDGE = Array.from({ length: 31 }, (_, i) => i < 24 ? i / 24 * .9 : .9 + (i - 23) / 7 * .1);
/** The swirl on the ball: three bent lines on its skin. */
const SWIRL = [0, 2.1, 4.2].map(q => Array.from({ length: 15 }, (_, i) => { const u = i / 14 * 2.5 - 1.25, a = q + Math.sin(u * 1.9) * .75; return [Math.cos(u) * Math.cos(a), Math.sin(u), Math.cos(u) * Math.sin(a)]; }));
const HOLES = [[.16, .9, -.3], [-.16, .9, -.3], [0, .97, .08]].map(v => { const n = Math.hypot(...v); return v.map(x => x / n); });

export class Alley extends World {
  phase: 'ready' | 'roll' | 'sweep' | 'rest' = 'ready'; /** Where the ball waits. */ x = 0; pins: Pins = SPOTS;
  private f = new Finger(); private flick = new Finger(); private flicked = false; private shot: Throw | null = null; /** How far into the throw we are, seconds. */ private st = 0; private speed = 1; private told = 0; private stop: (() => void) | null = null; private s = 0; private next: Pins = SPOTS; private full = true; private again: { met: number; fell: number } | null = null; private made: Path | null = null;
  private now = new Float32Array(NUM); private view = { z: -BACK, y: 1, my: 0 }; private lit = 0; private back = 0; private low = 0; private row = 0;

  get busy() { return this.phase === 'roll'; } get turn() { return this.p.course.turn(this.p.list, this.p.cfg?.frames); } get bumpers() { return !!this.p.cfg?.bumpers || this.p.easy; }

  // --- the finger: slide to move the ball, flick to send it ---
  down(x: number, y: number, t: number) { if (this.p.locked || this.p.done || this.phase !== 'ready' || this.reel) return; this.f.down(x, y, t); this.flick.down(x, y, t); this.flicked = false; this.low = y; this.p.feel('pick'); }
  move(x: number, y: number, t: number) {
    if (!this.f.on) return; const was = this.f.x; this.f.move(x, y, t); this.low = Math.max(this.low, y);
    // Until the finger sets off up the lane, it moves the ball. From then on it's a flick, and the ball stays where it is.
    if (this.low - y > 22) { if (!this.flicked) { this.flicked = true; } } else if (this.flicked && this.low - y < 8) { this.flicked = false; this.flick.down(x, y, t); }
    if (!this.flicked) { this.x = Math.max(-MOST, Math.min(MOST, this.x + (x - was) / (.82 * this.room.w / 1.05))); if (Math.abs(x - this.flick.x0) > 3 && this.low - y < 8) this.flick.down(x, y, t); } this.flick.move(x, y, t);
  }
  up(t: number) {
    if (!this.f.on) return; this.f.up(); if (this.p.locked || this.phase !== 'ready') return; const v = this.flick.speed(t), up = -v.y; if (!this.flicked || up < 260 || this.flick.dy > -24) { if (this.flicked) this.p.hud({ now: 'now.harder' }); return; }
    const lean = this.flick.dx / -this.flick.dy, curl = this.flick.curl(), side = Math.abs(curl) < .1 ? 0 : -Math.sign(curl) * (Math.min(1, Math.abs(curl)) - .1) * 3; this.send(this.x, this.x + Math.max(-1, Math.min(1, lean)) * REACH * (this.p.easy ? .6 : 1), 5.4 + Math.min(1, (up - 260) / 2200) * 4.2, this.p.easy ? side * .6 : side);
  }
  cancel() { this.f.up(); }
  /** A ball from `x`, sent at a place among the pins. */
  send(x: number, to: number, speed: number, side: number) {
    const r = chance(this.p.seed + this.p.list.length * 7919), k = 1 + (r() - .5) * .02; to = Math.max(-1.1, Math.min(1.1, to)); speed *= k; this.x = x; this.shot = new Throw(new Roller(x, lead(x, to, speed, side), speed, side), this.pins, this.bumpers, r); this.made = null; this.go(); this.p.feel('deal'); this.p.hud({ now: 'now.roll', idle: true, args: undefined });
  }
  private go() { this.phase = 'roll'; this.st = 0; this.speed = 1; this.told = 0; this.back = 0; this.stop?.(); this.stop = this.p.rolling(); }
  private quiet() { this.stop?.(); this.stop = null; }

  // --- a throw, worked out ahead and remembered ---
  /** Everything at this moment of the throw, into `now`. */
  private at(s: number) {
    const n = this.now; if (this.reel) { const ms = s * 1000, q = this.reel.at('b', ms); if (q) { n[0] = q[0] / 1000; n[1] = q[1] / 1000; n[2] = q[2] / 1000; n[3] = q[3] / 50; n[4] = q[4] / 50; } for (let i = 0; i < 10; i++) { const v = this.reel.at('p' + i, ms), o = B + i * 5; if (!v) { n[o + 1] = -9; continue; } n[o] = v[0] / 1000; n[o + 1] = v[1] / 1000; n[o + 2] = v[2] / 1000; n[o + 3] = v[3] / 50; n[o + 4] = v[4] / 50; } return; }
    const t = this.shot!.tape, x = Math.min(t.length - 1, Math.max(0, s * 60)), i = Math.floor(x), a = t[i], b = t[Math.min(t.length - 1, i + 1)], k = x - i; for (let j = 0; j < NUM; j++) n[j] = a[j] + (b[j] - a[j]) * k; for (let j = B + 1; j < NUM; j += 5) if (b[j] < -5) n[j] = -9;
  }
  private record(t: Throw): Path {
    const r = new Recorder(), l = t.tape, ms = l.length / 60 * 1000; for (let m = 0; m <= ms + 66; m += 66) r.tick(.0661, () => { const f = l[Math.min(l.length - 1, Math.round(m / 1000 * 60))], o: Record<string, number[]> = { b: [f[0] * 1000, f[1] * 1000, f[2] * 1000, f[3] * 50, f[4] * 50] }; for (let i = 0; i < 10; i++) { const q = B + i * 5; if (f[q + 1] > -5 || l[0][q + 1] > -5) o['p' + i] = [f[q] * 1000, Math.max(-1000, f[q + 1] * 1000), f[q + 2] * 1000, f[q + 3] * 50, f[q + 4] * 50]; } return o; });
    const p = r.end(); if (p) p.p.what = { f: 0, v: [Math.round(t.met * 1000), t.fell.length, 0] }; return p as Path;
  }
  watch(path: Path) { super.watch(path); const w = this.reel!.at('what', 0)!; this.again = { met: w[0] / 1000, fell: w[1] }; this.go(); this.quiet(); this.st = Math.max(0, this.again.met - 1.5); this.at(this.st); this.view.z = Math.min(this.now[2] - BACK, HEAD - NEAR); this.view.my = .36; }
  /** Was it a strike, a spare…, and how good is that next to another? */
  private rank(n: number, was: Pins) { const l = this.p.list, up = was.filter(Boolean) as { x: number; z: number }[], all = n === up.length; if (!all) return n * 10; if (up.length === 10) { let run = 1; for (let i = l.length - 1; i >= 0 && l[i] === 10; i--) run++; return 1000 + run * 10; } const x = up.map(p => p.x).sort((a, b) => a - b), split = !was[0] && x.some((v, i) => i && v - x[i - 1] > GAP * 1.4); return (split ? 1500 : 500) + n; }

  step(dt: number) {
    const p = this.p; this.lit = Math.max(0, this.lit - dt * .6); const t = this.shot, c = this.view;
    if (this.phase === 'roll') {
      for (let i = 0; i < 8 && t && !t.done; i++) t.step(); const met = this.again?.met ?? t!.met, fell = this.again?.fell ?? (t!.done ? t!.fell.length : 0), up = this.again ? 10 : this.pins.filter(Boolean).length, all = fell === up && fell > 0, big = all && (up === 10 || this.again);
      // All of them: the world slows down for a moment as it happens.
      const slow = all && met && this.st > met && this.st < met + (big ? .34 : .2); this.speed = ease(this.speed, slow ? p.calm ? .6 : .3 : 1, dt, 14); if (t && !t.done) this.st = Math.min(this.st + dt, t.t - .02); else this.st += dt * this.speed;
      if (t && !this.reel) for (; this.told < t.hits.length && t.hits[this.told].t <= this.st; this.told++) { const h = t.hits[this.told]; if (h.k === 'pins') { if (!this.back) { this.back = 1; this.quiet(); p.feel('pins'); } } else p.feel(h.k === 'bump' ? 'cup' : 'hit'); if (h.k === 'gutter' || h.k === 'pit') this.quiet(); }
      if (all && met && this.st > met + .5 && !this.lit && this.back < 2) { this.back = 2; this.lit = 1; if (!this.reel) p.feel('good'); } this.at(this.st); const long = t ? t.t : this.reel!.ms / 1000; if ((!t || t.done) && this.st >= long + (this.reel ? 9 : .1)) { if (!this.reel) this.over(); }
    } else if (this.phase === 'sweep') { const was = this.s; this.s += dt; if (was < .62 && this.s >= .62) this.x = 0; if (this.s > 1.5) { this.pins = this.next; this.shot = null; this.phase = p.done ? 'rest' : 'ready'; this.s = 0; if (!p.done) { const q = this.turn; p.hud({ now: q?.ball && !q.fresh ? 'now.rest' : 'now.play', idle: false, args: undefined }); } } }
    if (this.phase === 'ready' && p.locked) this.f.up();
    // The camera stands behind the ball, goes with it, and waits in front of the pins.
    const q = this.now, roll = this.phase === 'roll', close = roll || this.phase === 'sweep' && this.s < .5, all = close && this.lit > 0 || roll && this.speed < .9; c.z = roll ? Math.max(c.z, ease(c.z, Math.min(q[2] - BACK * .93, HEAD - NEAR), dt, 9)) : ease(c.z, close ? HEAD - NEAR : -BACK, dt, 5); c.y = ease(c.y, all ? .5 : 1, dt, 6); c.my = ease(c.my, c.z > HEAD - NEAR - 5 ? .4 : .2, dt, 4);
  }
  private over() {
    const p = this.p, t = this.shot!, n = t.fell.length, was = this.pins, rank = this.rank(n, was), up = was.filter(Boolean).length; this.quiet(); const path = this.record(t); p.shot(n, path, rank); const q = this.turn; this.full = !q || q.fresh; this.next = this.full ? SPOTS : t.left; if (t.ball.gutter && !t.met) this.next = this.full ? SPOTS : was;
    this.phase = 'sweep'; this.s = 0; p.hud({ now: n === up ? up === 10 ? 'now.strike' : 'now.spare' : n ? 'now.fell' : t.ball.gutter ? 'now.gutter' : 'now.none', args: { n } }); if (!n) p.feel('bad');
  }

  // --- the picture ---
  draw(pen: Pen) {
    const { cam, w, h, p, room, view: v } = this, L = LOOK[p.dark ? 'dark' : 'light'], dark = p.dark, mx = room.x + room.w / 2, wood = p.look.wood, deep = p.look.deep, cloth = p.look.table, F = .82 * Math.min(room.w, 460) / 1.05 * BACK, near = F / BACK, far = F / (HEAD + BACK), high = room.h * .6 / (near - far); cam.x = 0; cam.z = v.z; cam.y = high * v.y; cam.tilt = 0; cam.f = F; cam.hold(0, 0, HEAD, mx, room.y + room.h * v.my);
    const g: number[] = [], G = (a: number[], c: string, al = 1) => pen.poly(cam.poly(a, g), c, al), fl = (x0: number, x1: number, z0: number, z1: number, c: string, al = 1, y = 0) => G([x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1], c, al), Z0 = v.z + 1;
    pen.rect(0, 0, w, h, L.room);
    // the far wall, and the dark behind the pins
    cam.see(0, 0, END + .6); const wy = cam.py, wk = cam.k; pen.rect(0, 0, w, wy, L.wall); cam.see(0, 0, HEAD); const ky = cam.py, k = cam.k;
    fl(-9, 9, Z0, END + .6, L.side); fl(-9, 9, Z0, 0, L.floor);
    const lanes = [-3.72, 3.72, -1.86, 1.86, 0];
    for (const x of lanes) { cam.see(x, 0, END + .5); pen.rect(cam.px - .8 * wk, wy - .8 * wk, 1.6 * wk, .8 * wk + 1, L.pit); if (!x || Math.abs(x) < 2) pen.fade(cam.px - .8 * wk, wy - .75 * wk, 1.6 * wk, .5 * wk, [L.glow + (dark ? '46' : '60'), L.glow + '00']); }
    for (const x of lanes) this.lane(pen, x, L, wood, deep, fl, G, Z0);
    // light on the boards: it comes from the pins, and the nearer the softer
    const lp = cam.poly([-LANE, 0, Z0, LANE, 0, Z0, LANE, 0, END, -LANE, 0, END], []); cam.see(0, 0, END); const top = cam.py; pen.polyFade(lp, [L.glow + (dark ? 'B0' : '90'), L.glow + '30', L.glow + '08', L.glow + '00'], { at: [0, .3, .65, 1], from: top, to: Math.max(top + 10, h) }); for (const [x, a] of [[-.19, .5], [.19, .5], [0, .35]]) { cam.see(x, 0, HEAD + .3); const sx = cam.px; cam.see(x, 0, v.z + BACK * .9); pen.inside(lp, () => pen.soft((sx + cam.px) / 2, (top + cam.py) / 2 - 20, 34 * (1 + k / 200), (cam.py - top) * .55, L.lamp, a * (dark ? .22 : .5))); }
    if (this.lit) for (let i = 0; i < 22; i++) { const z = i / 21 * END, on = Math.max(0, 1 - Math.abs((1 - this.lit) * 1.9 * 22 - (21 - i)) / 4); if (on) for (const m of [-1, 1]) if (cam.see(m * (LANE + .3), .05, z)) { pen.soft(cam.px, cam.py, .22 * cam.k, .14 * cam.k, L.strip, on * .9); pen.disc(cam.px, cam.py, .022 * cam.k, L.lamp, on); } }
    if (this.bumpers) for (const m of [-1, 1]) this.rail(pen, m, L);
    // what stands or moves, from the back to the front. First how it shines back from the boards.
    if (this.phase !== 'roll') this.still(); const n = this.now, bz = n[2], ball = this.phase === 'roll' ? n[1] > -.6 : this.phase === 'ready' || this.phase === 'rest' && !p.done || this.phase === 'sweep' && this.s > .9; let bar = this.phase === 'sweep' ? ramp(this.s, .06, .24) * (1 - ramp(this.s, .86, 1.02)) : 0; const barZ = HEAD - .3 + ramp(this.s, .3, .8) * 1.5;
    const order = Array.from({ length: 10 }, (_, i) => i).filter(i => n[B + i * 5 + 1] > -5).sort((a, b) => n[B + b * 5 + 2] - n[B + a * 5 + 2]); pen.inside(lp, () => { for (const i of order) this.pin(pen, i, L, true); if (ball && this.phase === 'roll' && n[1] > -.02) this.glint(pen, L); });
    cam.see(0, 0, END); const edge = cam.py + 1, roll = () => { const f = () => this.bowl(pen, n[0], n[1], n[2], n[3], n[4], L, 1); if (bz > END - .02) pen.clip(0, -h, w, h + edge, f); else f(); }; let drawn = !ball, swept = !bar; for (const i of order) { const z = n[B + i * 5 + 2]; if (!drawn && bz > z && this.phase === 'roll') { roll(); drawn = true; } if (!swept && barZ > z) { this.bar(pen, barZ, bar, L); swept = true; } if (z > END - .02) pen.clip(0, -h, w, h + edge, () => this.pin(pen, i, L, false)); else this.pin(pen, i, L, false); } if (!swept) this.bar(pen, barZ, bar, L);
    if (!drawn && this.phase === 'roll') { this.mask(pen, L, cloth, ky, k); roll(); } else this.mask(pen, L, cloth, ky, k);
    if (ball && this.phase !== 'roll') { const a = this.phase === 'sweep' ? ramp(this.s, .9, 1.3) : 1; if (this.phase === 'ready' && !p.locked) this.hint(pen, L); this.bowl(pen, this.x, 0, 0, this.x * -6, this.x / BALL, L, a); }
    // the edges
    pen.fade(0, 0, w, room.y + 24, [p.look.bg, p.look.bg + 'E0', p.look.bg + '00'], { at: [0, .62, 1] }); const lo = h - room.y - room.h + 30; pen.fade(0, h - lo, w, lo, [p.look.bg + '00', p.look.bg + (dark ? 'D8' : 'B0')]); if (dark) { pen.fade(0, 0, w * .2, h, [L.shade + '90', L.shade + '00'], { side: true }); pen.fade(w * .8, 0, w * .2, h, [L.shade + '00', L.shade + '90'], { side: true }); }
  }
  /** Where everything is when nothing rolls: standing, or being swept away and set again. */
  private still() {
    const n = this.now, s = this.s; if (this.phase === 'sweep') { this.at(1e3); const up = ramp(s, .1, .42), dn = 1 - ramp(s, .95, 1.4), barZ = HEAD - .3 + ramp(s, .3, .8) * 1.5; for (let i = 0; i < 10; i++) { const o = B + i * 5, q = this.next[i]; if (s > .86) { if (q) { n[o] = q.x; n[o + 1] = dn * .8; n[o + 2] = q.z; n[o + 3] = 0; } else n[o + 1] = -9; continue; } if (n[o + 1] < -5) continue; if (n[o + 3] < 1) { n[o + 1] = this.full && this.p.done ? 0 : up * .8; n[o + 3] = 0; } else if (s > .28) { n[o + 2] = Math.max(n[o + 2], barZ + .12); if (n[o + 2] > END + .1) n[o + 1] = -9; } } return; }
    for (let i = 0; i < 10; i++) { const o = B + i * 5, q = this.pins[i]; if (q) { n[o] = q.x; n[o + 1] = 0; n[o + 2] = q.z; n[o + 3] = 0; n[o + 4] = 0; } else n[o + 1] = -9; } n[0] = this.x; n[1] = 0; n[2] = 0;
  }
  private lane(pen: Pen, x: number, L: typeof LOOK.dark, wood: string, deep: string, fl: (a: number, b: number, c: number, d: number, e: string, f?: number, y?: number) => void, G: (a: number[], c: string, al?: number) => void, Z0: number) {
    const { cam } = this, mine = !x, out = END, g = LANE + .235, lo = mine ? 1 : .55, dim = (c: string) => mine ? c : blend(c, L.side, .45), from = Math.max(Z0, -.02), b = this.p.dark ? 0 : .14;
    for (const m of [-1, 1]) { fl(x + m * LANE, x + m * g, from, out, L.gutter[0]); fl(x + m * (LANE + .05), x + m * (g - .05), from, out, L.gutter[1], .55 * lo); fl(x + m * (LANE + .085), x + m * (LANE + .12), from, out, L.shine, .05 * lo); fl(x + m * g, x + m * (g + .17), Math.max(Z0, -1.2), out, dim(blend(deep, L.rail, .35))); fl(x + m * (g + .01), x + m * (g + .03), Math.max(Z0, -1.2), out, this.p.look.trim, .5 * lo); }
    if (mine) for (let i = 0; i < 13; i++) { const a = x - LANE + i * LANE * 2 / 13, t = (i * 7 % 5) / 5 * .34; fl(a, a + LANE * 2 / 13 + .004, from, out, blend(blend(wood, deep, t), L.wood, .16 + b)); } else fl(x - LANE, x + LANE, from, out, dim(blend(blend(wood, deep, .2), L.wood, .14 + b)));
    if (mine) { for (let i = 1; i < 13; i++) { const a = x - LANE + i * LANE * 2 / 13; fl(a - .002, a + .002, from, out, L.line); } for (let i = 0; i < 13; i++) { const a = x - LANE + i * LANE * 2 / 13; fl(a, a + LANE * 2 / 13 + .002, Z0, 0, blend(blend(wood, deep, .35 + (i * 5 % 4) / 4 * .25), L.wood, .05 + b)); } fl(x - LANE - .5, x + LANE + .5, -.05, 0, L.dart, .9); }
    if (mine) for (let i = -3; i <= 3; i++) { const a = i * .15, z = 4.9 - Math.abs(i) * .42; if (z > Z0) G([a - .022, 0, z - .28, a, 0, z + .16, a + .022, 0, z - .28, a, 0, z - .2], L.dart, .75); const q = i * .15; if (1.9 > Z0 && cam.see(q, 0, 1.9)) pen.oval(cam.px, cam.py, .016 * cam.k, .016 * cam.k * .35, L.dart, .7); }
    if (!mine && Math.abs(x) < 2) for (let i = 9; i >= 0; i--) { const s = SPOTS[i]; this.upright(pen, x + s.x, 0, s.z, L, .8); }
  }
  private rail(pen: Pen, m: number, L: typeof LOOK.dark) { const { cam } = this, l: number[][] = []; for (const y of [.02, .13]) { const a: number[] = []; for (const z of [Math.max(0, this.view.z + 1.5), 3, 6, 9, 12, 15, 18]) if (z >= this.view.z + 1.5 && cam.see(m * (LANE + .03), y, z)) a.push(cam.px, cam.py); l.push(a); } const back: number[] = []; for (let i = l[0].length - 2; i >= 0; i -= 2) back.push(l[0][i], l[0][i + 1]); pen.poly([...l[1], ...back], this.p.look.table, .9); pen.trail(l[1], 2, this.p.look.trim); }
  /** The board over the pins, with its stars. Pins that are lifted go up behind it. */
  private mask(pen: Pen, L: typeof LOOK.dark, cloth: string, ky: number, k: number) {
    const { cam } = this, dark = this.p.dark; cam.see(0, .6, HEAD - .42); const y = cam.py, q = cam.k, x = cam.px, high = 1.15 * q, side = 5 * q; void ky; void k; pen.rect(x - side, y - high, side * 2, high, blend(cloth, L.shade, dark ? .38 : .05)); pen.fade(x - side, y - high, side * 2, high, [L.shade + (dark ? 'C0' : '30'), L.shade + '00', L.glow + (dark ? '30' : '40')], { at: [0, .6, 1] });
    for (let i = -2; i <= 2; i++) { const a = x + i * 1.86 * q; pen.put(a, y - .5 * q, q / 100, q / 100, 0, () => pen.still('stars' + this.p.look.trim + dark, () => { const c = this.p.look.trim; for (let j = -2; j <= 2; j++) { const s = j ? 13 : 21, o = j * 34; for (const r of [0, 45]) pen.put(o, 0, 1, 1, r, () => pen.trail([-s, -s, s, -s, s, s, -s, s], 1.5, c, j ? .55 : .9, true)); pen.ring(o, 0, s * .62, 1.2, c, .6); pen.disc(o, 0, s * .2, c, .9); } })); pen.rect(a + .9 * q, y - high, .06 * q, high, blend(this.p.look.deep, L.shade, .2)); }
    pen.rect(x - side, y - .05 * q, side * 2, .05 * q, this.p.look.deep); pen.rect(x - side, y - .05 * q, side * 2, Math.max(1, .01 * q), this.p.look.trim); pen.rect(x - side, y - high, side * 2, .05 * q, this.p.look.trim, .5); pen.fade(x - side, y - .002 * q, side * 2, .2 * q, [L.lamp + (dark ? '80' : '50'), L.lamp + '00']);
    pen.fade(0, y - high - this.h, this.w, this.h, [L.room, L.wall]); if (dark) pen.soft(x, y - .5 * q, 1.5 * q, .9 * q, L.glow, .25 + this.lit * .5);
  }
  private bar(pen: Pen, z: number, on: number, L: typeof LOOK.dark) { const { cam } = this, y = .1 + (1 - on) * .7; if (!cam.see(0, y, z)) return; const { px, py, k } = cam, r = .74; for (const m of [-1, 1]) pen.line(px + m * r * k, py, px + m * r * k, py - 1.1 * k, .04 * k, L.bar); pen.soft(px, py + .1 * k, .8 * k, .06 * k, L.shade, .5 * on); pen.round(px - (r + .03) * k, py - .09 * k, (r * 2 + .06) * k, .17 * k, .03 * k, L.bar); pen.round(px - r * k, py - .08 * k, r * 2 * k, .035 * k, .015 * k, L.barHi, .8); pen.rect(px - r * k, py + .045 * k, r * 2 * k, .02 * k, this.p.look.trim); }

  // --- pins and ball ---
  private picture(pen: Pen, L: typeof LOOK.dark, name: string, a: number) {
    pen.still(name + (this.p.dark ? 'd' : 'l'), () => { const T = 100, l: number[] = [], r: number[] = []; for (const e of EDGE) { l.push(-wide(e) * T, -e * T); r.unshift(wide(e) * T, -e * T); } const q: number[] = []; for (let i = 0; i < r.length; i += 2) q.push(r[i], r[i + 1]); const all = [...l, ...q]; if (a < 1) { pen.poly(all, L.pin[1], a); pen.inside(all, () => { pen.rect(-20, -68.5, 40, 3.6, L.band, a); pen.rect(-20, -62.5, 40, 3.6, L.band, a); }); return; }
      pen.polyFade(all, [L.pin[1], L.pin[0], L.pin[1], L.pin[2], L.pinDark], { at: [0, .26, .5, .8, 1], side: true }); pen.inside(all, () => { for (const y of [-69, -62.5]) { pen.rect(-20, y, 40, 3.8, L.band); pen.fade(-9, y, 18, 3.8, [L.shade + '20', L.shine + '40', L.shade + '00', L.shade + '60'], { side: true }); } pen.fade(-20, -16, 40, 16, [L.shade + '00', L.shade + '50']); pen.soft(-5.5, -32, 4, 15, L.shine, .8); pen.soft(-3, -88, 2.6, 4.5, L.shine, .8); }); });
  }
  private upright(pen: Pen, x: number, y: number, z: number, L: typeof LOOK.dark, a: number) { const { cam } = this; if (!cam.see(x, y, z)) return; const { px, py, k } = cam, s = k * TALL / 100; if (px < -40 || px > this.w + 40) return; void a; pen.put(px, py, s, s, 0, () => this.picture(pen, L, 'pin', 1)); }
  private pin(pen: Pen, i: number, L: typeof LOOK.dark, shine: boolean) {
    const { cam, now: n } = this, o = B + i * 5, x = n[o], y = n[o + 1], z = n[o + 2], tip = n[o + 3], way = n[o + 4]; if (y < -.9) return; const s = Math.sin(tip), c = Math.cos(tip), foot = .15 * s, bx = x - Math.cos(way) * foot, bz = z - Math.sin(way) * foot, hx = bx + Math.cos(way) * TALL * s, hz = bz + Math.sin(way) * TALL * s, by = y + .055 * s, hy = by + TALL * c;
    if (shine) { if (y > .5 || y < -.01) return; if (tip > .5) return; cam.see(bx, 0, bz); const { px, py, k } = cam, q = k * TALL / 100; pen.put(px, py + y * k, q, -q * .9, tip ? Math.cos(way) * tip * -57 : 0, () => this.picture(pen, L, 'shine', .2)); return; }
    if (!cam.see(bx, by, bz)) return; const fx = cam.px, fy = cam.py, k = cam.k; if (y > -.05 && y < .6) { cam.see(x, Math.min(0, y), z); pen.soft(cam.px + .02 * k, cam.py, (.085 + .1 * s) * k * (1 - Math.min(.6, y)), (.022 + .02 * s) * k, L.shade, .6 * (1 - Math.min(1, y * 1.6))); } if (tip < .004) { pen.put(fx, fy, k * TALL / 100, k * TALL / 100, 0, () => this.picture(pen, L, 'pin', 1)); return; }
    if (!cam.see(hx, hy, hz)) return; const dx = cam.px - fx, dy = cam.py - fy, long = Math.max(Math.hypot(dx, dy), .12 * k), turn = Math.atan2(dx, -dy) * 57.2958, toward = Math.sin(way) * s; if (toward > .55) { pen.put(fx, fy, k * TALL / 100, long / 100, turn, () => this.picture(pen, L, 'pin', 1)); pen.disc(fx, fy, .028 * k * toward, L.pinDark); } else { pen.put(fx, fy, k * TALL / 100, long / 100, turn, () => this.picture(pen, L, 'pin', 1)); if (toward < -.55) pen.ball(cam.px - dx * .06, cam.py - dy * .06, .033 * k * -toward, L.pin); }
  }
  private glint(pen: Pen, L: typeof LOOK.dark) { const { cam, now: n } = this; if (!cam.see(n[0], 0, n[2])) return; const r = BALL * cam.k; pen.soft(cam.px, cam.py + r * .8, r, r * .9, this.p.look.table, .4); }
  private bowl(pen: Pen, x: number, y: number, z: number, a: number, b: number, L: typeof LOOK.dark, al: number) {
    const { cam } = this; if (!cam.see(x, y + BALL, z)) return; const { px, py, k } = cam, r = BALL * k, c = this.p.look.table; pen.soft(px + r * .12, py + r * .98, r * 1.25, r * .32, L.shade, .7 * al); pen.ball(px, py, r, [blend(c, L.shine, .34), c, blend(c, L.shade, .68)], al); if (al < 1) return;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), on = ([u, v, q]: number[]) => { const v1 = v * ca - q * sa, q1 = v * sa + q * ca; return [u * cb + v1 * sb, -u * sb + v1 * cb, q1]; };       // turned forwards, then sideways. q points away from us
    const hi = blend(c, L.shine, .5); for (const l of SWIRL) { let t: number[] = []; const end = () => { if (t.length > 2) pen.trail(t, r * .13, hi, .5); t = []; }; for (const v of l) { const [u, w, q] = on(v); if (q < .12) t.push(px + u * r, py - w * r); else end(); } end(); } for (const v of HOLES) { const [u, w, q] = on(v); if (q < -.15) pen.oval(px + u * r, py - w * r, r * .1 * Math.max(.4, -q), r * .1, L.hole); }
    pen.soft(px - r * .36, py - r * .46, r * .42, r * .32, L.shine, this.p.dark ? .55 : .75); pen.arc(px, py, r * .93, r * .93, 20, 90, r * .05, L.glow, this.p.dark ? .35 : .2);
  }
  /** Which way: three small arrows running up the lane. With easier aim, the whole way. */
  private hint(pen: Pen, L: typeof LOOK.dark) {
    const { cam } = this, x = this.x, hold = this.f.on, t = this.p.calm ? .5 : this.t; if (this.p.easy) { const lean = this.flicked ? Math.max(-1, Math.min(1, this.flick.dx / Math.min(-20, this.flick.dy) * -1)) : 0, to = x + lean * REACH * .6; for (let i = 1; i < 22; i++) { const u = i / 22; cam.see(x + (to - x) * u, 0, u * HEAD); pen.oval(cam.px, cam.py, .02 * cam.k + .8, .009 * cam.k + .5, L.lamp, .85 - u * .3); } return; }
    for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1, z = .7 + u * 2.6, a = Math.sin(u * Math.PI) * (hold ? .9 : .6), s = .07; const p = cam.poly([x - s, 0, z, x, 0, z + .28, x + s, 0, z, x + s, 0, z + .08, x, 0, z + .36, x - s, 0, z + .08], []); pen.poly(p, L.lamp, a); }
  }
}
