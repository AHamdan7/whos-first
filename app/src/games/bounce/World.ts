import { blend } from '../../stage/blend';
import { ease } from '../../stage/camera';
import { chance } from '../../stage/flight';
import type { Pen } from '../../stage/Pen';
import type { Path } from '../../stage/path';
import { World, type Play } from '../../stage/World';
import { along, APART, ARM, BALL, BAR, GAP, Hop, HUB, R, R2, SIDE, SMALL, THICK, turned, type Part } from './hop';
import { LOOK } from './look';

/** How much of the way must fit above the buttons, and across. How often the ball is noted down, ms, and how much of the end of a go is kept. */
const TALL = 458, ACROSS = 348, EVERY = 33, KEEP = 182;
/** How long it takes to be back at the start, and after how long a tap already counts. Seconds. */
const BACK = .7, SOON = .34, D = 180 / Math.PI;
/** In a race it's the last safe place you go back to, which is near, so it's quicker. */
const NEAR = .5, QUICK = .24, /** Half of the tray that catches the ball. */ TRAY = 21;
/** A glow in the dark: wider and wider, weaker and weaker. */
const HALO = [[3, .03], [2.6, .04], [2.2, .05], [1.8, .07], [1.45, .1]];
type L = typeof LOOK.dark;

export class Rings extends World {
  phase: 'wait' | 'go' | 'over' = 'wait'; hop: Hop; best = 0; /** How many goes. */ goes = 0;
  private all: Part[] = []; private view = 85; private since = 0; private bits: number[][] = []; private tail: number[] = []; private tape: number[] = []; private due = 0; private told = ''; private flash = 0; private got = { y: 0, t: 9, gem: false }; private beat = false; private old = 0; private what = [0, 0, 0, 0]; private s = 0; private broke = false; private squash = 0; private met = false; /** In a race: how many there are, how many falls, where this go began, and since when a tray has been shut. */ private race: number; private falls = 0; private from = 0; private shut = 9; private paper: number[][] = [];
  constructor(p: Play) { super(p); this.race = p.cfg?.race ?? 0; this.hop = this.fresh(); this.goes = p.list.length; if (this.race) { const on = p.list.filter(v => v > 0).length; this.falls = this.goes - on; this.best = on; this.hop.from(on); this.from = this.hop.floor; this.view = this.low; } else this.best = Math.max(0, ...p.list); }
  private high = '';
  /** Seconds there are. */ private get secs(): number { const c = this.p.course; return typeof c.secs === 'function' ? c.secs(this.p.cfg) : c.secs; }
  get busy() { return this.phase === 'go' && !this.race; }
  /** The lowest the picture ever goes: with the ball where it rests. */ private get low() { return this.hop.floor + 85; }
  private fresh() { const h = new Hop(n => { if (this.all.length < n) this.all = this.p.course.build(this.p.seed, n); return this.all; }, this.race); h.rate = this.p.easy ? .75 : 1; return h; }

  // --- one thumb, or two taking turns ---
  tap() {
    if (this.p.locked || this.reel) return; if (this.hop.won) return; if (this.phase === 'over') { if (this.since < (this.race ? QUICK : SOON)) return; this.again(); } if (this.phase === 'wait') { this.phase = 'go'; this.hop.rate = this.p.easy ? .75 : 1; this.tape = []; this.due = 0; this.beat = false; this.old = this.best; this.from = this.hop.floor; if (!this.race) this.p.hud({ run: 0 }); }
    this.hop.tap(); this.squash = 1; this.p.feel('hop');
  }
  private again() { this.phase = 'wait'; this.bits = []; this.tail = []; this.told = ''; if (this.race) this.hop.back(); else { this.hop = this.fresh(); this.view = 85; } }

