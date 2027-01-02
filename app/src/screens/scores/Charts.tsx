import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Card, Ease, Face, grouped, Say, space, useTheme } from '../../ui';
import { LINES } from '../../ui/theme';
import { useT } from '../../words';
import { steps, type Evening, type Runner, type Skill } from './sums';
import * as words from './words';

// The three charts. Each has one scale, thin lines behind it, and answers a touch anywhere on it. What they show is also in words on the page: nobody needs the colours to read it.
export type Look = (name: string, av?: number) => { name: string; av?: number; ph?: string };
const HIGH = 150, TALL = 200, SIDE = 40;

/** What's under a finger, from the start of the line to its end: which of `n`. Going up or down still scrolls the page. */
function useTouch(n: number, rtl: boolean, on: (i: number) => void) {
  const wide = useRef(1), at = useRef({ n, rtl, on }); at.current = { n, rtl, on };
  const pick = (x: number) => { const a = at.current, i = Math.floor(Math.max(0, Math.min(.999, x / wide.current)) * a.n); a.on(a.rtl ? a.n - 1 - i : i); }, from = useRef(0);
  const pan = useRef(PanResponder.create({ onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy), onPanResponderTerminationRequest: () => true, onPanResponderGrant: e => { from.current = e.nativeEvent.locationX; pick(from.current); }, onPanResponderMove: (_, g) => { if (Math.abs(g.dx) > 6) pick(from.current + g.dx); } })).current;
  return { ...pan.panHandlers, onLayout: (e: { nativeEvent: { layout: { width: number } } }) => { wide.current = e.nativeEvent.layout.width || 1; } };
}
/** The thin lines and their numbers, and room for what goes over them. */
function Scale({ at, tall = HIGH, children }: { at: number[]; tall?: number; children: ReactNode }) {
  const { color: c } = useTheme(), high = at.at(-1)!;
  return (
    <View style={{ height: tall + 16, paddingTop: 8 }}>
      {at.map(v => <View key={v} style={{ position: 'absolute', start: 0, end: 0, top: tall * (1 - v / high), height: 16, flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: SIDE - 6, alignItems: 'flex-end' }}><Say kind="meta" tone="mut" num most={1}>{grouped(v)}</Say></View><View style={{ flex: 1, height: 1, backgroundColor: c.line }} /></View>)}
      <View style={{ height: tall, marginStart: SIDE }}>{children}</View>
    </View>
  );
}

/** My points on each of the last evenings. The one touched says which it was. */
export function Nights({ of, day }: { of: Evening[]; day(t: number): string }) {
  const { t, rtl } = useT(words), { color: c } = useTheme(), list = of.slice(-10), [at, set] = useState(list.length - 1), i = Math.min(at, list.length - 1), x = list[i], up = steps(Math.max(...list.map(e => e.pts))), touch = useTouch(list.length, rtl, set);
  useEffect(() => set(list.length - 1), [of.length]);
  return (
    <Card>
      <View accessibilityLiveRegion="polite"><Say kind="h3">{day(x.t)}</Say><Say kind="meta" tone="mut">{[t('n.pts', { n: x.pts }), x.wins ? t('n.wins', { n: x.wins }) : '', t('n.games', { n: x.played })].filter(Boolean).join(' · ')}</Say></View>
      <View accessible accessibilityRole="image" accessibilityLabel={`${t('col.l', { n: list.length })}: ${list.map(e => e.pts).join(', ')}`}>
        <Scale at={up}>
          <View {...touch} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end' }}>
            {list.map((e, j) => <View key={e.id} style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', pointerEvents: 'none' }}>
              <View style={{ width: '64%', maxWidth: 24, height: Math.max(e.pts > 0 ? 4 : 1, Math.max(0, e.pts) / up.at(-1)! * HIGH), borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: c.acc, opacity: j === i ? 1 : .42 }} />
            </View>)}
          </View>
        </Scale>
      </View>
    </Card>
  );
}

