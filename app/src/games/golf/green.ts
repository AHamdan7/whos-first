import { Chain, Circle, Polygon, Vec2, World as Flat, type Body } from 'planck';

// One ball on one hole, seen from above. No drawing: the checker in tools/golf plays with exactly this.
export type Hole = { id: string; world: string; par: number; tee: number[]; cup: number[]; edge: number[][]; walls?: number[][][]; sand?: number[][]; water?: number[][]; hill?: { at: number[][]; push: number[] }[]; posts?: number[][]; pipe?: { in: number[]; out: number[]; turn: number }; gate?: { x: number; y: number; w: number; far: number; ms: number; gap: number[]; up?: number }; things: [string, number, number, number][] };
export const BALL = 1, CUP = 1.8, /** The hardest stroke, a second. */ FULL = 96, /** Half the gate's thickness. */ THICK = 1.5; const DRAG = 31, SAND = 150, MOUTH = 2.4, IN = .062;
export const inside = (p: number[][], x: number, y: number) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };
export const within = (l: number[][] | undefined, x: number, y: number, k = 1) => !!l?.some(([a, b, rx, ry]) => ((x - a) / (rx * k)) ** 2 + ((y - b) / (ry * k)) ** 2 < 1);
/** Where the gate's middle is, this many ms after play began. */
export const gateAt = (g: NonNullable<Hole['gate']>, ms: number) => { const o = Math.sin(ms / g.ms * Math.PI * 2) * g.far; return g.up ? { x: g.x, y: g.y + o } : { x: g.x + o, y: g.y }; };
export type Knock = { k: 'wall' | 'post' | 'sand' | 'wet' | 'in' | 'pipe' | 'rim' | 'gate'; v: number };

