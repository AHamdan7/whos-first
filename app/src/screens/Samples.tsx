import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar, Btn, Card, CardBack, CardFront, Face, LoungePicker, Mark, Name, Now, RoomPicture, Round, Row, Say, Screen, size, space, toast, TopBar, useTheme, Way, type Person } from '../ui';
import { useT } from '../words';
import * as words from './gallery.words';

/** Made-up people. One has a name as long as names may be, one writes in Arabic, and two have no picture. */
export const PEOPLE: (Person & { id: string })[] = [
  { id: 'a', name: 'Yara', av: 201 }, { id: 'b', name: 'Karim', av: 203 }, { id: 'c', name: 'سلمى', av: 204 }, { id: 'd', name: 'Abdulrahman Aziz', av: 200 },
  { id: 'e', name: 'Farah', av: 202 }, { id: 'f', name: 'Omar' }, { id: 'g', name: 'Noor', av: 205 }, { id: 'h', name: 'زياد' },
];
export type Sample = 'home' | 'wait' | 'game' | 'lounge';

// Rough versions of four screens, to see the pieces together. Tasks 05, 06, 07 and 10 build the real ones.
export function SampleScreen({ k, back }: { k: Sample; back(): void }) { return k === 'home' ? <Home back={back} /> : k === 'wait' ? <Wait back={back} /> : k === 'game' ? <Game back={back} /> : <Lounge back={back} />; }

function Home({ back }: { back(): void }) {
  const { t } = useT(words), { color: c } = useTheme(), { height } = useWindowDimensions(), low = height < 700;
  return (
    <Screen behind={<View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: low ? height * .42 : Math.min(470, height * .56) }}><RoomPicture what="room" /></View>} bar={<BottomBar at="play" go={back} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Mark size={30} c={c} /><Name height={20} c={c} /><View style={{ flex: 1 }} /><Face p={PEOPLE[0]} size={40} named /></View>
      <View style={{ flex: 1, minHeight: low ? 110 : 200 }} />
      <View style={{ gap: space.gap }}>
        <View style={{ gap: 2 }}><Say tone="mut">{t('hello', { name: 'Yara' })}</Say><Say kind="hero">{t('who')}</Say></View>
        <Btn icon="plus">{t('start')}</Btn><Btn kind="quiet" icon="key">{t('join')}</Btn>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingTop: 4 }}><Face p={PEOPLE[2]} size={36} /><Say tone="mut" style={{ flex: 1 }}>{t('last', { name: 'سلمى', n: '1,240' })}</Say></View>
      </View>
    </Screen>
  );
}

function Wait({ back }: { back(): void }) {
  const { t } = useT(words), city = ['city1', 'city2', 'city3'] as const;
  return (
    <Screen glow foot={<Btn>{t('begin')}</Btn>}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap-reverse', alignItems: 'flex-end', gap: space.small }}>
        <View><Say kind="meta" tone="mut">{t('yours')}</Say><Say kind="code" num>482 915</Say></View>
        <View style={{ flexDirection: 'row', gap: space.small, marginStart: 'auto', alignSelf: 'flex-end' }}><Round icon="share" label={t('share')} onPress={() => toast(t('said'), 'tick')} /><Round icon="x" label={t('leave')} onPress={back} /></View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.mid }}>
        {PEOPLE.map((p, i) => <View key={p.id} style={{ width: '25%', alignItems: 'center', gap: 6, paddingHorizontal: 2 }}><Face p={p} size={56} ring={i === 0 ? 'ring' : undefined} away={i === 4} badge={i === 1 ? 'crown' : undefined} /><View style={{ alignSelf: 'stretch' }}><Say bold center lines={1}>{p.name}</Say><Say kind="meta" tone="mut" center lines={1}>{t(city[i % 3])}</Say></View></View>)}
      </View>
      <View style={{ gap: space.gap }}>
        <Say kind="h2">{t('tonight')}</Say>
        <Card rows><Row title={t('g1')} sub={t('g1s')} more onPress={() => {}} /><Row title={t('g2')} sub={t('g2s')} more onPress={() => {}} /><Row title={t('g3')} sub={t('g3s')} more onPress={() => {}} /></Card>
      </View>
    </Screen>
  );
}

const HAND = [[0, '3'], [2, '7'], [3, '+2'], [1, 'rev'], [3, '9']] as [0 | 1 | 2 | 3, string][];
function Game({ back }: { back(): void }) {
  const { t } = useT(words), { color: c } = useTheme(), { bottom } = useSafeAreaInsets(), [clock] = useState(() => ({ end: Date.now() + 16000, dur: 20000 })), [box, setBox] = useState({ w: 0, h: 0 });
  const low = box.h < 330, d = low ? 34 : 48;       // a small phone: smaller faces, no names
  const seat = (k: number) => { const a = (90 + k * 60) * Math.PI / 180; return { left: box.w / 2 + (box.w / 2 - 42) * Math.cos(a) - 40, top: box.h / 2 + (box.h / 2 - (low ? 18 : 48)) * Math.sin(a) - (low ? 17 : 42) }; };
  return (
    <Screen tone="room" behind={<RoomPicture what="table" />}>
      <Card style={{ padding: space.gap, gap: space.small }}><TopBar game={t('g1')} round={2} of={3} clock={clock} onLeave={back} onMenu={() => {}} /><Now state="do">{t('now.card')}</Now></Card>
      <Way scene style={{ flex: 1 }} onLayout={e => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {box.w > 0 && [1, 2, 3, 4, 5].map(k => (
          <View key={k} style={{ position: 'absolute', ...seat(k), width: 80, alignItems: 'center', gap: 3 }}>
            <Face p={PEOPLE[k]} size={d} ring={k === 1 ? 'ring' : undefined} away={k === 4} />
            {!low && <View style={{ backgroundColor: c.surf, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, maxWidth: 80 }}><Say kind="meta" lines={1} center>{PEOPLE[k].name}</Say></View>}
          </View>))}
        <View style={{ position: 'absolute', top: box.h / 2 - (low ? 35 : 62), left: box.w / 2 - (low ? 52 : 78), flexDirection: 'row', gap: space.small }}><CardBack width={low ? 48 : 74} /><CardFront sign={3} v="4" width={low ? 48 : 74} /></View>
      </Way>
      <Way scene style={{ flexDirection: 'row', justifyContent: 'center', height: 100 + Math.max(0, bottom - 20) }}>{HAND.map(([n, v], i) => <View key={i} style={{ marginHorizontal: -7, transform: [{ rotate: `${(i - 2) * 6}deg` }, { translateY: Math.abs(i - 2) * 5 - (i === 2 ? 14 : 0) }] }}><CardFront sign={n} v={v} width={size.hurry + 22} /></View>)}</Way>
    </Screen>
  );
}

const Lounge = ({ back }: { back(): void }) => <Screen title={useT().t('lounge')} onBack={back}><LoungePicker /></Screen>;