/** Points adding up, evening after evening: a line for each of the first three, and for me. Below it, who is who and what they had at the evening touched. */
export function Race({ of, when, day, face }: { of: Runner[]; /** The evenings, in order. */ when: number[]; day(t: number): string; face: Look }) {
  const { t, rtl } = useT(words), { color: c, dark } = useTheme(), n = when.length, [at, set] = useState(n - 1), i = Math.min(at, n - 1), [wide, setWide] = useState(0), touch = useTouch(n, rtl, set), up = steps(Math.max(...of.map(r => r.at.at(-1)!))), high = up.at(-1)!;
  useEffect(() => set(n - 1), [n]);
  const X = (j: number) => { const x = (j + .5) / n * wide; return rtl ? wide - x : x; }, Y = (v: number) => TALL * (1 - v / high), ink = coloursOf(of, LINES[dark ? 'dark' : 'light']), list = [...of].sort((a, b) => b.at[i] - a.at[i] || a.n.localeCompare(b.n));
  return (
    <Card>
      <View accessibilityLiveRegion="polite"><Say kind="h3">{day(when[i])}</Say><Say kind="meta" tone="mut">{t('race.b')}</Say></View>
      <View accessible accessibilityRole="image" accessibilityLabel={`${t('race.l', { n })}: ${list.map(r => `${r.n} ${r.at.at(-1)}`).join(', ')}`}>
        <Scale at={up} tall={TALL}>
          <View {...touch} onLayout={e => { touch.onLayout(e); setWide(e.nativeEvent.layout.width); }} style={{ flex: 1 }}>
            {wide > 0 && <View style={{ position: 'absolute', left: 0, top: -8, pointerEvents: 'none' }}><Svg width={wide} height={TALL + 16} viewBox={`0 -8 ${wide} ${TALL + 16}`} aria-hidden>
              <Line x1={X(i)} x2={X(i)} y1={0} y2={TALL} stroke={c.mut} strokeWidth={1} />
              {[...of].reverse().map(r => <Path key={r.k} d={r.at.map((v, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} fill="none" stroke={ink.get(r.k)} strokeWidth={r.me ? 3 : 2} strokeLinejoin="round" strokeLinecap="round" />)}
              {[...of].reverse().map(r => <Circle key={r.k} cx={X(i)} cy={Y(r.at[i])} r={5} fill={ink.get(r.k)} stroke={c.surf} strokeWidth={2} />)}
            </Svg></View>}
          </View>
        </Scale>
      </View>
      <View style={{ gap: space.small }}>
        {list.map(r => <View key={r.k} accessible accessibilityLabel={`${r.n}, ${t('n.pts', { n: r.at[i] })}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 16, height: 4, borderRadius: 2, backgroundColor: ink.get(r.k) }} /><Face p={face(r.n, r.av)} size={28} ring={r.me ? 'ring' : undefined} /><View style={{ flex: 1 }}><Say bold={r.me} lines={1}>{r.n}</Say></View><Say bold num>{grouped(r.at[i])}</Say>
        </View>)}
      </View>
    </Card>
  );
}
/** A colour stays with a person: mine is always the first, and the others get theirs by name, never by who's ahead. */
function coloursOf(of: Runner[], all: readonly string[]) {
  const m = new Map<string, string>(), free = all.slice(1), rest = of.filter(r => !r.me).sort((a, b) => a.k < b.k ? -1 : 1); for (const r of of) if (r.me) m.set(r.k, all[0]);
  rest.forEach((r, i) => m.set(r.k, free[i] ?? all[0])); return m;
}

/** How I do at each game: a bar out of 100, with its number. */
export function Bars({ of, name }: { of: Skill[]; name(game: string): string }) {
  const { t } = useT(words), { color: c } = useTheme();
  return (
    <Card style={{ gap: space.mid }}>
      <Say kind="meta" tone="mut">{t('best.b')}</Say>
      {of.map(s => <View key={s.game} accessible accessibilityLabel={`${name(s.game)}, ${s.avg}. ${t('n.games', { n: s.played })}, ${t('n.wins', { n: s.wins })}`} style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.small }}><View style={{ flex: 1 }}><Say bold>{name(s.game)}</Say></View><Say kind="meta" tone="mut">{t('n.games', { n: s.played })}</Say><View style={{ minWidth: 30, alignItems: 'flex-end' }}><Say bold num>{s.avg}</Say></View></View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surf2, overflow: 'hidden' }}><Ease from={{ opacity: 0 }} to={{}} style={{ width: `${Math.min(100, s.avg)}%`, height: 8, borderRadius: 4, backgroundColor: c.acc }} /></View>
      </View>)}
    </Card>
  );
}
