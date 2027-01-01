import { useState } from 'react';
import { View } from 'react-native';
import { useT } from '../../words';
import { Face, type Person } from '../Face';
import { Keys } from '../moves';
import { Say } from '../Say';
import { space, useTheme } from '../theme';
import { Way } from '../Way';
import * as words from './words';
import { spread } from './spread';

/** A number as people write it: a year has no comma, and a long number has. */
export const neat = (n: number) => `\u2066${Number.isInteger(n) ? n.toLocaleString('en', { useGrouping: Math.abs(n) >= 10000 }) : Math.round(n * 1000) / 1000}\u2069`;
const WIDE = 62;
/** For "the closest number": the answer on a line, and the nearest guesses where they fall, with this person's own. Small to the left, large to the right, in both languages. */
export function Line({ a, near, mine, me }: { a: number; near: { p: Person; v: number }[]; mine?: number; me?: Person }) {
  const { color: c } = useTheme(), { t } = useT(words), [w, setW] = useState(0), own = me && mine !== undefined && !near.some(x => x.p.id === me.id) ? [{ p: me, v: mine }] : [], all = [...near, ...own], { at, mid } = spread(a, all.map(x => x.v), w, WIDE);
  return (
    <View style={{ gap: space.mid }}>
      <View style={{ alignItems: 'center' }}><Say kind="meta" tone="mut">{t('answer')}</Say><Keys frames={[{ scale: .5, opacity: 0 }, { at: .6, scale: 1.1 }, {}]} ms={380} delay={150}><Say kind="hero" num>{neat(a)}</Say></Keys></View>
      {all.length > 0 && <Way scene><View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: 118 }}>
        <View style={{ position: 'absolute', left: 8, right: 8, top: 15, height: 4, borderRadius: 2, backgroundColor: c.surf2 }} />
        {w > 0 && <>
          <Keys frames={[{ scale: 0 }, { at: .7, scale: 1.15 }, {}]} ms={360} delay={300} style={{ position: 'absolute', left: mid - 8, top: 1, width: 16, height: 32, borderRadius: 8, backgroundColor: c.cta, borderWidth: 2, borderColor: c.ring }}>{null}</Keys>
          {all.map((x, i) => <Keys key={x.p.id ?? i} frames={[{ y: -16, opacity: 0 }, {}]} ms={320} delay={700 + (all.length - i) * 220} style={{ position: 'absolute', left: at[i] - WIDE / 2, top: 30, width: WIDE, alignItems: 'center', gap: 2 }}>
            <View style={{ width: 2, height: 8, backgroundColor: i === 0 ? c.ring : c.line }} /><Face p={x.p} size={i === 0 ? 46 : 38} ring={i === 0 ? 'ring' : undefined} named /><Say bold num center lines={1} most={1.1} style={{ marginTop: i === 0 ? 4 : 2 }}>{neat(x.v)}</Say>
          </Keys>)}
        </>}
      </View></Way>}
    </View>
  );
}
