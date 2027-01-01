import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useT, type Key } from '../words';
import { CardBack, CardFront } from './CardArt';
import { Seg } from './Pick';
import { Press } from './Press';
import { justParts, loungeKey, useLounge, type Light, type Lounge } from './prefs';
import { RoomPicture, SHAPE } from './RoomPicture';
import { Say } from './Say';
import { radius, space, useTheme } from './theme';
import { BACKS, FRONTS, LOUNGES, TABLES, TONES, WOODS } from './theme/colours.js';
import { colours } from './theme/palette';

const HIGH = 148;
/** Everything in "Your lounge": a live picture, nine ready-made lounges, then table, wood, colour, cards and light. It works at once and only on this phone.
 *  It runs to the edges of a `Screen`. Used by Settings. */
export function LoungePicker() {
  const { t } = useT(), { lounge, light, set, setLight } = useLounge(), { dark, color: c } = useTheme(), [wide, setWide] = useState(0), key = loungeKey(lounge), d = dark ? 1 : 2;
  const line = <K extends keyof Lounge>(part: K, all: object, draw: (k: Lounge[K]) => ReactNode) => (
    <Line title={t(`lounge.${part}`)} now={t(`${part}.${lounge[part]}` as Key)}>
      {(Object.keys(all) as Lounge[K][]).map(k => <Swatch key={k} label={t(`${part}.${k}` as Key)} on={lounge[part] === k} tall={part === 'front' || part === 'back'} onPress={() => set({ [part]: k } as Partial<Lounge>)}>{draw(k)}</Swatch>)}
    </Line>);
  const dot = (colour: string) => <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: colour, borderWidth: 1, borderColor: c.line }} />;
  return (
    <View style={{ gap: space.mid }}>
      <View onLayout={e => setWide(e.nativeEvent.layout.width)} style={{ height: HIGH, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: c.surf2 }}>
        {wide > 0 && <RoomPicture what="room" fade={false} style={{ bottom: undefined, height: wide / SHAPE.room, top: -(wide / SHAPE.room - HIGH) * .66 }} />}
      </View>
      <Line title={t('lounge.ready')} now={key ? t(`ready.${key}` as Key) : t('lounge.own')}>
        {LOUNGES.map(l => { const a = l as unknown as Lounge; return (
          <Swatch key={l.k} label={t(`ready.${l.k}` as Key)} on={key === l.k} oval onPress={() => set(justParts(a))}>
            <View style={{ width: 42, height: 54, borderRadius: 27, borderWidth: 5, borderColor: WOODS[a.wood][1], backgroundColor: TABLES[a.table][d] }} />
            <View style={{ position: 'absolute', end: -6, bottom: -3, width: 17, height: 17, borderRadius: 9, borderWidth: 2, borderColor: c.bg, backgroundColor: colours(a, true).acc }} />
          </Swatch>); })}
      </Line>
      {line('table', TABLES, k => dot(TABLES[k][d]!))}
      {line('wood', WOODS, k => <View style={{ width: 50, height: 50, borderRadius: 25, overflow: 'hidden', flexDirection: 'row', gap: 1.5, backgroundColor: WOODS[k][2], transform: [{ rotate: '4deg' }] }}>{[0, 1, 2, 3, 4].map(i => <View key={i} style={{ flex: 1, backgroundColor: WOODS[k][1] }} />)}</View>)}
      {line('tone', TONES, k => dot(colours({ ...lounge, tone: k }, dark).ring))}
      {line('front', FRONTS, k => <CardFront sign={0} v="7" width={40} front={k} />)}
      {line('back', BACKS, k => <CardBack width={40} back={k} />)}
      <View style={{ gap: space.small }}>
        <Say kind="h3">{t('light')}</Say>
        <Seg<Light> label={t('light')} at={light} onPick={setLight} of={(['auto', 'dark', 'light'] as const).map(k => ({ k, label: t(`light.${k}`) }))} />
      </View>
      <Say kind="meta" tone="mut">{t('lounge.only')}</Say>
    </View>
  );
}

function Line({ title, now, children }: { title: string; now: string; children: ReactNode }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={title} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.gap }}><Say kind="h3">{title}</Say><Say kind="body" tone="mut" style={{ flexShrink: 1 }}>{now}</Say></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.side, flexGrow: 0 }} contentContainerStyle={{ gap: 2, paddingHorizontal: space.side - 8, paddingVertical: 2 }}>{children}</ScrollView>
    </View>
  );
}
function Swatch({ label, on, tall, oval, onPress, children }: { label: string; on: boolean; tall?: boolean; oval?: boolean; onPress(): void; children: ReactNode }) {
  const { color: c } = useTheme();
  return (
    <Press again role="radio" label={label} state={{ checked: on }} onPress={onPress} look={{ width: 76, alignItems: 'center', gap: 5, paddingVertical: 4 }}>
      <View style={{ padding: 4, borderRadius: tall ? radius.card + 2 : oval ? 34 : 32, borderWidth: 2.5, borderColor: on ? c.ring : 'transparent' }}><View>{children}</View></View>
      <Say kind="meta" bold={on} tone={on ? 'ink' : 'mut'} center lines={2}>{label}</Say>
    </Press>
  );
}
