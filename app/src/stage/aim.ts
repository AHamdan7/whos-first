/** One finger on the scene. It says where it is, how far it has come, and how fast it was going at the end, over the last 80 ms, so one unsteady moment doesn't spoil a throw. Points, and points a second. */
export class Finger {
  on = false; x = 0; y = 0; x0 = 0; y0 = 0; /** How long it has been down, ms. */ t0 = 0;
  private l: [number, number, number][] = [];
  down(x: number, y: number, t: number) { this.on = true; this.x = this.x0 = x; this.y = this.y0 = y; this.t0 = t; this.l = [[x, y, t]]; }
  move(x: number, y: number, t: number) { this.x = x; this.y = y; this.l.push([x, y, t]); if (this.l.length > 90) this.l.splice(1, 30); }
  up() { this.on = false; }
  get dx() { return this.x - this.x0; } get dy() { return this.y - this.y0; }
  /** How fast, at the time `t`. A finger that stopped before letting go isn't moving. */
  speed(t: number, over = 80) { const l = this.l, last = l[l.length - 1]; if (t - last[2] > over) return { x: 0, y: 0 }; let i = l.length - 1; while (i > 0 && last[2] - l[i - 1][2] <= over) i--; const a = l[i], s = Math.max(8, last[2] - a[2]) / 1000; return { x: (last[0] - a[0]) / s, y: (last[1] - a[1]) / s }; }
  /** A throw upwards, as sideways and up. A quick one is as it is. A slow push counts as well, for an unsteady or careful hand: there it's how FAR it went that says how hard, and `usual` is an ordinary throw. Nothing for less than that, and nothing for a finger that came back down. */
  push(t: number, low: number, usual: number): { x: number; up: number } | null {
    const v = this.speed(t), far = -this.dy; if (far < 20) return null; if (-v.y >= low) return { x: v.x, up: -v.y }; let top = this.y; for (const [, y] of this.l) top = Math.min(top, y); if (far < 60 || this.y - top > 24) return null;
    const up = low + (usual - low) * Math.min(1.15, (far - 60) / 100); return { x: this.dx / far * up, up };
  }
  /** How much its way bulged, from -1 (out to the left, seen from where it's going) to 1. 0 for a straight one. */
  curl() {
    const l = this.l, a = l[0], b = l[l.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d < 30) return 0;
    let most = 0; for (const [x, y] of l) { const off = ((x - a[0]) * dy - (y - a[1]) * dx) / d; if (Math.abs(off) > Math.abs(most)) most = off; } return Math.max(-1, Math.min(1, -most / d * 4));
  }
}
