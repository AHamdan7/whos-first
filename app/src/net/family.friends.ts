import { records } from '../rules/results.js';
import { placeKey } from '../rules/teams.js';
import { tidy } from './derive';
import { cardOf, change, choose, cleanCard, current, groupOf, idOf, meet, same, together, type GroupCard, type Neighbour } from './groups';
import { addHistory, historyOf } from './history';
import { me } from './me';
import { pics } from './pics';
import type { Session } from './session';
import { store } from './store';
import type { RoomState } from './types';

// In place of family.ts in the friends' Layali: what a phone keeps from an evening with a group. There are no accounts here. Each phone in a group keeps its
// people and its games, and when phones meet in the room they tell each other what they missed, so a new phone, or one that lost everything, has it all a moment later.
//   have   to the master: which games I know, who I know, and the group's card if I changed it
//   give   games, twelve at a time · want: games I'd like · who: people · done: we know the same now
export type Title = { night: string; t: number; title: [string, string] };
const BOT = 'bot-', CHUNK = 12, SOON = 1200, LATER = 30000;
const shown = (S: RoomState, p: { team?: string }) => S.teams?.find(x => placeKey(x.c) + '|1' === p.team)?.c;

/** The last picture seen of someone in this group, by name. */
export const lookOf = (name: string, av?: number): { name: string; av?: number; ph?: string } => {
  const my = me(), l = tidy(name) === tidy(my.name) ? my : current()?.people.find(p => tidy(p.name) === tidy(name)); return { name, av: l?.av ?? av, ...(l?.ph ? { ph: l.ph } : {}) };
};
export const titles = () => store.get<Title[]>('titles') ?? [];

/** Changes the group for everyone in the room, or for this phone until it next meets the others. */
export function changeGroup(s: Session, key: string, part: Partial<GroupCard> & { mine?: string }) {
  const g = change(key, part); if (!g || s.key !== key || !s.S || s.looking) return g;
  s.room ? setRoom(s, g) : s.more({ card: cardOf(g) }); return g;
}
/** The room's own copy of the card, and its houses as teams. */
function setRoom(s: Session, card: GroupCard) { const r = s.room; r.grp = cardOf(card); r.setTeams(card.houses.length > 0, card.houses.map(c => ({ c, k: 1 }))); }

export function family(s: Session) {
  let scores = '', seen = '', end = '', card = '', next = 0, room = '', asked = '', timer: any = null;
  const gone = () => { const S = s.S; return !S?.grp || !s.joined || s.mode === 'demo' || !s.mode; };
  const ask = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => { if (gone() || s.room) return; const g = groupOf(s.key); if (g) s.more({ have: historyOf(idOf(g)).map(x => x.id).slice(-600), who: g.people, ...(g.t > (s.S!.grp!.t ?? 0) ? { card: cardOf(g) } : {}) }); ask(LATER); }, ms); };
  const look = () => {
    if (gone()) { if (!s.mode) { room = ''; clearTimeout(timer); } return; } const S = s.S!, c = cleanCard({ ...S.grp, code: s.code, key: s.key }); if (!c) return;
    // The group itself. Someone who came with only the six digits is in it from now on.
    const k = `${c.key} ${c.t}`; if (k !== card) { card = k; meet(c, { at: Date.now() }); choose(c.key); }
    if (room !== s.key + S.host) { room = s.key + S.host; if (!s.room) ask(SOON); }
    const g = groupOf(c.key)!, id = idOf(g), my = S.players.find(p => p.id === s.me), home = my && shown(S, my);
    // My house: the one the room has me in, or else the one this phone remembers. A house nobody has written down yet is added to the street.
    if (home && !same(home, g.mine)) meet(c, { mine: home, fresh: undefined });
    else if (my && !home && g.mine) { const want = `${g.mine}@${S.host}@${S.teams?.length ?? 0}`; if (asked !== want && S.phase !== 'game') { asked = want; const has = S.teams?.find(x => same(x.c, g.mine)); if (has) { const team = placeKey(has.c) + '|1'; s.room ? s.room.setTeam(s.me, team) : s.act({ team }, 'team'); } else if (g.fresh && !s.room) s.more({ house: g.mine }); else if (!g.fresh && g.houses.length) meet(c, { mine: undefined }); } }
    // A finished game: remembered by every phone that saw it.
    const n = `${S.nightId} ${S.night.length}`; if (n !== scores) { scores = n; addHistory(id, records({ ...S, players: S.players.filter(p => !p.id.startsWith(BOT)) }, false)); }
    if (S.phase === 'final' && S.titles?.[s.me] && end !== S.nightId) { end = S.nightId; store.set('titles', [...titles().filter(x => x.night !== S.nightId), { night: S.nightId, t: S.started, title: S.titles[s.me] }].slice(-60)); }
    // Who's in it. A photo someone took away, or changed, goes from this phone too.
    const f = S.players.map(p => p.id + p.name + p.av + (p.ph ?? '') + (p.team ?? '')).join(); if (f === seen && Date.now() < next) return; seen = f; next = Date.now() + 6e5;
    people(c.key, S.players.filter(p => !p.id.startsWith(BOT)).map(p => ({ id: p.id, name: p.name, av: p.av, ...(p.ph ? { ph: p.ph } : {}), ...(shown(S, p) ? { h: shown(S, p) } : {}), t: Date.now() })));
  };
  const people = (key: string, list: unknown) => {
    const g = groupOf(key); if (!g) return; const now = together(g.people, list); if (JSON.stringify(now) === JSON.stringify(g.people)) return;
    const still = new Set([...now.map(p => p.ph), ...(s.S?.players.map(p => p.ph) ?? []), me().ph]); for (const p of g.people) if (p.ph && !still.has(p.ph)) pics.drop(p.ph);
    meet(g, { people: now as Neighbour[] });
  };
  s.onMore = (m, from) => {
    const g = groupOf(s.key); if (!g || !m || typeof m !== 'object') return; const id = idOf(g);
    if (s.room) {
      if (m.card) { const c = cleanCard({ ...m.card, code: s.code, key: s.key }); if (c && c.t > (s.room.grp?.t ?? 0)) { meet(c); setRoom(s, c); } }
      if (typeof m.house === 'string') { const c = cleanCard({ ...s.room.grp, houses: [...s.room.grp.houses, m.house], t: Date.now() }); if (c && c.houses.length > s.room.grp.houses.length) { meet(c); setRoom(s, c); } }
      if (m.give) addHistory(id, m.give);
      if (Array.isArray(m.have)) {
        people(s.key, m.who); const theirs = new Set(m.have), mine = historyOf(id), had = new Set(mine.map(x => x.id)), lack = mine.filter(x => !theirs.has(x.id)), want = m.have.filter((x: unknown) => typeof x === 'string' && !had.has(x)).slice(-CHUNK), all = groupOf(s.key)!.people;
        s.more({ who: all, ...(lack.length ? { give: lack.slice(-CHUNK) } : {}), ...(want.length ? { want } : {}), ...(lack.length || want.length ? {} : { done: 1 }) }, from);
      }
      return;
    }
    if (m.who) people(s.key, m.who); if (m.give) addHistory(id, m.give);
    if (Array.isArray(m.want)) s.more({ give: historyOf(id).filter(x => m.want.includes(x.id)).slice(0, CHUNK) });
    m.done ? clearTimeout(timer) : ask(SOON);
  };
  s.hear(look);
}
