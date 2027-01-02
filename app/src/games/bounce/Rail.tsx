import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Ease, Face, Icon, useTheme } from '../../ui';

export type Runner = { id: string; face: any; n: number; me?: boolean };
const WIDE = 30, D = 24;
/** A race, all of it, down the side: everyone's face at the last safe place they reached. `high`: where the scene is on the screen, and how tall. */
export function Rail({ of, race, high, label }: { of: Runner[]; race: number; high?: number[]; label: string }) {
  const { color: c } = useTheme(), box = useRef<any>(null), [top, setTop] = useState(0), measure = () => box.current?.measureInWindow((_x: number, y: number) => setTop(y)), H = Math.max(120, (high?.[1] ?? 400) - 14), at = (n: number) => 4 + (H - 20 - D - 8) * (1 - n / race), mine = of.find(x => x.me)?.n ?? 0, same = new Map<number, number>();
  return (
    <View ref={box} onLayout={measure} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, zIndex: 2, pointerEvents: 'none' }}>
      {!!high && <View testID="rail" accessible accessibilityRole="image" accessibilityLabel={label} style={{ position: 'absolute', start: -8, top: high[0] - top + 10, width: WIDE, height: H, borderRadius: WIDE / 2, backgroundColor: c.surf + 'C8', borderWidth: 1, borderColor: c.line }}>
        <View style={{ position: 'absolute', top: 4, left: 0, right: 0, alignItems: 'center' }}><Icon name="flag" size={16} tone="acc" /></View>
        {Array.from({ length: race }, (_, n) => <View key={n} style={{ position: 'absolute', left: WIDE / 2 - 3.5, top: 20 + at(n) + D / 2 - 2.5, width: 5, height: 5, borderRadius: 3, backgroundColor: n <= mine ? c.ring : c.line }} />)}
        {[...of].sort((a, b) => +!!a.me - +!!b.me).map(x => { const k = same.get(x.n) ?? 0; if (!x.me) same.set(x.n, k + 1); return <Ease key={x.id} to={{ y: 20 + at(x.n), opacity: k > 3 ? 0 : 1 }} ms={600} style={{ position: 'absolute', top: 0, start: x.me ? 0 : 2 + (k + (x.n === mine ? 1 : 0)) * 13, zIndex: x.me ? 30 : 20 - k }}><Face p={x.face} size={x.me ? 28 : D} ring={x.me ? 'ring' : undefined} /></Ease>; })}
      </View>}
    </View>
  );
}
