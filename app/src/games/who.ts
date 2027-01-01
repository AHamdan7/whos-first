import type { Player, RoomState } from '../net/types';
import { useT } from '../words';

/** Who we're still waiting for, and the words for it: "Waiting for Yara", or "Waiting for 4 more". */
export function useWho(S: RoomState, me: string) {
  const { t } = useT(), g = S.g!, waiting = S.players.filter((p: Player) => p.on && !g.sit.includes(p.id) && !g.got.includes(p.id)), n = waiting.length;
  return { waiting, line: n === 0 ? t('now.ready') : n === 1 && waiting[0].id !== me ? t('now.wait', { name: waiting[0].name }) : t('now.waitN', { n }), name: (id?: string | null) => S.players.find(p => p.id === id)?.name ?? '', who: (id?: string | null) => S.players.find(p => p.id === id) };
}
