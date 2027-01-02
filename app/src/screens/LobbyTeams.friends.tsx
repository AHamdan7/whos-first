import { useSession } from '../net';
import { changeGroup } from '../net/family.friends';
import { toast } from '../ui';
import { useT } from '../words';
import { Edit } from './street/Edit';
import * as words from './street/words';

/** In place of teams: the houses on the street. */
export function LobbyTeams({ done }: { done?(): void }) {
  const s = useSession(), { t } = useT(words), g = s.S?.grp; if (!g) return null;
  return <Edit g={g} save={part => { changeGroup(s, s.key, part); toast(t('e.saved'), 'tick'); done?.(); }} />;
}