  step(dt: number) {
    const h = this.hop, p = this.p; this.shut += dt; for (const b of this.paper) { b[0] += b[2] * dt; b[1] += b[3] * dt; b[2] *= 1 - 1.6 * dt; b[3] += (-90 - b[3]) * 2.2 * dt; b[4] += dt; } this.flash = Math.max(0, this.flash - dt * 2.5); this.got.t += dt; this.squash = Math.max(0, this.squash - dt * 6); for (const b of this.bits) { b[0] += b[2] * dt; b[1] += b[3] * dt; b[3] -= 900 * dt; b[4] += dt; } if (this.reel) { this.replay(dt); return; }
    const high = `${Math.round(this.room.y)},${Math.round(this.room.h)}`; if (this.race && high !== this.high) { this.high = high; p.hud({ high: [this.room.y, this.room.h] }); }
    if (!this.met) { this.met = true; p.hud({ where: this.where, tap: () => this.tap(), best: this.best, run: this.race ? h.score : 0, falls: this.falls });
      // A go that was under way when the page went, as at a pause: it counts as far as it got.
      if (p.mark) { const [n, top] = p.mark; p.keep(); this.goes++; p.shot(n, undefined, this.rank(n, top)); this.best = Math.max(this.best, n); p.hud({ best: this.best }); }
    }
    if (this.phase === 'over') { this.since += dt; if (this.since > (this.race ? .12 : .32)) this.view = ease(this.view, this.low, dt, this.race ? 12 : 9); if (this.since > (this.race ? NEAR : BACK)) this.again(); } else this.look(dt);
    const was = h.score, gems = h.gems; h.step(dt); if (this.phase === 'go') { this.note(dt); if (h.score > was) this.race ? this.passed() : this.star(); else if (h.gems > gems) this.gem(); if (h.dead) this.finish(h.dead); else if (p.locked && p.now() > p.start) this.finish(''); } this.say();
  }
  /** Up with the ball, and not down again until it's back at the start. In a race it can fall a long way and land, so there the picture goes with it. */
  private look(dt: number) { const h = this.hop; this.view = ease(this.view, Math.max(this.low, Math.min(h.top + 4, h.y + 204)), dt, 11); }
  private rank(n: number, top: number) { const a = n ? this.all[n - 1].star : 0, b = this.all[n].star; return Math.min(999999, n * 100 + Math.max(0, Math.min(99, Math.round((top - a) / (b - a) * 99)))); }
  private star() { const h = this.hop, p = this.p; this.got = { y: this.all[h.score - 1].star, t: 0, gem: false }; this.flash = 1; p.feel('star'); p.keep([h.score, Math.round(h.top)]); const more = h.score > this.best; if (more) { if (this.old && !this.beat) { this.beat = true; p.feel('good'); } this.best = h.score; p.at([h.score]); } p.hud({ run: h.score, add: 1, n: this.goes * 1000 + h.score, best: this.best, beat: this.beat }); }
  /** Something passed in a race: a tray shuts under the ball, and that's where it starts again. */
  private passed() {
    const h = this.hop, p = this.p, when = Math.max(1, Math.min(9999, Math.round((p.now() - p.start) / 100))); this.got = { y: h.floor, t: 0, gem: false }; this.flash = 1; this.shut = 0; this.goes++; this.best = h.score; this.told = ''; p.feel(h.won ? 'win' : 'star'); if (h.won) { this.party(); this.tape.push(Math.round(h.y)); }
    p.hud({ run: h.score, add: 1, n: this.goes, best: h.score }); p.at([h.score]); p.shot(when, this.path(''), h.won ? 900000 - when : h.score * 1000);
  }
  /** Paper in the four colours, at the top. */
  private party() { if (this.p.calm) return; const r = chance(this.p.seed + 3); this.paper = Array.from({ length: 70 }, () => { const a = r() * 6.28, s = 120 + r() * 420; return [0, this.hop.floor + 10, Math.cos(a) * s, Math.abs(Math.sin(a)) * s + 80, -r() * .15, 3 + r() * 4, Math.floor(r() * 5), r() * 6.28]; }); }
  private gem() { const o = this.all[this.hop.gems]; this.got = { y: o.gem!, t: 0, gem: true }; this.p.feel('pick'); }
  /** `why` is empty when time's up: then the ball stays whole. */
  private finish(why: string) {
    const h = this.hop, p = this.p; if (this.race) { if (!why) { this.again(); return; } this.goes++; this.falls++; this.phase = 'over'; this.since = 0; this.burst(h.y, h.colour); p.feel('break'); this.told = ''; p.hud({ falls: this.falls }); p.shot(0, undefined, 0); return; }
    this.tape.push(Math.ceil(h.y)); const path = this.path(why); this.goes++; this.phase = 'over'; this.since = why ? 0 : -9; p.keep();
    if (why) { this.burst(h.y, h.colour); p.feel(why === 'hit' ? 'break' : 'bad'); } p.shot(h.score, path, this.rank(h.score, h.top)); this.told = ''; p.hud({ n: this.goes * 1000 });
  }
  /** The last six seconds of this go, as numbers. */
  private path(why: string): Path | undefined {
    const h = this.hop, tape = this.tape.slice(-KEEP), v = tape.map((y, i) => i ? y - tape[i - 1] : y), back = (tape.length - 1) * EVERY / 1000 * h.rate, top0 = Math.max(this.from, this.tape.length > KEEP ? Math.max(...this.tape.slice(0, -KEEP)) : 0);
    return v.length > 8 ? { dt: EVERY, p: { b: { f: 0, n: 1, v }, what: { f: 0, n: 4, v: [Math.round((h.T - back) * 1000), Math.round(top0), why ? 1 : 0, Math.round(h.rate * 100)] } } } : undefined;
  }
  private burst(y: number, colour: number) { if (this.p.calm) return; const r = chance(this.goes * 13 + 5); this.bits = Array.from({ length: 16 }, () => { const a = r() * 6.28, s = 90 + r() * 260; return [0, y, Math.cos(a) * s, Math.sin(a) * s + 120, 0, 2 + r() * 3.4, r() < .2 ? (colour + 1) % 4 : colour]; }); }
  private note(dt: number) { this.due -= dt * 1000; if (this.due > 0) return; this.due += EVERY; this.tape.push(Math.round(this.hop.y)); if (this.tape.length > 2000) this.tape.splice(0, 1000, Math.max(...this.tape.slice(0, 1000))); }
  private say() { const s = (this.p.now() - this.p.start) / 1000; if (s < 0) return; const left = Math.max(0, Math.ceil(this.secs - s)), now = this.race ? this.wording() : this.phase === 'go' ? this.beat ? 'now.beat' : this.hop.score < 2 && !this.goes ? 'now.match' : 'now.go' : this.goes ? 'now.again' : 'now.play', key = now + left; if (key !== this.told) { this.told = key; this.p.hud({ now, left }); } }

