// Little helpers every game's rules share.
export const add = (G, id, n) => { G.pts[id] = (G.pts[id] ?? 0) + n; };
export const tally = (n, picks) => { const c = Array(n).fill(0); for (const p of picks) if (p >= 0 && p < n) c[p]++; return c; };
export const any = (a, r) => a[Math.floor(r() * a.length)];

// Takes `n` items not used recently, and starts the pile again when it runs out.
export function deal(key, list, n, env) {
  const out = [];
  while (out.length < Math.min(n, list.length)) {
    const seen = env.used[key] ??= [];
    let left = list.map((_, i) => i).filter(i => !seen.includes(i) && !out.includes(i));
    if (!left.length) { env.used[key] = []; left = list.map((_, i) => i).filter(i => !out.includes(i)); }
    const i = any(left, env.rnd); out.push(i); env.used[key].push(i);
  }
  return out;
}
