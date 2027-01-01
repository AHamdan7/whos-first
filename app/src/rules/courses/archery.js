// Six arrows: two at each of three distances. The wind is different for every arrow, and the same for everyone.
// The wind, from -9 (to the left) to 9: the least and the most for each arrow. Hardly any for the first, and less for the furthest two, where it has longer to push.
const MIN = [0, 5, 3, 4, 2, 3], MAX = [2, 9, 8, 9, 5, 5], wind = (rnd, i) => { const v = MIN[i] + Math.floor(rnd() * (MAX[i] - MIN[i] + 1)); return rnd() < .5 ? -v : v; };
export const course = {
  /** How far away the target is, in metres: two arrows at each. */ far: [18, 30, 46],
  id: 'archery', secs: 150, shots: 6, max: 606, cap: 50, mins: 3,
  seed: rnd => ({ w: [0, 1, 2, 3, 4, 5].map(i => wind(rnd, i)), s: Math.floor(rnd() * 1e6) }),
  /** A shot is ten times its ring, and one more for the gold centre: so 101 at best. The ones break ties. */
  add: list => list.reduce((a, b) => a + b, 0),
  show: sc => Math.floor(sc / 10),
  shot: (rnd, n) => { const r = Math.max(0, Math.min(10, Math.round(7.4 - Math.floor(n / 2) * .8 + (rnd() + rnd() + rnd() - 1.5) * 4))); return r * 10 + (r === 10 && rnd() < .4 ? 1 : 0); },
  titles: { archery: ['Eagle eye', 'عين النسر'] },
};
