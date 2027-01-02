import type { Group } from '../../net/groups';
import { same } from '../../net/groups';
import type { Player } from '../../net/types';
import { placeKey } from '../../rules/teams.js';
import type { AtWindow } from './Street';

/** Who stands at which window: everyone the group knows, with a light for whoever is in tonight. `me` is at a window too. */
export function atWindows(g: Group, here: Player[] = [], houses = g.houses, me?: { id: string; name: string; av: number; ph?: string }): AtWindow[] {
  const low = (s: string) => s.toLowerCase().trim(), out: AtWindow[] = here.map(p => ({ id: p.id, name: p.name, av: p.av, ph: p.ph, on: p.on, h: houses.find(h => placeKey(h) + '|1' === p.team) ?? g.people.find(x => x.id === p.id || low(x.name) === low(p.name))?.h }));
  const add = (p: { id: string; name: string; av: number; ph?: string; h?: string }) => { if (p.name && !out.some(o => o.id === p.id || low(o.name) === low(p.name))) out.push({ id: p.id, name: p.name, av: p.av, ph: p.ph, h: p.h, on: false }); };
  if (me) add({ ...me, h: g.mine }); g.people.forEach(add); return out;
}
/** People whose house isn't on the street, or who haven't said. */
export const outside = (of: AtWindow[], houses: string[]) => houses.length ? of.filter(p => p.on && !houses.some(h => same(h, p.h))) : [];
