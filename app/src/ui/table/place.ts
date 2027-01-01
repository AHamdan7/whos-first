/** Somewhere on the table: the middle of a card or a person, from the top left of the scene. `scale` is against a card of 74 by 108. */
export type Spot = { x: number; y: number; turn: number; scale: number };
export type Place = ReturnType<typeof place>;
export const CARD_W = 74, CARD_H = 108;
const RAD = Math.PI / 180, clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
type Shape = [number, number][];
/** The corners of a card, with a little taken off each side: `less` may be covered. */
export const corners = (s: Spot, less = 0): Shape => { const c = Math.cos(s.turn * RAD), q = Math.sin(s.turn * RAD), w = CARD_W * s.scale / 2 - less, h = CARD_H * s.scale / 2 - less; return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [s.x + x * c - y * q, s.y + x * q + y * c]); };
/** Do two shapes with straight sides overlap? */
export const hits = (a: Shape, b: Shape) => ![a, b].some(p => p.some(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], on = (q: Shape) => q.map(([m, n]) => m * (y - v) + n * (u - x)), A = on(a), B = on(b); return Math.max(...A) <= Math.min(...B) || Math.max(...B) <= Math.min(...A); }));
/** A person's place: their picture with the ring round it, and the name under it. */
export const person = (s: { x: number; y: number }, face: number): Shape => { const r = face / 2 + 5; return [[s.x - r, s.y - r], [s.x + r, s.y - r], [s.x + r, s.y + face / 2 + 21], [s.x - r, s.y + face / 2 + 21]]; };

/** Where everything at a round table goes, on a scene of this size with this many seats. Seat 0 is always you, at the bottom in the middle; the others go round clockwise, evenly spaced: six make a hexagon, four a cross.
 *  One place for all of it, so a card always lands where the next thing is drawn. It's as large as it can be with nothing on top of anything else. `watch`: no buttons, and the cards along the bottom are someone else's. */
export function place(w: number, h: number, n: number, watch = false) {
  for (const face of [52, 48, 44, 40]) for (let k = 1.2; k > .55; k -= .05) { const p = lay(w, h, n, watch, face, k); if (fits(p) || face === 40 && k < .61) return p; }
  return lay(w, h, n, watch, 40, .6);
}
const fits = (p: ReturnType<typeof lay>) => {
  const all = p.seats.slice(1).map(s => person(s, p.face)), mid = [corners(p.deck, -1), corners({ ...p.pile, turn: 9 }, -1), corners({ ...p.pile, turn: -9 }, -1)], fans = p.seats.slice(1).map((_, i) => p.fan(i + 1, 5).map(s => corners(s, 2)));
  return !all.some((a, i) => all.some((b, j) => j > i && hits(a, b)) || mid.some(m => hits(a, m)) || fans.some((f, j) => j !== i && f.some(c => hits(a, c)))) && !fans.some((f, i) => f.some(c => mid.some(m => hits(c, m)) || fans.some((g, j) => j > i && g.some(d => hits(c, d)))));
};
function lay(w: number, h: number, n: number, watch: boolean, face: number, k: number) {
  const low = h < 560, hand = watch ? .6 : low ? .84 : clamp(w / 390, .92, 1), ch = CARD_H * hand, cw = CARD_W * hand, r = face / 2, pill = low ? watch ? 46 : 0 : 54, row = watch ? 0 : 48;
  const handY = h - (pill ? pill - 8 : 2) - ch / 2 - 5, rowY = handY - ch / 2 - (watch ? 8 : 26 + 6 + row);       // 26: how high a card stands when it's lifted
  const at = (i: number) => 90 + i * 360 / n, lowest = Math.max(.5, ...Array.from({ length: Math.max(0, n - 1) }, (_, i) => Math.sin(at(i + 1) * RAD)));
  const top = r + 9, tag = r + 21, B = clamp((rowY - 4 - tag - top) / (1 + lowest), 70, 215), A = clamp(w / 2 - Math.max(r + 12, 45 * w / 390), 90, 176), cx = w / 2, cy = top + B;
  const deck: Spot = { x: cx - 37 * k, y: cy, turn: -3, scale: .82 * k }, pile: Spot = { x: cx + 37 * k, y: cy, turn: 0, scale: .9 * k };
  const seats = Array.from({ length: n }, (_, i) => { const a = at(i) * RAD; return { x: cx + A * Math.cos(a), y: cy + B * Math.sin(a) }; });
  const small = .36 * clamp(k, .8, 1);
  /** A rival's cards: five backs at most, spread towards the middle of the table. */
  const fan = (i: number, many: number): Spot[] => {
    const s = seats[i], a = Math.atan2(cy - s.y, cx - s.x), m = Math.min(5, many), down = Math.max(0, Math.sin(a)), R = r + 22 * clamp(k, .7, 1) + 6 + 11 * down, wide = (n > 6 ? .25 : .3) * clamp(k + .1, .8, 1);
    return Array.from({ length: m }, (_, j) => { const b = a + (j - (m - 1) / 2) * wide; return { x: s.x + Math.cos(b) * R, y: s.y + Math.sin(b) * R, turn: b / RAD + 90, scale: small }; });
  };
  /** Your own cards along the bottom. At least 30 points of each show; with more than fit, the hand slides by `off`. */
  const cards = (many: number, off = 0) => {
    const full = w - 20, step = many > 1 ? clamp((full - cw) / (many - 1), watch ? 9 : 30, cw * .62) : 0, total = step * (many - 1) + cw, over = Math.max(0, total - full), x0 = over ? 10 + cw / 2 - clamp(off, 0, over) : (w - total) / 2 + cw / 2;
    const spots = Array.from({ length: many }, (_, i): Spot => { const x = x0 + step * i, t = clamp((x - cx) / Math.max(1, w - cw), -.62, .62); return { x, y: handY + t * t * 22, turn: t * 15, scale: hand }; });
    return { spots, step, over, cw, ch };
  };
  return { w, h, n, low, face, pill, row, rowY, handY, cx, cy, A, B, k, deck, pile, seats, fan, cards, hand, /** The table itself: how far its edge is from the middle. */ edge: { a: Math.max(A * .943, 141.5 * w / 390), b: B * 1.077 } };
}
/** Where a card comes to rest on the pile: a little different for each card, and the same on every phone. */
export const rest = (p: Place, i: number): Spot => ({ x: p.pile.x + (i * 13 % 7 - 3) * p.k, y: p.pile.y + (i * 29 % 7 - 3) * p.k, turn: i * 37 % 23 - 11, scale: p.pile.scale });
/** The rim of the table, going round clockwise from the bottom: `at(0)` and `at(1)` are the same place, and equal steps are equally far apart. */
export function rim(cx: number, cy: number, a: number, b: number) {
  const q = 2 / 2.35, N = 180, pts = Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI / 2 + i / N * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); return [cx + a * Math.sign(c) * Math.abs(c) ** q, cy + b * Math.sign(s) * Math.abs(s) ** q]; });
  const far = [0]; for (let i = 1; i <= N; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { long: far[N], at(u: number) { const d = ((u % 1) + 1) % 1 * far[N]; let i = 1; while (i < N && far[i] < d) i++; const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1); return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t }; } };
}
/** Where something 74 by 108 goes so that its middle is at this spot. */
export const lie = (s: Spot) => ({ x: s.x - CARD_W / 2, y: s.y - CARD_H / 2, turn: s.turn, scale: s.scale });
