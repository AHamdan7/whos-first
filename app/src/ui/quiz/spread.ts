/** Where the answer and the guesses go on a line `w` wide: each where it falls, then pushed apart until no two are nearer than `gap`, and none off the end. */
export function spread(a: number, v: number[], w: number, gap: number) {
  const lo = Math.min(a, ...v), hi = Math.max(a, ...v), pad = gap / 2, run = Math.max(0, w - 2 * pad), put = (n: number) => hi === lo ? w / 2 : pad + (n - lo) / (hi - lo) * run;
  const order = v.map((n, i) => ({ i, x: put(n), n })).sort((p, q) => p.n - q.n || p.i - q.i), step = order.length > 1 ? Math.min(gap, run / (order.length - 1)) : gap;
  for (let turn = 0; turn < 40; turn++) { for (let k = 1; k < order.length; k++) { const d = step - (order[k].x - order[k - 1].x); if (d > 0) { order[k].x += d / 2; order[k - 1].x -= d / 2; } } for (const o of order) o.x = Math.min(w - pad, Math.max(pad, o.x)); }
  for (let k = 1; k < order.length; k++) order[k].x = Math.max(order[k].x, order[k - 1].x + step); const over = order.length ? order.at(-1)!.x - (w - pad) : 0; if (over > 0) order.forEach((o, k) => { o.x -= over; void k; });
  const at: number[] = []; for (const o of order) at[o.i] = o.x; return { at, mid: put(a) };
}
