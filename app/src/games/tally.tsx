import { View } from 'react-native';
import { radius, Say, useTheme } from '../ui';
import { Keys } from '../ui/moves';

/** The board over a game against the clock: seconds, points, and how many in a row, or the best so far. `n` changes with every shot, so "+3" shows again for the same number.
 *  `of`: the points are so many out of this many. `side`: something else in the third place. */
export function Tally({ secs, row, label, left, total, run = 0, hot = 3, best, add, n, of, side }: { secs: string; row: string; label: string; left: number; total: number; run?: number; hot?: number; best?: number; add?: number; n?: number; of?: number; side?: number }) {
  const { color: c } = useTheme(), on = run >= hot || best !== undefined && best > 0 && total >= best;
  return (
    <View testID="score" accessible accessibilityRole="image" accessibilityLabel={label} style={{ flexDirection: 'row', alignSelf: 'center', alignItems: 'center', width: '100%', maxWidth: 340, borderRadius: radius.small, borderWidth: 1, borderColor: on ? c.ring : c.line, backgroundColor: c.surf + 'E6', paddingVertical: 4 }}>
      <View style={{ flex: 1, alignItems: 'center' }}><Say kind="meta" tone="mut" lines={1} most={1}>{secs}</Say><Say bold num lines={1} most={1.1} tone={left <= 10 ? 'bad' : 'ink'}>{String(left)}</Say></View>
      <View style={{ flex: 1, alignItems: 'center' }}><Keys again={total} frames={[{ scale: total ? 1.35 : 1 }, {}]} ms={260}><Say kind="h1" num lines={1} most={1.1}>{of ? `\u2066${total}/${of}\u2069` : String(total)}</Say></Keys>{!!add && add > 0 && <Keys again={n} frames={[{ y: 8, opacity: 0, scale: .6 }, { at: .2, y: 0, scale: 1.1 }, { at: .7 }, { y: -10, opacity: 0 }]} ms={800} style={{ position: 'absolute', end: add > 99 ? -24 : 0, top: 4 }}><Say bold num tone="acc" most={1.1}>{`\u200e+${add}`}</Say></Keys>}</View>
      <View style={{ flex: 1, alignItems: 'center', gap: 4 }}><Say kind="meta" tone="mut" lines={1} most={1}>{row}</Say>{side !== undefined ? <Keys again={side} frames={[{ scale: side ? 1.3 : 1 }, {}]} ms={260}><Say bold num lines={1} most={1.1}>{String(side)}</Say></Keys> : best !== undefined ? <Say bold num lines={1} most={1.1} tone={on ? 'acc' : 'ink'}>{String(best)}</Say> : on ? <Say bold num lines={1} most={1.1} tone="acc">{String(run)}</Say> : <View style={{ flexDirection: 'row', gap: 5, height: 20, alignItems: 'center' }}>{Array.from({ length: hot }, (_, i) => <View key={i} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: c.ring, backgroundColor: i < run ? c.ring : undefined }} />)}</View>}</View>
    </View>
  );
}
