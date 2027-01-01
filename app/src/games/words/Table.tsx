import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Ease, Face, Icon, Press, Sign, useTheme, type Person } from '../../ui';
import { TurnOver } from '../../ui/moves';
import { SIGNS } from '../../ui/theme';
import { hasArabic, onWord } from '../../ui/theme/fonts';
import { PAPER, TRAP } from './look';

/** Which of the four signs a side has. Sides without a name of their own are called Red, Blue, Green and Yellow, in that order. */
export const signOf = (side: number) => [0, 3, 2, 1][side] as 0 | 1 | 2 | 3;
export const FREE = -1, DARK = -2;
const GAP = 5, ACROSS = 4;
export type Spot = { w: string; /** Turned over: whose it was. */ open: number | null; /** What a clue-giver knows, or everyone at the end. */ key?: number; /** The clue-giver's own side. */ own?: boolean; mark?: boolean; tips?: Person[]; label: string };

/** All the words. It fills whatever room there is, and never scrolls. */
export function Table({ of, onPick, small }: { of: Spot[]; onPick?(i: number): void; /** Just to be read, over the keyboard. */ small?: boolean }) {
  const [box, setBox] = useState({ w: 0, h: 0 }), rows = Math.ceil(of.length / ACROSS), w = Math.floor((box.w - GAP * (ACROSS - 1)) / ACROSS), h = Math.min(Math.floor((box.h - GAP * (rows - 1)) / rows), Math.round(w * 1.04)), first = useRef(of.map(x => x.open));
  return (
    <View style={{ flex: 1, minHeight: 0, justifyContent: small ? 'flex-start' : 'center' }} onLayout={e => setBox({ w: Math.floor(e.nativeEvent.layout.width), h: Math.floor(e.nativeEvent.layout.height) })}>
      {box.w > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP, justifyContent: 'center' }}>{of.map((x, i) => {
        const shown = x.open !== null, size = { w, h, x }, turned = shown && first.current[i] === null;
        const card = turned ? <TurnOver key="t" ms={520} front={<Paper {...size} />} back={<Paper {...size} x={{ ...x, open: null, key: undefined }} />} /> : <Paper {...size} />;
        return (
          <View key={i} style={{ width: w, height: h, zIndex: x.tips?.length ? 2 : 1 }}>
            {onPick && !shown ? <Press again label={x.label} state={{ selected: !!x.mark }} onPress={() => onPick(i)} style={{ width: w, height: h }}>{card}</Press> : <View accessible accessibilityLabel={x.label}>{card}</View>}
            {x.tips?.length ? <View style={{ position: 'absolute', top: -6, end: -3, flexDirection: 'row', pointerEvents: 'none' }}>{x.tips.slice(0, 3).map((p, n) => <View key={p.id} style={{ marginStart: n ? -10 : 0 }}><Ease from={{ scale: .4, opacity: 0 }} to={{}}><Face p={p} size={24} ring="ring" /></Ease></View>)}</View> : null}
          </View>);
      })}</View>}
    </View>
  );
}

function Paper({ w, h, x }: { w: number; h: number; x: Spot }) {
  const { color: c, dark } = useTheme(), p = PAPER[dark ? 'dark' : 'light'], shown = x.open !== null, k = shown ? x.open! : x.key, side = k !== undefined && k >= 0 ? SIGNS[signOf(k)] : null, knows = x.key !== undefined, full = side && (shown || x.own), night = k === DARK && (shown || knows), ar = hasArabic(x.w), past = shown && knows;
  const fill = full ? side.fill : night ? TRAP.card : shown ? p.free : p.card, ink = full ? side.on : night ? TRAP.ink : shown ? p.freeInk : p.ink, edge = full ? side.fill : night ? TRAP.edge : side ? side.fill : shown ? p.free : p.edge, sign = Math.min(18, Math.round(h * .3)), tight = h < 36, low = side || night ? Math.round(sign * .55) : 0, type = onWord(w - 6, h - 4 - low, x.w, ar), down = type.lines > 1 && !tight ? low : 0;
  return (
    <View style={{ width: w, height: h, borderRadius: 10, backgroundColor: fill, borderWidth: side && !full ? 2.5 : 1, borderBottomWidth: shown || tight ? 1 : 3, borderColor: edge, alignItems: 'center', justifyContent: 'center', opacity: past ? .38 : 1 }}>
      {x.mark ? <View style={{ position: 'absolute', top: -4, bottom: -5, start: -4, end: -4, borderRadius: 13, borderWidth: 3, borderColor: c.ring }} /> : null}
      {side && !tight ? <View style={{ position: 'absolute', top: 3, start: 4, opacity: full ? .9 : 1 }}><Sign n={signOf(k!)} size={sign * .8} color={full ? side.on : side.fill} /></View> : night && !tight ? <View style={{ position: 'absolute', top: 3, start: 4 }}><Icon name="moon" size={sign * .9} color={TRAP.moon} /></View> : null}
      <Text numberOfLines={type.lines} allowFontScaling={false} style={[type.style, { color: ink, textAlign: 'center', paddingTop: down }, past && { textDecorationLine: 'line-through' }]}>{x.w}</Text>
      {x.mark && knows && !tight ? <View style={{ position: 'absolute', top: 2, end: 3 }}><Icon name="tick" size={14} color={ink} /></View> : null}
    </View>
  );
}
