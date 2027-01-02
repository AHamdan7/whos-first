import { records } from '../rules/results.js';
import { cloud } from './cloud';
import { proofOf, tidy } from './derive';
import { cleanCard, groups, type GroupCard } from './groups';
import { groupsync } from './groupsync';
import { addHistory, MINE } from './history';
import { me } from './me';
import { pics } from './pics';
import type { Session } from './session';
import { store } from './store';
import { keepTitles } from './titles';
import { vault } from './vault';
import { portrait } from '../ui/portraits';

// What a phone keeps from game nights: the scores, the titles it won, and what everybody looks like. And the family key, which goes round the family's own room.
type Look = { ph?: string; av: number };
const BOT = 'bot-', AGAIN = 4000, TRIES = 5;

/** The last picture seen of someone, by name: for the rankings, where nobody is connected. */
export const lookOf = (name: string, av?: number): { name: string; av?: number; ph?: string } => {
  const my = me(), l = tidy(name) === tidy(cloud.user?.name ?? my.name) ? my : store.get<Record<string, Look>>('faces')?.[tidy(name)];
  return { name, av: l?.av ?? cloud.known.find(p => tidy(p.name) === tidy(name) && portrait(p.av))?.av ?? av, ...(l?.ph ? { ph: l.ph } : {}) };
};
/** Is this the group of the family whose key this phone has? Its card says so, and can prove it. */
export const ours = (g?: GroupCard | null) => !!g?.f && !!cloud.fam && g.f === proofOf(cloud.fam, g.key);

/** Is this evening the family's? In a group's room, only if it's the family's own. With a code only: until the family has made itself a group, and as long as nobody from a group of friends is at the table. Only then may the family's key go round. */
function familys(s: Session) {
  const S = s.S!; if (S.grp) return ours(cleanCard({ ...S.grp, code: s.code, key: s.key })); const here = new Set(S.players.map(p => p.id).filter(id => id !== s.me));
  return !groups().some(g => g.f || g.kind === 'friends' && g.people.some(p => here.has(p.id)));
}

export function family(s: Session) {
  let scores = '', faces = '', wait: any = null, told = 0, tells = '';
  const look = () => {
    const S = s.S; if (!S || !s.joined || s.mode === 'demo' || !s.mode) return;
    // The key: whoever has it gives it to the room, and everyone in the room keeps it. That's how a new phone gets it without the family link.
    const home = familys(s); if (tells !== s.key) { tells = s.key; told = 0; }
    if (s.room) { if (home && cloud.fam && s.room.fam !== cloud.fam) { s.room.fam = cloud.fam; s.room.touch(); } else if (!cloud.fam) cloud.heard(s.room.fam); }
    else if (S.fam) cloud.heard(S.fam);
    else if (home && cloud.fam && !wait && told < TRIES) { told++; s.giveFam(cloud.fam); wait = setTimeout(() => { wait = null; look(); }, AGAIN); }
    // A finished game, in a family that hasn't made itself a group yet: remembered here, and saved for the family by every phone that can. The same game saved twice counts once.
    const n = `${S.nightId} ${S.night.length} ${cloud.fam === S.fam && !!S.fam}`;
    if (n !== scores && !S.grp && home) { scores = n; const ours = s.isMaster || !!S.fam && S.fam === cloud.fam; cloud.keep(records({ ...S, players: S.players.filter(p => !p.id.startsWith(BOT)) }, false), ours); }
    // Faces. A photo someone took away, or changed, goes from this phone too.
    const f = S.players.map(p => p.id + p.name + p.av + (p.ph ?? '')).join(); if (f === faces) return; faces = f;
    const all = store.get<Record<string, Look>>('faces') ?? {}, had = JSON.stringify(all), now = new Set(S.players.map(p => p.ph).filter(Boolean));
    for (const p of S.players) if (p.id !== s.me && !p.id.startsWith(BOT)) { const k = tidy(p.name), old = all[k]?.ph; if (old && old !== p.ph && !now.has(old)) pics.drop(old); delete all[k]; all[k] = { av: p.av, ...(p.ph ? { ph: p.ph } : {}) }; }
    const keep = Object.entries(all).slice(-60), next = Object.fromEntries(keep); for (const [k, l] of Object.entries(all)) if (!(k in next) && l.ph) pics.drop(l.ph);
    if (JSON.stringify(next) !== had) store.set('faces', next);
  };
  s.onFam = f => { if (cloud.heard(f)) look(); };
  // Every game that counts for a group goes to that group (vault.ts makes the safe copies). One that counts for none, with a family group on this phone, is still mine.
  groupsync(s, c => { if (s.S?.grp || familys(s)) return; const has = new Set(c.of.flatMap(x => x.list.map(y => y.id))); addHistory(MINE, c.all.filter(x => !has.has(x.id))); });
  keepTitles(s); s.hear(look); cloud.hear(look); vault.start();
}
