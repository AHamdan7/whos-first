import { View } from 'react-native';
import { Face, Mark, Say, space, useTheme } from '../ui';
import type { Night } from './share';

/** The picture to send round, as a phone makes it: 360 wide, taken at three times that. In a browser it's drawn in share.web.ts instead. */
export function Poster({ night }: { night: Night }) {
  const { color: c } = useTheme(), two = night.people.length > 8;
  return (
    <View style={{ width: 360, padding: space.group, gap: space.group, backgroundColor: c.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><Mark size={48} c={c} /><View style={{ flex: 1 }}><Say kind="h1" most={1}>{night.title}</Say><Say tone="mut" most={1}>{night.sub}</Say></View></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.gap }}>{night.people.map(({ p, title, place }) => <View key={p.id} style={{ width: two ? '50%' : '100%', flexDirection: 'row', alignItems: 'center', gap: 10 }}><Face p={p} size={two ? 38 : 46} ring={place === 1 ? 'ring' : undefined} /><View style={{ flex: 1 }}><Say kind={two ? 'body' : 'h3'} bold lines={2} most={1}>{title}</Say><Say kind="meta" tone="mut" lines={1} most={1}>{p.name}</Say></View>{place > 0 && !two ? <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: place === 1 ? c.cta : c.surf2, alignItems: 'center', justifyContent: 'center' }}><Say bold num most={1} tone={place === 1 ? 'ctai' : 'ink'}>{place}</Say></View> : null}</View>)}</View>
    </View>
  );
}
