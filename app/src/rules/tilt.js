// A phone held to a forehead with its screen facing out: tipped down means right, tipped up means pass.
// It works from gravity: `x, y, z` is which way is down, as the phone feels it, in g. z is 1 when the screen faces the floor and -1 when it faces the ceiling.
const TIP = 45, BACK = 20, LEVEL = 40, FAR = 78;
export function tilt({ still = 450 } = {}) {
  let s = null, t0 = 0, base = null, rest = 0, out = 0, since = 0, side = 0;
  const angle = () => Math.atan2(s[2], Math.hypot(s[0], s[1])) * 180 / Math.PI;
  return {
    /** Every reading, with its time in ms. Gives 'right' or 'pass' once for each tip, 'ready' when it has been held level and still for a moment, or nothing. */
    feed(t, x, y, z) {
      if (![x, y, z].every(Number.isFinite)) return null;
      if (!s || t - t0 > 600) { s = [x, y, z]; t0 = t; rest = t; return null; }
      const dt = Math.max(1, t - t0), k = 1 - Math.exp(-dt / 70), off = Math.hypot(x - s[0], y - s[1], z - s[2]); t0 = t; s = s.map((v, i) => v + ([x, y, z][i] - v) * k);
      const a = angle();
      // Before it starts: sideways, upright enough and not moving. How this person holds it, a little up or down, is what "level" means from then on.
      if (base === null) { if (off > .22 || Math.abs(a) > LEVEL || Math.abs(s[0]) < Math.abs(s[1]) * 1.2) rest = t; if (t - rest < still) return null; base = Math.max(-30, Math.min(30, a)); return 'ready'; }
      const d = a - base;
      if (!side) { const now = d > TIP || a > FAR ? 1 : d < -TIP || a < -FAR ? -1 : 0; if (now !== out) { out = now; since = t; } if (!out || t - since < 60) return null; side = out; out = 0; since = 0; return side > 0 ? 'right' : 'pass'; }
      if (Math.abs(d) < BACK) { since ||= t; if (t - since > 90) { side = 0; since = 0; } } else since = 0;       // it has to come back before the next word
      return null;
    },
    /** Is it tipped and not back yet? */ get tipped() { return side !== 0; },
    /** How far the page has to be turned, clockwise, for the words to stand upright: 0, 90, -90 or 180. Sideways unless it's clearly being held upright. */
    get turn() { if (!s) return 90; const [x, y] = s; return Math.abs(x) * 1.3 >= Math.abs(y) ? x > 0 ? -90 : 90 : y > 0 ? 180 : 0; },
    /** Start again, for a new turn. */ again() { base = null; side = 0; out = 0; since = 0; rest = t0; },
  };
}
