import { useEffect, useRef, useState } from 'react';
import { useCalm } from './theme/motion';

/** A number on its way up to `n`, from where it was. `from` is where it starts the first time. Needs nothing but a clock, so the first screen may use it. */
export function useClimb(n: number, from = n, ms = 900, delay = 0) {
  const calm = useCalm(), [at, set] = useState(from), now = useRef(from);
  useEffect(() => {
    if (calm || now.current === n) { now.current = n; return set(n); }
    const a = now.current, t0 = Date.now() + delay, w = setInterval(() => { const t = Math.min(1, Math.max(0, (Date.now() - t0) / ms)), v = Math.round(a + (n - a) * (1 - (1 - t) ** 3)); now.current = v; set(v); if (t >= 1) clearInterval(w); }, 40); return () => clearInterval(w);
  }, [n, calm]);
  return at;
}
