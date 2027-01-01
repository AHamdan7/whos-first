// Seats: some games are for two to four sides, however many people are here. A seat is one side, and a side can be one person or many.
import { shuffle } from './util.js';
import { teamList } from './teams.js';

export const SIDES = [['Red team', 'الفريق الأحمر'], ['Blue team', 'الفريق الأزرق'], ['Green team', 'الفريق الأخضر'], ['Yellow team', 'الفريق الأصفر']];
const least = l => l.reduce((a, b) => b.who.length < a.who.length ? b : a);
const join = (a, b) => ({ n: `${a.n} + ${b.n}`, who: [...a.who, ...b.who] });

// solo: with four people or fewer, everyone can have a seat of their own. Otherwise every seat needs at least two.
export function seatUp({ players, places, teamsOn }, { solo = false, want = 0, mix = false, each = false, bots = null, pc = false, most = 99 } = {}, rnd = Math.random) {
  const on = players.filter(p => p.on), done = l => shuffle(l, rnd).map(({ n, who }) => { return lead({ n, who: shuffle(who, rnd) }); }), lead = x => ({ ...x, cap: x.who[0], giver: x.who[0] });
  // each: everyone for themselves, and the computer fills extra seats. Anyone on their own always gets somebody to play against.
  if (each || pc && on.length < 2) {
    const n = Math.max(0, Math.min(most - on.length, on.length < 2 ? Math.max(1, bots ?? 3) : bots ?? 0));
    return shuffle([...on.map(p => ({ n: p.name, who: [p.id] })), ...Array.from({ length: n }, (_, i) => ({ n: [`Robot ${i + 1}`, `روبوت ${i + 1}`], who: [] }))], rnd).map(lead);
  }
  if (teamsOn && places.length && !mix) {
    let l = teamList(places).map(x => ({ n: x.name, c: x.c, who: on.filter(p => p.team === x.id).map(p => p.id) })).filter(x => x.who.length);
    if (l.length > 4) l = [...new Set(l.map(x => x.c))].map(c => ({ n: c, who: l.filter(x => x.c === c).flatMap(x => x.who) }));       // London 1, 2 and 3 play together as London
    const two = () => { const a = least(l), b = least(l.filter(x => x !== a)); l = [...l.filter(x => x !== a && x !== b), join(a, b)]; };
    while (l.length > 4) two();
    for (const p of on) if (l.length && !l.some(x => x.who.includes(p.id))) least(l).who.push(p.id);
    while (!solo && l.length > 2 && least(l).who.length < 2) two();
    if (l.length > 1 && (solo || least(l).who.length > 1)) return done(l);
  }
  const ids = shuffle(on.map(p => p.id), rnd), n = ids.length;
  if (solo && n <= 4 && !want) return done(ids.map(id => ({ n: players.find(p => p.id === id).name, who: [id] })));
  const k = Math.max(1, Math.min(4, Math.floor(n / 2), want || (solo ? 4 : n > 11 ? 3 : 2)));
  return Array.from({ length: k }, (_, i) => lead({ n: SIDES[i], who: ids.filter((_, j) => j % k === i) }));
}
// Who may make the side's move: anyone in it, or only its captain (anyone again if the captain's phone is away).
export const boss = (G, s, id, env) => G.who !== 'cap' || G.seats[s].cap === id || !env.on.includes(G.seats[s].cap);
export const seatOf = (seats, id) => (seats ?? []).findIndex(s => s.who.includes(id));
export const lateSeat = (seats, id) => { if (seats?.length && seatOf(seats, id) < 0) least(seats).who.push(id); };
export function dropSeat(seats, id) { for (const s of seats ?? []) { s.who = s.who.filter(x => x !== id); if (s.cap === id) s.cap = s.who[0]; if (s.giver === id) s.giver = s.who[0]; } }
