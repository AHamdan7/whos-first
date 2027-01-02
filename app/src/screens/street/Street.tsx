import { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { same } from '../../net/groups';
import { Ease, Face, Press, radius, Say, size, space, useTheme, type Person } from '../../ui';
import { ON_PEOPLE, PEOPLE } from '../../ui/theme';
import { useT } from '../../words';
import * as words from './words';

/** Somebody at a window. `on`: they're in tonight, so the light is on. */
export type AtWindow = Person & { id: string; h?: string; on: boolean };
const WALLS = [2, 1, 0, 5, 6, 3], ROOFS = ['M0 30 50 3l50 27Z', 'M3 30 14 6h72l11 24Z', 'M0 30V19h100v11ZM8 19V11h20v8ZM72 19V11h20v8Z'], PAD = 12, GAP = 12;

/** The group's street: a house for each place, a window for each person, lit when they're in. Without houses it's one big house with everybody in it.
 *  `pick`: every house can be tapped. */
export function Street({ name, houses, of, pick, mine }: { /** On the sign, when there's only the one house. */ name: string; houses: string[]; of: AtWindow[]; pick?(house: string): void; mine?: string }) {
  const { color: c, dark } = useTheme(), { width } = useWindowDimensions(), all = houses.length ? houses : [name], W = Math.min(width, size.page) - 2 * space.side - 2 * PAD, one = all.length === 1, wide = one ? Math.min(W, 300) : Math.floor((W - GAP) / 2), rows = all.map((h, i) => [h, i] as const).reduce((l, x) => (x[1] % 2 ? l.at(-1)!.push(x) : l.push([x]), l), [] as (readonly [string, number])[][]);
  const met = useRef<Set<string> | null>(null), first = !met.current; met.current ??= new Set(); useEffect(() => { for (const p of of) p.on ? met.current!.add(p.id) : met.current!.delete(p.id); });
  return (
    <View style={{ borderRadius: radius.panel, overflow: 'hidden', backgroundColor: dark ? c.surf : c.surf2, borderWidth: 1, borderColor: c.line, paddingHorizontal: PAD - 1, paddingTop: 34 }}>
      <View aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 60 }}>
        <Svg width="100%" height="60" viewBox="0 0 340 60" preserveAspectRatio="xMidYMin slice">{[[26, 17, 1.4], [66, 30, 1], [118, 12, 1.2], [171, 25, 1.5], [222, 11, 1], [252, 31, 1.2]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill={c.ring} opacity={.7} />)}</Svg>
        <View style={{ position: 'absolute', top: 10, right: 16 }}><Svg width={26} height={28} viewBox="294 11 24 26"><Path d="M306 12a11 11 0 1 0 11 15 9 9 0 0 1-11-15Z" fill={c.ring} /></Svg></View>
      </View>
      {rows.map((r, n) => <View key={n} style={{ paddingTop: n ? 16 : 0 }}><View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: GAP }}>
        {r.map(([h, i]) => <House key={h} name={h} i={i} wide={wide} one={one} big={all.length > 4} of={houses.length ? of.filter(p => same(p.h, h)) : of} mine={!!mine && same(h, mine)} onPress={pick && (() => pick(h))} fresh={id => !first && !met.current!.has(id)} />)}
      </View><View aria-hidden style={{ height: 10, marginHorizontal: -PAD, backgroundColor: dark ? c.surf2 : c.line }} /></View>)}
    </View>
  );
}

function House({ name, i, wide, one, big, of, onPress, mine, fresh }: { name: string; i: number; wide: number; one: boolean; /** A long street: lower houses. */ big: boolean; of: AtWindow[]; onPress?(): void; mine: boolean; fresh(id: string): boolean }) {
  const { color: c, dark } = useTheme(), { t, L } = useT(words), wall = PEOPLE[WALLS[i % WALLS.length]], lit = [...of].sort((a, b) => +b.on - +a.on), cols = Math.max(2, Math.floor((wide - 16) / 48)), d = Math.min(46, Math.floor((wide - 20 - (cols - 1) * 6) / cols)), most = cols * (one ? 4 : 3), n = Math.min(most, Math.max(cols * (big ? 1 : 2), Math.ceil(lit.length / cols) * cols)), rest = lit.length - n + 1;
  const who = lit.filter(p => p.on).map(p => p.name).join(L === 'ar' ? '، ' : ', ');
  const body = (
    <View style={{ width: wide }}>
      <View style={{ width: wide * .86, alignSelf: 'center', height: 5 }} />
      <Svg width={wide} height={one ? 40 : 30} viewBox="0 0 100 30" preserveAspectRatio="none"><Path d={ROOFS[i % ROOFS.length]} fill={wall} /><Path d={ROOFS[i % ROOFS.length]} fill={c.shade} opacity={.28} /></Svg>
      <View style={{ width: wide - 10, alignSelf: 'center', backgroundColor: wall, paddingHorizontal: 5, paddingTop: 12, paddingBottom: 8, gap: 8, borderTopLeftRadius: 2, borderTopRightRadius: 2 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
          {Array.from({ length: n }, (_, k) => { const p = lit[k], more = k === n - 1 && rest > 1; return (
            <View key={p?.id ?? k} style={{ width: d, height: d, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: p?.on && !more ? c.lit : `${c.shade}59` }}>
              {more ? <Say kind="meta" bold num most={1.2} style={{ color: ON_PEOPLE }}>{t('plus', { n: rest })}</Say> : p ? <Ease key={String(p.on)} from={p.on && fresh(p.id) ? { scale: .3, opacity: 0 } : undefined} to={{ opacity: p.on ? 1 : .32 }} ms={450}><Face p={p} size={d - 8} /></Ease> : null}
            </View>); })}
        </View>
        <View style={{ minHeight: 24, justifyContent: 'center', paddingHorizontal: 4 }}><Say kind={one ? 'h3' : 'body'} bold center lines={2} most={one ? 1.25 : Math.min(1.25, Math.max(1, wide / (Math.max(6, ...name.split(' ').map(w => w.length)) * 11)))} style={{ color: ON_PEOPLE }}>{name}</Say></View>
        {mine && <View aria-hidden style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, backgroundColor: dark ? c.lit : c.ring }} />}
      </View>
    </View>
  );
  const label = who ? t('lights', { house: name, who }) : t('dark', { house: name });
  return onPress ? <Press label={label} onPress={onPress}>{body}</Press> : <View accessible accessibilityRole="image" accessibilityLabel={label}>{body}</View>;
}
