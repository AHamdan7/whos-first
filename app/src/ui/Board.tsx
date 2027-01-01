import { View } from 'react-native';
import { useT } from '../words';
import { Card } from './Card';
import { useClimb } from './climb';
import { Face, type Person } from './Face';
import { grouped, places } from './places';
import { Say } from './Say';
import { space, useTheme } from './theme';

/** The top three, then you. Nobody is ever shown as last: your own row has no place on it if you're further down. Pass everyone; it picks. */
export function Board({ of, me, climb }: { of: { p: Person & { id: string }; pts: number }[]; me?: string; /** The points count up from 0. */ climb?: boolean }) {
  const { top, me: mine } = places(of.map(x => ({ ...x, id: x.p.id })), me);
  return <Card rows>{[...top.map(x => <Line key={x.id} p={x.p} pts={x.pts} place={x.place} me={x.id === me} climb={climb} />), ...(mine ? [<Line key="me" p={mine.p} pts={mine.pts} me climb={climb} />] : [])]}</Card>;
}
function Line({ p, pts, place, me, climb }: { p: Person; pts: number; place?: number; me?: boolean; climb?: boolean }) {
  const shown = useClimb(pts, climb ? 0 : pts, 800, 200), { color: c } = useTheme(), { t } = useT(), first = place === 1;
  return (
    <View accessible accessibilityLabel={[place && t('place', { n: place }), me ? t('you') : p.name, t('points', { n: pts })].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: 16, paddingVertical: first ? 12 : 9 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: first ? c.cta : place ? c.surf2 : undefined }}>{place ? <Say bold num tone={first ? 'ctai' : 'ink'}>{place}</Say> : null}</View>
      <Face p={p} size={first ? 48 : 38} ring={me ? 'ring' : undefined} />
      <View style={{ flex: 1 }}><Say kind="h3" lines={2} most={1.3}>{p.name}</Say>{me && <Say kind="meta" tone="mut">{t('you')}</Say>}</View>
      <Say kind={first ? 'h2' : 'h3'} num most={1.2}>{grouped(shown)}</Say>
    </View>
  );
}
