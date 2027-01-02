import { View } from 'react-native';
import { Face, grouped, Say, space, useTheme } from '../ui';
import { useT } from '../words';
import * as words from './profile.words';
import type { Line, placed } from './standings';

export type Top = ReturnType<typeof placed>[number] & { pts: number; place?: number };
/** First in the middle and largest, second before it, third after. With fewer people, the last one simply has no number. */
export function Podium({ top, unit, face }: { top: Top[]; unit: string; face(l: Line): { name: string; av?: number; ph?: string } }) {
  const { color: c } = useTheme(), { t } = useT(words), order = top.length > 1 ? [top[1], top[0], top[2]].filter(x => !!x) : top;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: space.small, paddingTop: space.small }}>
      {order.map(x => { const first = x === top[0], d = first ? 100 : 72; return (
        <View key={x.id} accessible accessibilityRole="image" accessibilityLabel={[x.place && t('place', { n: x.place }), x.n, `${grouped(Math.round(x.pts))} ${unit}`].filter(Boolean).join(', ')} style={{ flex: first ? 1.25 : 1, maxWidth: 150, alignItems: 'center', gap: 6, paddingBottom: first ? 18 : 0 }}>
          <View style={{ marginBottom: 12 }}>
            <Face p={face(x)} size={d} ring={first ? 'ring' : true} />
            {x.place ? <View style={{ position: 'absolute', bottom: -14, left: d / 2 - 15, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: first ? c.cta : c.surf2, borderWidth: 2, borderColor: c.bg }}><Say bold num tone={first ? 'ctai' : 'ink'} most={1}>{x.place}</Say></View> : null}
          </View>
          <Say kind={!first && Math.max(...x.n.split(' ').map(w => w.length)) > 9 ? 'body' : 'h3'} bold center lines={2} most={1.25}>{x.n}</Say>
          <View style={{ alignItems: 'center' }}><Say kind={first ? 'h1' : 'h2'} num most={1.2}>{grouped(Math.round(x.pts))}</Say><Say kind="meta" tone="mut" center most={1.2}>{unit}</Say></View>
        </View>); })}
    </View>
  );
}
