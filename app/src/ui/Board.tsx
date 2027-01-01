import { useWindowDimensions, View } from 'react-native';
import { useT } from '../words';
import { Card } from './Card';
import { useClimb } from './climb';
import { Face, type Person } from './Face';
import { grouped, places } from './places';
import { Say } from './Say';
import { space, useTheme } from './theme';

/** The top three, then you. Nobody is ever shown as last: your own row has no place on it if you're further down. Pass everyone; it picks. */
export function Board({ of, me, climb, plus }: { of: { p: Person & { id: string }; pts: number }[]; me?: string; /** The points count up from 0. */ climb?: boolean; /** What one game gave: "+50". */ plus?: boolean }) {
  const { top, me: mine } = places(of.map(x => ({ ...x, id: x.p.id })), me);
  return <Card rows>{[...top.map(x => <Line key={x.id} p={x.p} pts={x.pts} place={x.place} me={x.id === me} climb={climb} plus={plus} />), ...(mine ? [<Line key="me" p={mine.p} pts={mine.pts} me climb={climb} plus={plus} />] : [])]}</Card>;
}
function Line({ p, pts, place, me, climb, plus }: { p: Person; pts: number; place?: number; me?: boolean; climb?: boolean; plus?: boolean }) {
  const shown = useClimb(pts, climb ? 0 : pts, 800, 200), { color: c } = useTheme(), { t } = useT(), first = place === 1, low = useWindowDimensions().width < 360;       // a small phone: less air, so that a long name keeps to its line
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={[place && t('place', { n: place }), me ? t('you') : p.name, t('points', { n: pts })].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: low ? space.small : space.gap, paddingHorizontal: low ? 12 : 16, paddingVertical: first ? 9 : 7 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: first ? c.cta : place ? c.surf2 : undefined }}>{place ? <Say bold num tone={first ? 'ctai' : 'ink'}>{place}</Say> : null}</View>
      <View style={{ width: low ? 42 : 48, alignItems: 'center' }}><Face p={p} size={first ? low ? 42 : 48 : 38} ring={me ? 'ring' : undefined} /></View>
      <View style={{ flex: 1 }}><Say kind="h3" lines={p.name.trim().includes(' ') ? 2 : 1} most={1.3}>{p.name}</Say>{me && <Say kind="meta" tone="mut">{t('you')}</Say>}</View>
      <Say kind={first ? 'h2' : 'h3'} num most={1.2}>{plus && pts ? `\u2066+${grouped(shown)}\u2069` : grouped(shown)}</Say>
    </View>
  );
}
