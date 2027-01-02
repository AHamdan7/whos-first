import { tidy } from './derive';
import { current } from './groups';
import { groupsync } from './groupsync';
import { me } from './me';
import type { Session } from './session';
import { keepTitles } from './titles';

// In place of family.ts in the friends' Layali. There are no accounts here: groupsync.ts keeps each group's people and games on the phones in it.
/** The last picture seen of someone in this group, by name. */
export const lookOf = (name: string, av?: number): { name: string; av?: number; ph?: string } => {
  const my = me(), l = tidy(name) === tidy(my.name) ? my : current()?.people.find(p => tidy(p.name) === tidy(name)); return { name, av: l?.av ?? av, ...(l?.ph ? { ph: l.ph } : {}) };
};
export function family(s: Session) { groupsync(s); keepTitles(s); }