  private wording() { const h = this.hop, rest = h.y === h.floor; return h.won ? 'now.top' : this.phase !== 'go' ? this.falls && this.goes ? 'now.back' : 'now.play' : h.score && rest ? 'now.safe' : h.score < 2 ? 'now.match' : 'now.go'; }

  // --- the best go again: its last six seconds ---
  watch(path: Path) { super.watch(path); this.what = [...this.reel!.at('what', 0)!]; this.s = -.3; this.broke = false; const h = this.hop = this.fresh(); h.rate = this.what[3] / 100; h.T = this.what[0] / 1000; h.top = this.what[1]; h.reach(); this.bits = []; this.phase = 'go'; h.y = this.reel!.at('b', 0)![0]; h.top = Math.max(h.top, h.y); this.view = Math.max(this.low, h.top); }
  private replay(dt: number) {
    const r = this.reel!, h = this.hop; this.s += dt; const ms = Math.max(0, Math.min(r.ms, this.s * 1000)), y = r.at('b', ms)![0]; h.T = this.what[0] / 1000 + ms / 1000 * h.rate; if (!this.broke) { h.v = (y - h.y) / dt; h.y = y; if (y > h.top) { h.top = y; const was = h.score, g = h.gems; h.reach(); if (h.score > was) { this.got = { y: this.race ? h.floor : this.all[h.score - 1].star, t: 0, gem: false }; this.flash = 1; this.shut = 0; if (h.won) { this.party(); this.p.feel('win'); } } else if (h.gems > g) this.got = { y: this.all[h.gems].gem!, t: 0, gem: true }; } } if (this.what[2] && !this.broke && this.s * 1000 >= r.ms) { this.broke = true; h.dead = 'hit'; this.burst(y, h.colour); this.p.feel('break'); } this.look(dt);
  }

