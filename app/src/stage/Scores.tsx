import { ScrollView, View } from 'react-native';
import { Face, Icon, radius, Say, space, useTheme, type Person } from '../ui';
import { Keys } from '../ui/moves';
import { useT } from '../words';
import * as words from './words';

export type Line = { p: Person & { id: string }; sc: number; /** The score as it's written. */ show: string; n: number; done: boolean; place: number; /** How good it is, where the score alone doesn't say. */ worth?: number; /** How far they are: this one, of so many. */ at?: number[] };
/** Everyone in order. Those who haven't shot yet come last. */
export function inOrder(all: Omit<Line, 'place'>[], lower: boolean): Line[] {
  const worth = (x: Omit<Line, 'place'>) => !x.n ? -1e9 : x.worth !== undefined ? x.worth : lower ? -x.sc + x.n * 1e-6 : x.sc, l = [...all].sort((a, b) => worth(b) - worth(a) || b.n - a.n);
  return l.map(x => ({ ...x, place: 1 + l.filter(o => worth(o) > worth(x)).length }));
}
/** The top three and you, as small faces over the scene, while you play. */
export function LiveScores({ of, me }: { of: Line[]; me: string }) {
  const { color: c } = useTheme(), { t } = useT(words), three = of.slice(0, 3), mine = of.find(x => x.p.id === me), l = mine && !three.includes(mine) ? [...three, mine] : three; if (of.length < 2) return null;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${t('live')}: ${l.map(x => `${x.p.id === me ? t('you') : x.p.name} ${x.show}`).join(', ')}`} testID="live" style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
      {l.map(x => <View key={x.p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 3, paddingStart: 3, paddingEnd: 10, borderRadius: 20, backgroundColor: c.surf + 'D9', borderWidth: 1, borderColor: x.p.id === me ? c.ring : c.line }}>
        <Face p={x.p} size={26} /><Keys again={x.show} frames={[{ scale: 1.25 }, {}]} ms={260}><Say kind="body" bold num most={1.15}>{x.n ? x.show : '–'}</Say></Keys></View>)}
    </View>
  );
}
/** Everybody, once you've finished or if you're watching: how far each of them is, and their score. */
export function Standings({ of, me, shots }: { of: Line[]; me?: string; shots: number | null }) {
  const { color: c } = useTheme(), { t } = useT(words);
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: space.small }}>
      <View testID="standings" style={{ borderRadius: radius.panel, backgroundColor: c.surf + 'F0', borderWidth: 1, borderColor: c.line, paddingVertical: 6, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        {of.map((x, i) => <View key={x.p.id} accessible style={{ flexDirection: 'row', alignItems: 'center', gap: space.small, minHeight: 48, paddingHorizontal: space.near, borderTopWidth: i ? 1 : 0, borderColor: c.line, backgroundColor: x.p.id === me ? c.surf2 : undefined }}>
          <View style={{ width: 24, alignItems: 'center' }}>{x.n > 0 && x.place <= 3 ? <Say bold num tone="acc" most={1.2}>{String(x.place)}</Say> : null}</View>
          <Face p={x.p} size={34} ring={x.p.id === me ? 'ring' : undefined} />
          <View style={{ flex: 1 }}><Say bold lines={1}>{x.p.name}</Say><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>{x.done && <Icon name="tick" size={14} tone="ok" />}<Say kind="meta" tone="mut" num lines={1}>{x.done ? t('in') : !x.n ? t('yet') : x.at ? t('shots', { n: x.at[0], of: x.at[1] }) : shots ? t('shots', { n: x.n, of: shots }) : ' '}</Say></View></View>
          <Keys again={x.show} frames={[{ scale: 1.3 }, {}]} ms={300}><Say kind="h3" num>{x.n ? x.show : '–'}</Say></Keys>
        </View>)}
      </View>
    </ScrollView>
  );
}