export class Green {
  state: 'still' | 'roll' | 'pipe' | 'in' | 'wet' = 'still'; x: number; y: number; vx = 0; vy = 0; /** How far this stroke has gone. */ far = 0; /** Seconds of this stroke. */ t = 0; /** Pushed by the gate, and not by the player: then it can't go in. */ free = false; /** What it has just touched. */ heard: Knock[] = [];
  readonly h: Hole; private flat = new Flat({ gravity: new Vec2(0, 0) }); private b: Body; private g: Body | null = null; private clock: () => number; private over = 0; private tube = 0; private back = [0, 0]; /** Where this stroke began. */ get from() { return this.back; } private slow = 0; private soft = false;
  constructor(h: Hole, clock: () => number) {
    this.h = h; this.clock = clock; const w = this.flat, v = (p: number[][]) => p.map(([x, y]) => new Vec2(x, y)); [this.x, this.y] = h.tee;
    for (const p of [h.edge, ...h.walls ?? []]) w.createBody().createFixture({ shape: new Chain(v(p), true), restitution: .74, friction: 0, userData: 'wall' }); for (const [x, y, r] of h.posts ?? []) w.createBody({ position: new Vec2(x, y) }).createFixture({ shape: new Circle(r), restitution: 1.12, friction: 0, userData: 'post' });
    if (h.gate) { const g = h.gate, a = gateAt(g, clock()); this.g = w.createBody({ type: 'kinematic', allowSleep: false, position: new Vec2(a.x, a.y) }); const s = g.up ? [0, g.w / 2 - THICK] : [g.w / 2 - THICK, 0], f = { restitution: .6, friction: 0, userData: 'gate' }, [x, y] = g.up ? [THICK, s[1]] : [s[0], THICK];
      // Round ends: a ball caught between the end and a wall slides off to the side, and isn't squeezed through.
      this.g.createFixture({ ...f, shape: new Polygon([new Vec2(-x, -y), new Vec2(x, -y), new Vec2(x, y), new Vec2(-x, y)]) }); for (const m of [-1, 1]) this.g.createFixture({ ...f, shape: new Circle(new Vec2(s[0] * m, s[1] * m), THICK) }); }
    this.b = w.createBody({ type: 'dynamic', position: new Vec2(this.x, this.y), bullet: true, fixedRotation: true, allowSleep: false }); this.b.createFixture({ shape: new Circle(BALL), density: 1, restitution: .7, friction: 0 });
    w.on('post-solve', (c, i) => { const q = i.normalImpulses[0] / this.b.getMass(); if (q < 2) return; const a = (c.getFixtureA().getUserData() ?? c.getFixtureB().getUserData()) as string; this.heard.push({ k: a as 'wall', v: Math.min(1, q / 90) }); });
  }
  /** Puts the ball somewhere, lying still. */
  place(x: number, y: number) { this.good = [x, y]; this.x = x; this.y = y; this.vx = this.vy = 0; this.state = 'still'; this.b.setActive(true); this.b.setTransform(new Vec2(x, y), 0); this.b.setLinearVelocity(new Vec2(0, 0)); this.soft = within(this.h.sand, x, y); }
  /** One stroke. */
  putt(vx: number, vy: number) { this.back = [this.x, this.y]; this.b.setLinearVelocity(new Vec2(vx, vy)); this.vx = vx; this.vy = vy; this.state = 'roll'; this.free = false; this.far = 0; this.t = 0; this.over = 0; this.slow = 0; }
  step(dt: number) {
    const h = this.h; if (this.g) { const a = gateAt(h.gate!, this.clock()), p = this.g.getPosition(); if (Math.hypot(a.x - p.x, a.y - p.y) > 4) this.g.setTransform(new Vec2(a.x, a.y), 0); else this.g.setLinearVelocity(new Vec2((a.x - p.x) / dt, (a.y - p.y) / dt)); }
    if (this.state === 'pipe') { this.t += dt; this.tube -= dt; if (this.tube <= 0) { const q = h.pipe!, s = Math.max(20, this.slow * .8), a = q.turn * Math.PI / 180; this.place(q.out[0], q.out[1]); this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s; this.b.setLinearVelocity(new Vec2(this.vx, this.vy)); this.state = 'roll'; this.slow = 0; this.heard.push({ k: 'pipe', v: .5 }); } this.flat.step(dt, 4, 2); return; }
    if (this.state !== 'roll') { if (this.g) { this.flat.step(dt, 4, 2); if (this.state === 'still') { const p = this.b.getPosition(), v = this.b.getLinearVelocity(); this.x = p.x; this.y = p.y; if (Math.hypot(v.x, v.y) > .5) { this.state = 'roll'; this.free = true; this.t = 0; this.slow = 0; } } } return; }
    this.t += dt; const v = this.b.getLinearVelocity(); let vx = v.x, vy = v.y; const soft = within(h.sand, this.x, this.y); if (soft && !this.soft) this.heard.push({ k: 'sand', v: .5 }); this.soft = soft;
    for (const q of h.hill ?? []) if (inside(q.at, this.x, this.y)) { vx += q.push[0] * dt; vy += q.push[1] * dt; } const s = Math.hypot(vx, vy), k = Math.max(0, 1 - (soft ? SAND : DRAG) * dt / Math.max(.001, s)); vx *= k; vy *= k;
    // The cup: the ball falls while it's over it. Slowly enough, and it's in; a little too fast, and it goes round the rim; faster still, and it jumps across.
    const cx = h.cup[0] - this.x, cy = h.cup[1] - this.y, d = Math.hypot(cx, cy); if (d < CUP && !this.free) { this.over += dt; const pull = 210 * dt / Math.max(.4, d); vx += cx * pull; vy += cy * pull; if (this.over > IN + (d > CUP * .75 ? .03 : 0) || s < 10) { this.state = 'in'; this.heard.push({ k: 'in', v: 1 }); this.vx = vx; this.vy = vy; this.b.setActive(false); return; } } else { if (this.over) this.heard.push({ k: 'rim', v: .4 }); this.over = 0; }
    this.b.setLinearVelocity(new Vec2(vx, vy)); this.flat.step(dt, 6, 3); const p = this.b.getPosition(), w = this.b.getLinearVelocity(); if (!inside(h.edge, p.x, p.y)) { this.b.setTransform(new Vec2(this.good[0], this.good[1]), 0); this.b.setLinearVelocity(new Vec2(-w.x * .3, -w.y * .3)); return; } if (!this.near(p.x, p.y)) this.good = [p.x, p.y]; this.far += Math.hypot(p.x - this.x, p.y - this.y); this.x = p.x; this.y = p.y; this.vx = w.x; this.vy = w.y;
    if (within(h.water, this.x, this.y, .94)) { this.state = 'wet'; this.heard.push({ k: 'wet', v: 1 }); this.b.setActive(false); return; }
    if (h.pipe && Math.hypot(h.pipe.in[0] - this.x, h.pipe.in[1] - this.y) < MOUTH) { this.state = 'pipe'; this.tube = .55; this.slow = Math.hypot(this.vx, this.vy); this.heard.push({ k: 'pipe', v: .8 }); this.b.setActive(false); return; }
    if (Math.hypot(this.vx, this.vy) < 1.3) { this.slow += dt; if (this.slow > .12) this.rest(); } else this.slow = 0; if (this.t > 14) this.rest();
  }
  private rest() { this.b.setLinearVelocity(new Vec2(0, 0)); this.vx = this.vy = 0; this.state = 'still'; }
  private good = [0, 0]; /** Is this beside the gate? */ private near(x: number, y: number) { const g = this.h.gate; if (!g) return false; const a = this.g!.getPosition(); return Math.abs(x - a.x) < (g.up ? 3 : g.w / 2 + 2) && Math.abs(y - a.y) < (g.up ? g.w / 2 + 2 : 3); }
  /** After the water: back to where the stroke began. */
  again() { this.place(this.back[0], this.back[1]); }
}
