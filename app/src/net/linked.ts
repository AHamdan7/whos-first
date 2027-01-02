import { choose, groupOf, meet, readCard } from './groups';
import { readInvite } from './invite';
import { known } from './me';

/** Is this address the link of a group we're in already? Then it goes on the first screen, which says who's there tonight, and nobody is asked anything twice. */
export function linked(address: string): boolean {
  const g = groupOf(readInvite(address)?.key); if (!g || !known() || g.houses.length && !g.mine) return false;
  const card = readCard(address); if (card) meet(card); choose(g.key); return true;
}
