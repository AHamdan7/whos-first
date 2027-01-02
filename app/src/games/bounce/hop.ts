// One go: a ball going up and down a line, and what turns in its way. Exact, and with nothing left to chance: the same taps at the same moments always end the same. No drawing.
export type Part = { i: number; kind: 'ring' | 'bars' | 'square' | 'double' | 'mill' | 'small'; y: number; half: number; gem: number | null; /** The ball's colour from its gem on. */ colour: number; /** The colours of its four parts. */ parts: number[]; /** Radians, or units, a second. */ v: number; a: number; x: number; star: number; /** Where the ball can rest once it's past, in a race. */ safe: number };
export const BALL = 10, THICK = 12, /** Rings: an ordinary one, the second of two, and a small one. Half a side of the square. An arm of the mill. One part of a bar, and how far apart two bars are. */ R = 98, R2 = 126, SMALL = 70, SIDE = 70, ARM = 112, HUB = 16, BAR = 105, APART = 18, /** Space between two parts, where they'd touch. */ GAP = 3;
const DOWN = 1300, UP = 395, MOST = 720, /** Falling this far below the highest it has been is the end. */ DROP = 200, /** So much of a wrong part may be touched. */ KIND = 2, Q = Math.PI / 2;
/** From a point to a line with two ends. */
const away = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
/** How far round it is at this moment. */
export const turned = (o: Part, T: number) => o.a + o.v * T;
/** How far the bar has moved along, from 0 to four parts. The second bar is the first in a mirror, so both open together. */
export const along = (o: Part, T: number) => { const all = BAR * 4, x = (o.a / (Math.PI * 2) * all + o.v * T) % all; return x < 0 ? x + all : x; };
/** How close the ball is to a part that isn't its colour, edge to edge. Less than nothing: it touches. */
export function close(o: Part, y: number, T: number, colour: number) {
  const d = y - o.y, near = BALL + THICK / 2; let m = 99; if (Math.abs(d) > o.half + 40) return m;
  if (o.kind === 'ring' || o.kind === 'small' || o.kind === 'double') {
    // The ball is always right above or below the middle. Two rings are one and its mirror image, so what's true of one is true of both.
    const rot = turned(o, T), at = d < 0 ? -Q : Q, e = Math.abs(d); for (const r of o.kind === 'double' ? [R, R2] : [o.kind === 'ring' ? R : SMALL]) { if (Math.abs(e - r) > near + 30) continue; const g = (THICK + GAP) / r / 2; for (let k = 0; k < 4; k++) { if (o.parts[k] === colour) continue; let q = (at - rot - k * Q) % (Math.PI * 2); if (q < 0) q += Math.PI * 2; const off = q >= g && q <= Q - g ? 0 : Math.min(Math.abs(q - g), Math.abs(q - Q + g), Math.PI * 2 - Math.abs(q - g), Math.PI * 2 - Math.abs(q - Q + g)); m = Math.min(m, (off ? Math.sqrt(r * r + e * e - 2 * r * e * Math.cos(off)) : Math.abs(e - r)) - near); } }
  } else if (o.kind === 'square') {
    const rot = turned(o, T), c = Math.cos(rot), s = Math.sin(rot), h = SIDE - (THICK + GAP) / 2; for (let k = 0; k < 4; k++) { if (o.parts[k] === colour) continue; const [nx, ny] = [[c, s], [-s, c], [-c, -s], [s, -c]][k]; m = Math.min(m, away(0, d, nx * SIDE - ny * h, ny * SIDE + nx * h, nx * SIDE + ny * h, ny * SIDE - nx * h) - near); }
  } else if (o.kind === 'mill') {
    const rot = turned(o, T), g = (THICK + GAP) / 2, a = HUB + g, b = ARM - g; for (let k = 0; k < 4; k++) { if (o.parts[k] === colour) continue; const c = Math.cos(rot + k * Q), s = Math.sin(rot + k * Q); m = Math.min(m, away(-o.x, d, c * a, s * a, c * b, s * b) - near); }
  } else {
    const off = along(o, T), g = (THICK + GAP) / 2; for (const b of [-APART, APART]) { const e = Math.abs(d - b); if (e > near + 30) continue; for (let k = 0; k < 4; k++) { if (o.parts[k] === colour) continue; for (const turn of [-1, 0]) { const x0 = off + k * BAR + turn * BAR * 4 + g, x1 = x0 + BAR - g * 2; for (const more of [-BAR * 4, 0]) { const l = x0 + more, r = x1 + more, x = l > 0 ? l : r < 0 ? r : 0; m = Math.min(m, Math.hypot(x, e) - near); } } } }
  }
  return m;
}
export class Hop {
  y = 0; v = 0; /** Seconds the course has been turning. */ T = 0; /** The highest it has been. */ top = 0; score = 0; colour: number; /** What it's in front of: the first whose star it hasn't reached. */ next = 0; gems = 0; on = false; dead: '' | 'hit' | 'fell' = ''; /** Seconds since the last tap. */ since = 9; /** How fast things turn: slower for someone who asked for it easier. */ rate = 1; parts: Part[]; /** In a race: how many there are to pass. Otherwise 0. */ race: number; /** What it can't fall through: the lamp, or the last safe place. */ floor = 0;
  private more: (n: number) => Part[]; constructor(more: (n: number) => Part[], race = 0) { this.more = more; this.race = race; this.parts = more(12); this.colour = this.parts[0].colour; }
  tap() { if (this.dead) return; this.on = true; this.v = UP; this.since = 0; }
  get won() { return this.race > 0 && this.score >= this.race; }
  /** In a race: back to the last safe place, with the colour it had there. */
  back() { this.y = this.top = this.floor; this.v = 0; this.on = false; this.dead = ''; this.since = 9; this.gems = Math.max(0, this.score - 1); this.colour = this.parts[this.gems].colour; }
  /** Starts a race after so many. */
  from(n: number) { while (this.score < n) { this.floor = this.parts[this.next].safe; this.score++; this.next++; this.ready(); } this.back(); }
  private ready() { if (this.next > this.parts.length - 8) this.parts = this.more(this.parts.length + 12); }
  /** Which stars and gems are behind it, from how high it has been. In a race it's the safe places that count. */
  reach() { if (this.race) while (!this.won && this.top >= this.parts[this.next].safe) { this.floor = this.parts[this.next].safe; this.score++; this.next++; this.ready(); } else while (this.top + BALL >= this.parts[this.next].star - 8) { this.score++; this.next++; this.ready(); } for (let o = this.parts[this.gems + 1]; o && !this.won && o.gem !== null && this.top + BALL >= o.gem - 8; o = this.parts[this.gems + 1]) { this.gems++; this.colour = o.colour; } }
  step(dt: number) {
    this.T += dt * this.rate; this.since += dt; if (!this.on || this.dead) return; this.v = Math.max(-MOST, this.v - DOWN * dt); this.y += this.v * dt; if (this.y <= this.floor) { this.y = this.floor; this.v = Math.max(0, this.v); } if (this.y > this.top) { this.top = this.y; this.reach(); }
    if (this.won) return; for (let i = Math.max(0, this.next - 2), to = this.race ? Math.min(this.race - 1, this.next + 1) : this.next + 1; i <= to; i++) if (close(this.parts[i], this.y, this.T, this.colour) < -KIND) { this.dead = 'hit'; return; } if (!this.race && this.y < this.top - DROP) this.dead = 'fell';
  }
  copy() { const c = Object.create(Hop.prototype) as Hop; return Object.assign(c, this); }
}