  // --- the picture ---
  private fit() { const r = this.room, s = Math.min(r.w / ACROSS, (r.h + 16) / TALL); return { s, cx: r.x + r.w / 2, cy: r.y + r.h + 10 - (TALL - 262) * s }; }
  private at(y: number) { const { s, cy } = this.fit(); return cy - (y - this.view) * s; }
  /** Where the line of somebody's best is on the screen, for their face. */
  where = (score: number) => { const o = score > 0 ? this.all[score - 1] ?? this.p.course.build(this.p.seed, score)[score - 1] : null, r = this.room; if (!o || this.reel || this.race) return null; const y = this.at(o.star + 26); return y < r.y + 20 || y > r.y + r.h - 30 ? null : y; };
  draw(pen: Pen) {
    const { w, h, p, hop, room: r } = this, l = LOOK[p.dark ? 'dark' : 'light'], { s, cx } = this.fit(), d = p.dark ? 'd' : 'l'; this.sky(pen, l, d);
    const lo = this.view - (h - this.at(this.view)) / s, hi = this.view + this.at(this.view) / s; if (lo < 30) pen.put(cx, this.at(-BALL), s, s, 0, () => pen.still('stand' + d, () => this.stand(pen, l)));
    // the lines of the others' best, and my own
    const line = (n: number, c: string, a: number, k: number) => { const o = this.all[n - 1]; if (!o) return; const y = this.at(o.star + 26); if (y < 0 || y > h) return; for (let x = r.x + 14; x < r.x + r.w - 14; x += 13) pen.line(x, y, x + 6, y, k, c, a); }; if (!this.reel && !this.race) { for (const n of new Set(p.others.map(o => o.at[0]))) if (n) line(n, l.line, .5, 1.3); if (this.best && this.phase !== 'go' || this.best > hop.score) line(this.best, l.gold[1], .9, 2); }
    for (const o of this.all) { if (o.y - o.half > hi + 20 || this.race && o.i >= this.race) break; if (o.star + 60 < lo) continue; pen.put(cx, this.at(o.y), s, s, 0, () => this.part(pen, l, d, o)); const done = o.i < hop.score; if (this.race) { const Y = this.at(o.safe - BALL), last = o.i === this.race - 1; pen.put(cx, Y, s, s, 0, () => { if (last) this.garland(pen, l, d); this.tray(pen, l, d, done ? o.i === hop.score - 1 ? Math.min(1, this.shut / .22) : 1 : 0, last); }); } else if (!done) { const q = 1 + (p.calm ? 0 : Math.sin(this.t * 3 + o.i) * .07); pen.put(cx, this.at(o.star), s * q, s * q, p.calm ? 0 : this.t * 22, () => pen.still('star' + d, () => this.gold(pen, l))); } if (o.gem !== null && o.i > hop.gems) pen.put(cx, this.at(o.gem), s, s, p.calm ? 0 : this.t * 70, () => pen.still('gem' + d, () => this.jewel(pen, l))); }
    if (this.got.t < .5) { const q = this.got.t / .5, y = this.at(this.got.y); pen.ring(cx, y, (12 + q * 34) * s, 3 * (1 - q) * s, this.got.gem ? l.four[hop.colour] : l.gold[1], 1 - q); if (!this.got.gem && !p.calm) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .3, e = (14 + q * 34) * s; pen.disc(cx + Math.cos(a) * e, y + Math.sin(a) * e, 2.4 * (1 - q) * s, l.gold[0], 1 - q); } }
    if (!hop.dead) {
      const y = this.at(hop.y); this.tail.unshift(y); this.tail.length = Math.min(this.tail.length, 9); if (this.phase === 'go' && !p.calm) for (let i = this.tail.length - 1; i > 0; i--) pen.disc(cx, this.tail[i] + 0, BALL * s * (1 - i / 10), l.four[hop.colour], .2 * (1 - i / 9)); const f = Math.max(-1, Math.min(1, hop.v / 500)), q = p.calm ? 0 : Math.abs(f) * .1 - this.squash * .07; if (p.dark) pen.soft(cx, y, BALL * 2.6 * s, BALL * 2.6 * s, l.four[hop.colour], .5); pen.put(cx, y, s * (1 - q), s * (1 + q), 0, () => pen.still('ball' + hop.colour + d, () => this.ball(pen, l, hop.colour)));
      if (this.phase === 'wait' && !p.locked && !p.done && !this.reel) { const t = (this.t * .8) % 1; for (let i = 0; i < 3; i++) { const Y = y - (22 + i * 12 + t * 8) * s; pen.trail([cx - 9 * s, Y + 6 * s, cx, Y, cx + 9 * s, Y + 6 * s], 2.6 * s, l.line, Math.max(0, Math.sin((t - i * .18) * Math.PI)) * .95); } }
    }
    for (const b of this.paper) if (b[4] > 0 && b[4] < 3.2) pen.put(cx + b[0] * s, this.at(b[1]), s, s, b[7] * 57 + b[4] * 200, () => pen.rect(-b[5] / 2, -b[5] / 3, b[5], b[5] * .66 * Math.abs(Math.cos(b[7] + b[4] * 6)) + .5, b[6] > 3 ? l.gold[1] : l.four[b[6]], Math.min(1, (3.2 - b[4]) * 1.5)));
    for (const b of this.bits) if (b[4] < 1) pen.disc(cx + b[0] * s, this.at(b[1]), b[5] * s * (1 - b[4] * .6), l.four[b[6]], 1 - b[4] * b[4]);
    pen.fade(0, 0, w, r.y + 14, [p.look.bg + 'F2', p.look.bg + 'C0', p.look.bg + '00'], { at: [0, .6, 1] }); const b = Math.max(24, h - r.y - r.h); pen.fade(0, h - b, w, b, [p.look.bg + '00', p.look.bg + (p.dark ? 'B0' : '80')]);
  }
  /** One thing in the way, with its middle at 0, 0. Up the screen is less, so turning goes the other way round. */
  private part(pen: Pen, l: L, d: string, o: Part) {
    const T = this.hop.T, rot = -turned(o, T) * D, mine = this.p.easy && !this.reel ? this.hop.colour : -1, f = this.flash * .5, next = o.i === this.hop.next;
    const arcs = (r: number, mirror: boolean) => { for (let k = 0; k < 4; k++) { const c = o.parts[k], turn = mirror ? 180 - rot + k * 90 : rot - k * 90 - 90, sweep = (THICK + GAP) / r * D / 2; pen.put(0, 0, 1, 1, turn, () => { pen.still(`arc${r}${c}${d}`, () => this.arc(pen, l, r, c)); if (c === mine && next) pen.arc(0, 0, r, r, sweep, 90 - sweep * 2, 3, l.shine, .55 + .35 * Math.sin(this.t * 7)); }); } };
    const stick = (x: number, y: number, turn: number, long: number, c: number) => pen.put(x, y, 1, 1, turn, () => { pen.still(`bar${long}${c}${d}`, () => this.stick(pen, l, long, c)); if (c === mine && next) pen.line(-long / 2 + 10, 0, long / 2 - 10, 0, 3, l.shine, .55 + .35 * Math.sin(this.t * 7)); });
    if (o.kind === 'ring') arcs(R, false); else if (o.kind === 'small') arcs(SMALL, false); else if (o.kind === 'double') { arcs(R, false); arcs(R2, true); }
    else if (o.kind === 'square') for (let k = 0; k < 4; k++) { const a = turned(o, T) + k * Math.PI / 2; stick(Math.cos(a) * SIDE, -Math.sin(a) * SIDE, -a * D + 90, SIDE * 2, o.parts[k]); }
    else if (o.kind === 'mill') { for (let k = 0; k < 4; k++) { const a = turned(o, T) + k * Math.PI / 2, m = (HUB + ARM) / 2; stick(o.x + Math.cos(a) * m, -Math.sin(a) * m, -a * D, ARM - HUB, o.parts[k]); } pen.disc(o.x, 0, 13, l.brass[1]); pen.ring(o.x, 0, 13, 2, l.brass[2]); pen.disc(o.x, 0, 5, l.brass[0]); }
    else { const off = along(o, T), far = ACROSS; for (const m of [1, -1]) for (let k = 0; k < 4; k++) for (let n = -2; n < 2; n++) { const x = off + (k + .5 + n * 4) * BAR; if (Math.abs(x) < far) stick(x * m, -APART * -m, 0, BAR, o.parts[k]); } } void f;
  }
  /** A quarter of a ring, from 0 to 90 degrees, with rounded ends and its pattern. */
  private arc(pen: Pen, l: L, r: number, c: number) {
    const g = (THICK + GAP) / r * D / 2, a0 = g, sw = 90 - g * 2, at = (a: number, e = r) => [Math.cos(a / D) * e, Math.sin(a / D) * e] as const; if (l.glow) { for (const [k, a] of HALO) pen.arc(0, 0, r, r, a0, sw, THICK * k, l.four[c], a); } else pen.arc(0, 2, r, r, a0, sw, THICK + 3, l.shade, .18); pen.arc(0, 0, r, r, a0, sw, THICK, l.brass[1]); pen.arc(0, 0, r, r, a0, sw, THICK - 2, l.four[c]);
    const len = sw / D * r, ink = l.mark[c]; if (c === 1) { const n = Math.round(len / 13); for (let i = 0; i <= n; i++) { const [x, y] = at(a0 + sw * i / n); pen.disc(x, y, 1.8, ink, .75); } } if (c === 2) { const n = Math.round(len / 9); for (let i = 0; i <= n; i++) { const q = a0 + sw * i / n, [x, y] = at(q, r - 3), [X, Y] = at(q, r + 3); pen.line(x, y, X, Y, 1.5, ink, .6); } } if (c === 3) { const o: number[] = []; for (let q = a0; q <= a0 + sw; q += 1.2) { const [x, y] = at(q, r + Math.sin((q - a0) / D * r / 4.2) * 2); o.push(x, y); } pen.trail(o, 1.5, ink, .7); } pen.arc(0, 0, r + THICK / 2 - 3, r + THICK / 2 - 3, a0, sw, 1.2, l.shine, c === 0 ? .3 : .28);
  }
  /** The same, straight: its middle at 0, 0. */
  private stick(pen: Pen, l: L, long: number, c: number) {
    const e = long / 2 - (THICK + GAP) / 2, ink = l.mark[c]; if (l.glow) { for (const [k, a] of HALO) pen.line(-e, 0, e, 0, THICK * k, l.four[c], a); } else pen.line(-e, 2, e, 2, THICK + 3, l.shade, .18); pen.line(-e, 0, e, 0, THICK, l.brass[1]); pen.line(-e, 0, e, 0, THICK - 2, l.four[c]);
    if (c === 1) { const n = Math.round(e * 2 / 13); for (let i = 0; i <= n; i++) pen.disc(-e + e * 2 * i / n, 0, 1.8, ink, .75); } if (c === 2) { const n = Math.round(e * 2 / 9); for (let i = 0; i <= n; i++) pen.line(-e + e * 2 * i / n, -3, -e + e * 2 * i / n, 3, 1.5, ink, .6); } if (c === 3) { const o: number[] = []; for (let x = -e; x <= e; x += 1.6) o.push(x, Math.sin((x + e) / 4.2) * 2); pen.trail(o, 1.5, ink, .7); } pen.line(-e, -THICK / 2 + 3, e, -THICK / 2 + 3, 1.2, l.shine, .28);
  }
  private ball(pen: Pen, l: L, c: number) { pen.disc(0, 0, BALL, l.brass[1]); pen.disc(0, 0, BALL - 1.1, l.four[c]); const ink = l.mark[c]; if (c === 1) for (const [x, y] of [[0, 0], [4.6, 3], [-4.6, 3], [0, -5.4], [0, 6.4]]) pen.disc(x, y, 1.7, ink, .85); if (c === 2) for (const x of [-4.2, 0, 4.2]) { const e = Math.sqrt(64 - x * x) * .8; pen.line(x, -e, x, e, 1.7, ink, .8); } if (c === 3) { for (const y of [-2.8, 3]) { const o: number[] = []; for (let x = -6.6; x <= 6.6; x += .8) o.push(x, y + Math.sin(x * 1.1) * 1.5); pen.trail(o, 1.6, ink, .85); } } pen.soft(-3.4, -4, 4.4, 3.4, l.shine, c ? .6 : .35); }
  /** Eight points: two squares, one turned. */
  private gold(pen: Pen, l: L) { const two = (r: number, c: string, a = 1) => { for (const t of [0, 45]) pen.put(0, 0, 1, 1, t, () => pen.poly([0, -r, r, 0, 0, r, -r, 0], c, a)); }; pen.soft(0, 0, 26, 26, l.gold[1], l.glow ? .5 : .3); two(15, l.gold[2]); two(13, l.gold[1]); two(9, l.gold[0]); pen.soft(-3, -4, 6, 5, l.shine, .7); }
  private jewel(pen: Pen, l: L) { const P = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * 6.2832; return [Math.cos(a) * 11.5, Math.sin(a) * 11.5]; }); pen.soft(0, 0, 22, 22, l.shine, l.glow ? .35 : .5); pen.poly(P.map(([x, y]) => [x * 1.14, y * 1.14]).flat(), l.brass[1]); for (let k = 0; k < 4; k++) pen.poly([0, 0, ...P[(k * 2 + 7) % 8], ...P[k * 2], ...P[k * 2 + 1]], l.four[k]); pen.poly(P.map(([x, y]) => [x * .45, y * .45]).flat(), l.shine, .55); }
  /** A safe place in a race: two halves of a brass tray, hanging open until the ball has gone by, and then shut under it, with a lamp lit at each end. `q`: how far shut. 0, 0 is where the ball touches it. */
  private tray(pen: Pen, l: L, d: string, q: number, gold: boolean) {
    const e = q * q * (3 - 2 * q), lit = q > .5; for (const x of [-1, 1]) {
      pen.put(x * (TRAY + 13), 0, x, 1, 0, () => pen.still(`lamp${lit ? 1 : 0}${d}`, () => this.lamp(pen, l, lit))); pen.put(x * TRAY, 2, x, 1, (e - 1) * 68 * x, () => pen.still(`half${gold ? 1 : 0}${d}`, () => { const g = gold ? l.gold : l.brass; pen.line(0, 1.5, -TRAY, 1.5, 5, l.shade, .25); pen.line(0, 0, -TRAY + 1, 0, 4.4, g[2]); pen.line(0, -.5, -TRAY + 1, -.5, 3, g[1]); pen.line(-2, -1.2, -TRAY + 3, -1.2, 1, g[0]); pen.disc(0, 0, 3.2, g[1]); pen.disc(0, 0, 1.4, g[2]); }));
    }
  }
  /** A small lantern at the end of the tray, on a hook. */
  private lamp(pen: Pen, l: L, lit: boolean) { if (lit) { pen.soft(0, 7, 30, 30, l.lit, l.glow ? .55 : .4); } pen.line(-10, 0, 0, 0, 2.4, l.brass[2]); pen.line(0, 0, 0, 3, 1.4, l.brass[1]); pen.poly([-4, 5, 4, 5, 2, 2, -2, 2], l.brass[1]); pen.poly([-4.4, 5, 4.4, 5, 3.4, 14, -3.4, 14], lit ? l.lamp[0] : l.lamp[1]); if (lit) pen.soft(0, 9.5, 3.4, 4.4, l.shine, .9); for (const x of [-4.4, 4.4]) pen.line(x, 5, x * .78, 14, 1, l.brass[2]); pen.rect(-4, 14, 8, 1.8, l.brass[1]); }
  /** Over the last one: the top, with flags in the four colours and a star in the middle. */
  private garland(pen: Pen, l: L, d: string) {
    pen.still('garland' + d, () => { const y = (x: number) => -92 + 30 * (1 - Math.abs(Math.abs(x) - 75) / 75) ** 1 * .55 + (x / 150) ** 2 * -6, o: number[] = []; for (let x = -150; x <= 150; x += 6) o.push(x, y(x)); pen.trail(o, 1.6, l.brass[1], .95); for (let i = 0; i < 10; i++) { const x = -135 + i * 30, Y = y(x) + 1; pen.poly([x - 9, Y, x + 9, Y, x, Y + 19], l.shade, .18); pen.poly([x - 9, Y - 1, x + 9, Y - 1, x, Y + 17], l.four[i % 4]); } });
    const k = 1.5 + (this.p.calm ? 0 : Math.sin(this.t * 2.4) * .06); pen.put(0, -66, k, k, this.p.calm ? 0 : this.t * 16, () => pen.still('star' + d, () => this.gold(pen, l)));
  }
  /** A brass lamp-stand on the roof. The ball rests in it. */
  private stand(pen: Pen, l: L) { const g = l.brass; pen.polyFade([-15, 2, 15, 2, 9, 9, -9, 9], g, { side: true }); pen.rect(-3, 9, 6, 60, g[1]); pen.rect(-3, 9, 2, 60, g[0]); pen.oval(0, 24, 7, 4, g[1]); pen.oval(0, 23, 5, 2, g[0]); pen.hoop(0, 2, 15, 3.4, 2.2, g[0]); pen.oval(0, 70, 22, 6, g[2]); pen.oval(0, 67, 18, 5, g[1]); }
  /** From the roofs up: dusk, then night, then only stars. */
  private sky(pen: Pen, l: L, d: string) {
    const { w, h } = this, up = Math.max(0, this.view - 85), q = Math.min(1.999, up / 5200), i = Math.floor(q), c = l.sky[i].map((a, k) => blend(a, l.sky[i + 1][k], q - i)); pen.fade(0, 0, w, h, c, { at: [0, .55, 1] }); const far = (k: number, more: number) => ((up * k) % more + more) % more;
    const tile = h + 40; for (const [n, k, a] of [[0, .05, .75], [1, .12, 1]] as const) { const y = far(k, tile), dim = this.p.dark ? a * (.45 + .55 * Math.min(1, up / 1500)) : .5; if (dim > .05) for (const e of [y, y - tile]) pen.put(0, e, 1, 1, 0, () => pen.still(`stars${n}${d}${w}${h}`, () => { const r = chance(31 + n * 7); for (let j = 0; j < (this.p.dark ? 60 : 16); j++) pen.disc(r() * w, r() * tile, (this.p.dark ? .5 : .8) + r() * (n ? 1.1 : .6), l.star, .3 + r() * .6); })); }
    const thing = (at: number, k: number, x: number, draw: () => void, name: string) => { const y = h * .42 - (at - up) * k; if (y > -160 && y < h + 160) pen.put(x * w, y, 1, 1, 0, () => pen.still(name + d, draw)); };
    thing(1500, .16, .8, () => { pen.soft(0, 0, 90, 90, l.moon[0], this.p.dark ? .28 : .6); pen.disc(0, 0, 34, l.moon[0]); pen.soft(9, 6, 30, 30, l.moon[1], .9); for (const [x, y, r] of [[-12, -8, 6], [10, 10, 8], [4, -18, 4], [-16, 12, 4]]) pen.disc(x, y, r, l.moon[1], .6); }, 'moon');
    thing(5600, .14, .2, () => { pen.soft(0, 0, 60, 60, l.planet[0], .25); pen.ball(0, 0, 24, [l.planet[0], l.planet[0], l.planet[1]]); pen.put(0, 0, 1, .28, -18, () => { pen.arc(0, 0, 42, 42, -20, 220, 4, l.band, .8); }); }, 'planet');
    for (const [at, x, z] of [[600, .2, 1], [1100, .86, .8], [2100, .3, .9], [2900, .75, 1.1]]) { const y = h * .4 - (at - up) * .5; if (y > -80 && y < h + 80) pen.put(x * w + (this.p.calm ? 0 : Math.sin(this.t * .1 + at) * 14), y, z, z, 0, () => pen.still('cloud' + d, () => { const a = this.p.dark ? .16 : .75; for (const [X, Y, R1, R3] of [[-46, 4, 44, 15], [0, -6, 52, 22], [48, 5, 46, 14], [14, 8, 76, 12]]) pen.soft(X, Y, R1, R3, l.cloud, a, .35); })); }
    if (up < 1600) { const r = this.room, y = Math.min(h - 10, r.y + r.h + 6); pen.put(0, y + up * .22, 1, 1, 0, () => pen.still(`roofs1${d}${w}${h}`, () => this.roofs(pen, l, 1))); pen.put(0, y + up * .42, 1, 1, 0, () => pen.still(`roofs0${d}${w}${h}`, () => this.roofs(pen, l, 0))); }
  }
  /** Flat roofs, domes, arches and a cedar or two, with the lamps on. `y` 0 is the foot of the picture. */
  private roofs(pen: Pen, l: L, far: number) {
    const w = this.w, r = chance(far ? 71 : 23), c = far ? blend(l.roof[0], l.sky[0][2], this.p.dark ? .35 : .5) : l.roof[0], dark = far ? c : l.roof[1]; let x = -20; while (x < w + 20) { const W = 42 + r() * 46, H = (far ? 96 : 52) + r() * (far ? 74 : 46), kind = Math.floor(r() * 4); pen.fade(x, -H, W + 1, H + 320, [c, dark]); pen.rect(x - 2, -H - 3, W + 5, 4, blend(c, l.shine, .1));
      if (kind === 0) { const R0 = W * .3, X = x + W / 2, o = [X - R0, -H]; for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI; o.push(X + Math.cos(a) * R0, -H - Math.sin(a) * R0 * 1.05); } pen.poly([...o, X + R0, -H], c); pen.line(X, -H - R0, X, -H - R0 - 11, 1.8, c); pen.disc(X, -H - R0 - 12, 2, l.brass[1]); }
      if (kind === 1) { const X = x + W * .7; pen.rect(X - 5, -H - 26, 10, 26, c); pen.poly([X - 7, -H - 26, X + 7, -H - 26, X, -H - 40], c); } if (kind === 2) { const X = x + W * .4; pen.rect(X - 1.5, -H - 12, 3, 12, dark); for (const [k, e] of [[16, 10], [12, 18], [7, 26]]) pen.poly([X - k, -H - e, X + k, -H - e, X, -H - e - 9], dark); }
      for (let Y = -H + 12; Y < 10; Y += 19) for (let X = x + 8; X < x + W - 10; X += 14) if (r() < (far ? .2 : .34) * (this.p.dark ? 1 : .7)) { const a = (this.p.dark ? .9 : .5) * (far ? .6 : 1); pen.rect(X, Y + 3, 5.5, 7, l.lit, a); pen.disc(X + 2.75, Y + 3, 2.75, l.lit, a); } x += W + (r() < .3 ? 6 : 0); }
  }
}
