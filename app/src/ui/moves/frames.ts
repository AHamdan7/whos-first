/** One moment of a movement. `turn` is flat, like a card spun on a table; `flip` turns it over; both in degrees. `at` is when, 0 to 1; left out, they're evenly spaced. */
export type Frame = { at?: number; x?: number; y?: number; scale?: number; turn?: number; flip?: number; opacity?: number };
export type Curve = 'out' | 'in' | 'both' | 'even' | 'travel';
export const CURVES: Record<Curve, readonly [number, number, number, number]> = { out: [.2, .7, .3, 1], in: [.6, 0, .9, .5], both: [.5, 0, .3, 1], even: [0, 0, 1, 1], travel: [.3, .7, .25, 1] };
export const full = (f: Frame) => ({ x: 0, y: 0, scale: 1, turn: 0, flip: 0, opacity: 1, ...f });
export const when = (fs: Frame[]) => fs.map((f, i) => f.at ?? (fs.length < 2 ? 0 : i / (fs.length - 1)));
/** From one place to another along a slight curve, turning on the way. `lift` is how far it bows out, as a part of the distance. */
export function arc(a: Frame, b: Frame, lift = .14): Frame[] {
  const p = full(a), q = full(b), dx = q.x - p.x, dy = q.y - p.y, mix = (m: number, n: number, t: number) => m + (n - m) * t, side = dx >= 0 ? 1 : -1;
  return [0, .25, .5, .75, 1].map(t => { const out = 4 * t * (1 - t) * lift * side; return { at: t, x: mix(p.x, q.x, t) + dy * out, y: mix(p.y, q.y, t) - dx * out, scale: mix(p.scale, q.scale, t) + 4 * t * (1 - t) * .06, turn: mix(p.turn, q.turn, t), flip: mix(p.flip, q.flip, t), opacity: mix(p.opacity, q.opacity, t) }; });
}
