// This phone's clock. It can't jump when the network corrects the time of day, and it doesn't fall behind when the phone sleeps
// (an iPhone's own stopwatch stops then): `slept()` is asked a few times a second and puts the lost time back.
const watch = () => performance.now();
let base = Date.now() - watch(), day = Date.now(), last = watch();
export const mono = () => base + watch();
/** How long this phone was asleep since it was last asked, in ms. Anything under a second is nothing. */
export function slept() {
  const d = Date.now(), w = watch(), gap = d - day, went = w - last; day = d; last = w;
  if (gap - went > 1000 && gap < 864e5) base += gap - went;
  return Math.max(went, gap < 864e5 ? gap : 0);
}
/** The gap between this phone's clock and the master's, from round trips. The quickest trip is trusted most. */
export class Clock {
  list: { rtt: number; off: number; at: number; lo: number; hi: number }[] = []; rough: number | null = null; kept: number | null = null; private since = 0;
  add(t0: number, theirs: number) {
    const t1 = mono(), rtt = t1 - t0;
    if (!(rtt >= 0 && rtt < 5000) || !Number.isFinite(theirs) || t0 < this.since) return;
    this.list.push({ rtt, off: theirs - (t0 + t1) / 2, at: t1, lo: theirs - t1, hi: theirs - t0 });
    if (this.list.length > 12) this.list.shift();
  }
  /** Until the first round trip is back, the time written on any message is close enough. */
  guess(theirs: number) { if (!this.list.length && Number.isFinite(theirs)) this.rough = Math.max(this.rough ?? -Infinity, theirs - mono()); }
  get best() { return this.list.reduce<{ rtt: number; off: number } | null>((a, b) => !a || b.rtt < a.rtt ? b : a, null); }
  /** A reply says the difference is between `lo` and `hi`. The quickest way there and the quickest way back may come from different replies, so together they say more than the best one alone. */
  private get between() { const lo = Math.max(...this.list.map(x => x.lo)), hi = Math.min(...this.list.map(x => x.hi)); return this.list.length && lo <= hi ? (lo + hi) / 2 : this.best?.off; }
  get off() { return this.kept ?? this.between ?? this.rough ?? 0; }
  /** About how far out this phone's idea of the room's time may be, in ms: a steady line leaves little doubt even when it's slow, an uneven one leaves more, and so do few replies. The phone that runs the room is never out. */
  get err() { if (this.kept !== null) return 0; const r = this.list.map(x => x.rtt).sort((a, b) => a - b); return r.length < 3 ? 150 : 3 + r[0] * .02 + (r[r.length >> 1] - r[0]) / Math.min(8, r.length); }
  get rtt() { return this.list.at(-1)?.rtt ?? 0; }
  /** The phone that runs the room stops comparing: from then on its time is the room's time. */
  keep() { this.kept = this.off; }
  /** Measures afresh, as when a phone comes back. A question already on its way then is not counted: it may have gone by the old line and come back by the new one. */
  again() { this.list = []; this.kept = null; this.since = mono(); }
}
