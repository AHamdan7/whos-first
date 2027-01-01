/** One step of every world here. Small and always the same, so a slow phone misses pictures and never part of a throw, and a throw can be tested without drawing it. */
export const HZ = 1 / 120;
export type Air = { /** Pull down, m/s². */ g?: number; /** How quickly the air slows it: 0 not at all. */ drag?: number; /** A steady push to the right, m/s². */ wind?: number; /** How much it bends to the right as it goes, from its spin. */ spin?: number };
export type Ball = { x: number; y: number; z: number; vx: number; vy: number; vz: number; /** Seconds in the air. */ t: number };
/** Chances that come out the same for the same number. */
export const chance = (n: number) => { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** One step through the air. Changes the ball itself. */
export function fly(b: Ball, { g = 9.8, drag = 0, wind = 0, spin = 0 }: Air, dt = HZ) {
  const k = drag * Math.hypot(b.vx, b.vy, b.vz), ax = wind - k * b.vx + spin * b.vz, ay = -g - k * b.vy, az = -k * b.vz - spin * b.vx;
  b.x += b.vx * dt + ax * dt * dt / 2; b.y += b.vy * dt + ay * dt * dt / 2; b.z += b.vz * dt + az * dt * dt / 2; b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt; b.t += dt;
}
/** A throw worked out to the end: where it is at any time, until `done` says so or ten seconds are up. For showing where a shot would go, and for tests. */
export function throwBall(from: Omit<Ball, 't'>, air: Air, done: (b: Ball) => boolean) {
  const b: Ball = { ...from, t: 0 }, path = [{ ...b }]; while (b.t < 10 && !done(b)) { fly(b, air); path.push({ ...b }); }
  return { end: b, secs: b.t, path, at: (t: number) => path[Math.min(path.length - 1, Math.max(0, Math.round(t / HZ)))] };
}
