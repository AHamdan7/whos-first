import { View } from 'react-native';
import { useSession } from '../net';
import { changeGroup } from '../net/groupsync';
import { grouped, people, records } from '../rules/results.js';
import { Board, Card, Icon, Row, Say, space, toast } from '../ui';
import { useT } from '../words';
import { KeepIt } from './street/KeepIt';
import * as words from './street/words';

/** The houses tonight, once two of them have scored. Each game gives a house the average of whoever played for it, so a small one has the same chance. */
export function HousesTonight() {
  const s = useSession(), S = s.S!, { t } = useT(words); if (!S.grp) return null; const of = (people(grouped(records(S, true), 'place')) as { k: string; n: string; pts: number }[]).filter(x => x.pts > 0); if (!S.teams || of.length < 2) return null;
  return <View style={{ gap: space.small }}><Say kind="h2">{t('s.tonight')}</Say><Board of={of.map(x => ({ p: { id: x.k, name: x.n }, pts: Math.round(x.pts) }))} /><Say kind="meta" tone="mut">{t('s.avg')}</Say></View>;
}
/** That the evening is kept, or the offer to keep it. */
export function Saved() {
  const s = useSession(), g = s.S?.grp, { t } = useT(words); if (!g || s.S!.test) return null;
  return g.kind === 'tonight' ? <KeepIt save={name => { changeGroup(s, s.key, { name, kind: 'friends' }); toast(t('kept'), 'tick'); }} /> : <Card rows><Row start={<Icon name="tick" tone="acc" />} title={t('s.saved', { group: g.name })} /></Card>;
}
