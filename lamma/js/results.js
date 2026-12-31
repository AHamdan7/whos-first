// Turns finished games into profiles and rankings. Pure sums, no page access.
import { teamName } from './teams.js';

export const same = n => String(n).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();

// Games from a test run are left out.
// One record per finished game: who took part, their points and who won. Anyone who sat out simply isn't in it.
export function records(S, all) {
  return S.night.map((g, i) => g.x && !all ? { p: [] } : ({ id: `${S.nightId}-${i}`, night: S.nightId, t: g.t ?? S.started, game: g.id, cap: g.cap ?? 100,
    p: S.players.filter(p => (g.in ?? Object.keys(g.gain)).includes(p.id)).map(p => ({ n: p.name, av: p.av, s: g.gain[p.id] ?? 0, ...(g.win.includes(p.id) ? { w: 1 } : {}), ...(g.tm?.[p.id] ? { tm: g.tm[p.id] } : {}) })) })).filter(g => g.p.length);
}
export const merge = (...lists) => [...new Map(lists.flat().filter(g => g?.id && Array.isArray(g.p)).map(g => [g.id, g])).values()].sort((a, b) => a.t - b.t);
// The same games seen by team ("London 2") or by place (all of London). A side scores the average of its members who played,
// so big and small teams compete fairly and a missing player costs nothing.
export function grouped(games, how) {
  return games.map(g => {
    const m = new Map();
    for (const p of g.p) if (p.tm) { const n = how === 'place' ? p.tm[0] : teamName(...p.tm), k = same(n); m.has(k) ? m.get(k).who.push(p) : m.set(k, { n, who: [p] }); }
    const rows = [...m.values()].map(({ n, who }) => ({ n, av: who[0].av, who: who.map(p => ({ n: p.n, av: p.av })), s: Math.round(who.reduce((a, p) => a + p.s, 0) / who.length * 10) / 10 })), top = Math.max(0, ...rows.map(r => r.s));
    return { ...g, p: rows.map(r => rows.length > 1 && top > 0 && r.s === top ? { ...r, w: 1 } : r) };
  }).filter(g => g.p.length);
}
// Only the leaders are ever listed, so nobody is shown at the bottom. Each person sees their own place.
export const shown = n => n > 7 ? 5 : Math.min(3, Math.max(1, n - 1));
export const leaders = list => { const n = shown(list.length), last = list[n - 1]?.place ?? 0; return list.filter(r => r.place <= last); };     // ties are listed together
export const MIN = 3;       // games needed before a points-per-game average counts

// A mini game is worth up to 50 and counts as half a game, so playing minis never drags an average down.
export function people(games, { when = 'all', game = 'all' } = {}) {
  const last = games.at(-1)?.night, m = new Map();
  for (const g of games) {
    if (when === 'last' && g.night !== last || game !== 'all' && g.game !== game) continue;
    for (const p of g.p) {
      const k = same(p.n), r = m.get(k) ?? { k, n: p.n, av: p.av, pts: 0, played: 0, w: 0, wins: 0, best: {} };
      r.n = p.n; r.av = p.av; r.who = p.who; r.pts += p.s; r.played++; r.w += g.cap / 100; r.wins += p.w ? 1 : 0;
      const b = r.best[g.game] ??= { played: 0, wins: 0, top: 0 }; b.played++; b.wins += p.w ? 1 : 0; b.top = Math.max(b.top, p.s);
      m.set(k, r);
    }
  }
  return [...m.values()].map(r => ({ ...r, avg: r.w ? Math.round(r.pts / r.w * 10) / 10 : 0 }));
}
export function ranking(games, by = 'avg', f = {}) {
  const need = by === 'avg' && (f.when ?? 'all') === 'all' && (f.game ?? 'all') === 'all' ? MIN : 1;
  const list = people(games, f).filter(r => r.played >= need && r[by] > 0).sort((a, b) => b[by] - a[by] || b.pts - a.pts);
  return list.map(r => ({ ...r, place: list.findIndex(x => x[by] === r[by]) + 1 }));
}
