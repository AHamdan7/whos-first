/** A point in space to a point on the screen, like a camera with a pinhole. Metres: x to the right, y up, z away from you. Nothing is made anew here, so it can run for every picture. */
export class Camera {
  x = 0; y = 1.6; z = 0; /** Looking down, in radians. */ tilt = 0; /** How large one metre is, a metre away. */ f = 400; /** Where straight ahead is on the screen. */ cx = 0; cy = 0;
  /** What the last `see` found: the place, and how many points a metre is there. */ px = 0; py = 0; k = 0;
  /** False for what's behind the camera. */
  see(x: number, y: number, z: number) {
    const c = Math.cos(this.tilt), s = Math.sin(this.tilt), dy = y - this.y, dz = z - this.z, far = dz * c - dy * s; if (far < .02) return false;
    this.k = this.f / far; this.px = this.cx + (x - this.x) * this.k; this.py = this.cy - (dy * c + dz * s) * this.k; return true;
  }
  /** Moves the middle, without turning the camera, so that this point in space is at this place on the screen. */
  hold(x: number, y: number, z: number, px: number, py: number) { this.cx = this.cy = 0; if (this.see(x, y, z)) { this.cx = px - this.px; this.cy = py - this.py; } }
  /** A flat shape in space (x, y, z, x, y, z, …) as points on the screen. What's behind the camera is cut off. */
  poly(p: number[], out: number[] = []) {
    const c = Math.cos(this.tilt), s = Math.sin(this.tilt), near = .05, n = p.length / 3; out.length = 0;
    const far = (i: number) => (p[i * 3 + 2] - this.z) * c - (p[i * 3 + 1] - this.y) * s, put = (x: number, y: number, z: number) => { if (this.see(x, y, z)) out.push(this.px, this.py); };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = far(i), b = far(j); if (a >= near) put(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      if (a >= near !== b >= near) { const t = (near + .001 - a) / (b - a); put(p[i * 3] + (p[j * 3] - p[i * 3]) * t, p[i * 3 + 1] + (p[j * 3 + 1] - p[i * 3 + 1]) * t, p[i * 3 + 2] + (p[j * 3 + 2] - p[i * 3 + 2]) * t); }
    }
    return out;
  }
}
/** Goes some of the way from a to b: the same after a second, however many pictures were drawn in it. `fast` 5 is calm, 15 is quick. */
export const ease = (a: number, b: number, seconds: number, fast: number) => b + (a - b) * Math.exp(-seconds * fast);
/** 0 before a, 1 after b, and soft at both ends. */
export const ramp = (t: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
