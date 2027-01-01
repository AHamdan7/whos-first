import { records } from '../rules/results.js';
import { cloud } from './cloud';
import { tidy } from './derive';
import { me } from './me';
import { pics } from './pics';
import type { Session } from './session';
import { store } from './store';
import { portrait } from '../ui/portraits';

// What a phone keeps from game nights: the scores, the titles it won, and what everybody looks like. And the family key, which goes round the room.
export type Title = { night: string; t: number; title: [string, string] };
type Look = { ph?: string; av: number };
const BOT = 'bot-', AGAIN = 4000;

/** The last picture seen of someone, by name: for the rankings, where nobody is connected. */
export const lookOf = (name: string, av?: number): { name: string; av?: number; ph?: string } => {
  const my = me(), l = tidy(name) === tidy(cloud.user?.name ?? my.name) ? my : store.get<Record<string, Look>>('faces')?.[tidy(name)];
  return { name, av: l?.av ?? cloud.known.find(p => tidy(p.name) === tidy(name) && portrait(p.av))?.av ?? av, ...(l?.ph ? { ph: l.ph } : {}) };
};
export const titles = () => store.get<Title[]>('titles') ?? [];

export function family(s: Session) {
  let scores = '', faces = '', end = '', wait: any = null;
  const look = () => {
    const S = s.S; if (!S || !s.joined || s.mode === 'demo' || !s.mode) return;
    // The key: whoever has it gives it to the room, and everyone in the room keeps it. That's how a new phone gets it without the family link.
    if (s.room) { if (cloud.fam && s.room.fam !== cloud.fam) { s.room.fam = cloud.fam; s.room.touch(); } else if (!cloud.fam) cloud.heard(s.room.fam); }
    else if (S.fam) cloud.heard(S.fam);
    else if (cloud.fam && !wait) { s.giveFam(cloud.fam); wait = setTimeout(() => { wait = null; look(); }, AGAIN); }
    // A finished game: remembered here, and saved for the family by every phone that can. The same game saved twice counts once.
    const n = `${S.nightId} ${S.night.length} ${cloud.fam === S.fam && !!S.fam}`;
    if (n !== scores) { scores = n; const ours = s.isMaster || !!S.fam && S.fam === cloud.fam; cloud.keep(records({ ...S, players: S.players.filter(p => !p.id.startsWith(BOT)) }, false), ours); }
    if (S.phase === 'final' && S.titles?.[s.me] && end !== S.nightId) { end = S.nightId; store.set('titles', [...titles().filter(x => x.night !== S.nightId), { night: S.nightId, t: S.started, title: S.titles[s.me] }].slice(-60)); }
    // Faces. A photo someone took away, or changed, goes from this phone too.
    const f = S.players.map(p => p.id + p.name + p.av + (p.ph ?? '')).join(); if (f === faces) return; faces = f;
    const all = store.get<Record<string, Look>>('faces') ?? {}, had = JSON.stringify(all), now = new Set(S.players.map(p => p.ph).filter(Boolean));
    for (const p of S.players) if (p.id !== s.me && !p.id.startsWith(BOT)) { const k = tidy(p.name), old = all[k]?.ph; if (old && old !== p.ph && !now.has(old)) pics.drop(old); delete all[k]; all[k] = { av: p.av, ...(p.ph ? { ph: p.ph } : {}) }; }
    const keep = Object.entries(all).slice(-60), next = Object.fromEntries(keep); for (const [k, l] of Object.entries(all)) if (!(k in next) && l.ph) pics.drop(l.ph);
    if (JSON.stringify(next) !== had) store.set('faces', next);
  };
  s.onFam = f => { if (cloud.heard(f)) look(); }; s.hear(look); cloud.hear(look);
}
