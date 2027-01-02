import { useEffect, useState } from 'react';
import { session, useSession } from '../../net';
import { change, choose, cleanCard, groupOf, meet, type Group } from '../../net/groups';
import { me } from '../../net/me';
import type { Player } from '../../net/types';

/** Who's in a group's room right now. It needs the whole connection, so it comes a moment after the first page. */
export type Now = { by: string; people: Player[] } | null;
// Looking in from the first screen. Going from there into the room keeps the same line open, so it takes no time at all.
const QUIET = 20; let going: ReturnType<typeof setTimeout> | undefined;
/** The line stays: somebody is on their way in. */
export const stay = () => clearTimeout(going);
/** The line goes in a moment, unless the next page wants it. */
export const letGo = () => { going = setTimeout(() => { if (session.looking) session.drop(); }, 500); };
/** The room, if anybody's in it. */
export const there = () => session.S && session.silence < QUIET && session.S.players.some(p => p.on) ? session.S : null;
/** Who's in this group's room, for as long as its street is on the first screen. It draws nothing. */
export function Live({ g, on }: { g: Group; on(x: Now): void }) {
  const s = useSession(), [, tick] = useState(0);
  useEffect(() => {
    stay(); const look = () => { if (s.trouble) s.clear(); if (!s.mode || s.looking && s.key !== g.key) s.look(me(), { code: g.code, key: g.key }); tick(n => n + 1); }; look(); const w = setInterval(look, 4000);
    return () => { clearInterval(w); letGo(); };
  }, [g.key]);
  const S = s.looking && s.key === g.key ? there() : null, all = S?.players.map(p => p.id + p.name + p.av + p.on + p.team).join(), by = s.master?.name ?? '';
  useEffect(() => { on(S ? { by, people: S.players.filter(p => p.on) } : null); if (S?.grp) { const c = cleanCard({ ...S.grp, code: s.code, key: s.key }); if (c && c.t > g.t) meet(c); } }, [all, by]);
  return null;
}
/** Into a group of mine: if somebody's there, sit down with them. If a few seconds go by and nobody answers, the evening starts here. */
export function useGoIn(key: string | null) {
  const s = useSession(), inn = s.joined && !!s.S;
  useEffect(() => {
    if (!key || inn || s.trouble) return;
    const go = () => { if (!s.looking) return; if (there()) return s.sit(me()); if (s.waited > 9000 || s.waited > 3500 && s.lines.up > 0) { const g = groupOf(key)!, h = g.mine; s.openFor(me(), g.fresh && h ? change(g.key, { houses: [...g.houses, h], fresh: undefined })! : g); } };
    go(); const w = setInterval(go, 250); return () => clearInterval(w);
  }, [key, inn, s.trouble]);
}
/** The first step of that: back to the room this phone runs, or a look at who's there. False if the group isn't on this phone. */
export function startGoingIn(key: string) {
  const g = groupOf(key), s = session; if (!g) return false; choose(g.key); const b = s.before;
  if (b?.key === g.key && b.host) s.back(me()); else if (!(s.looking && s.key === g.key)) s.look(me(), { code: g.code, key: g.key }); return true;
}
