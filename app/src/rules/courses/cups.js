// Ninety seconds, ten glasses of lemonade, and as many throws as you like. A shot is worth what it added: nothing, or a glass, more for several in a row, twice that off the table, and what's left of the clock when the last one goes.
/** Three in a row, and it's as good as it gets. */ export const HOT = 3;
const ROW = [10, 15, 20];
export const course = {
  id: 'cups', secs: 90, shots: null, max: 5000, cap: 50, mins: 2, HOT,
  /** Which glasses have mint and which have lemon. The hand is never seeded: two people's throws are their own. */ seed: rnd => Math.floor(rnd() * 1e6),
  /** `run`: how many in a row before it. `bounced`: off the table first. `left`: whole seconds left, if that was the last of the ten. */
  worth: (run, bounced, left) => ROW[Math.min(2, run)] * (bounced ? 2 : 1) + (left ? left * 5 : 0),
  add: list => list.reduce((a, b) => a + b, 0), show: sc => sc,
  shot: (rnd, n) => rnd() < .55 ? [10, 15, 20, 30][Math.floor(rnd() * 4)] : 10,
  titles: { cups: ['Steady hand', 'اليد الثابتة'] },
};
