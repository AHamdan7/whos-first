import { useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useT } from '../../words';
import { SIGN_PATHS } from '../CardArt';
import Svg, { Path } from 'react-native-svg';
import { Ease } from '../Ease';
import { Face, type Person } from '../Face';
import { Icon, type IconName } from '../Icon';
import { Keys } from '../moves/Keys';
import { Press } from '../Press';
import { Say } from '../Say';
import { SIGNS, size, space, useTheme } from '../theme';
import { useTight } from './Page';
import { useLow } from './Question';

const LETTERS = { en: ['A', 'B', 'C', 'D'], ar: ['أ', 'ب', 'ج', 'د'] };
/** An answer's own mark: its letter on its sign. */
export function Letter({ i, d = 38 }: { i: number; d?: number }) {
  const { L } = useT(), s = SIGNS[i % 4], up = [-.05, 0, .1, 0][i % 4] * d;
  return <View aria-hidden style={{ width: d, height: d, alignItems: 'center', justifyContent: 'center' }}><Svg width={d} height={d} viewBox="0 0 24 24" style={{ position: 'absolute' }}><Path d={SIGN_PATHS[i % 4]} fill={s.fill} /></Svg><Say kind={L === 'ar' ? 'h3' : 'body'} bold most={1} style={{ color: s.on, top: up - (L === 'ar' ? d * .03 : 0) }}>{LETTERS[L][i % 4]}</Say></View>;
}
/** A plain tile for an emoji, a tick or a cross. */
export const Tile = ({ children }: { children: ReactNode }) => { const { color: c } = useTheme(); return <View aria-hidden style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.surf2, alignItems: 'center', justifyContent: 'center' }}>{children}</View>; };

export type Answer = { label: string; lead?: ReactNode; /** Small marks at its end: who chose it, as far as this person may know. */ end?: ReactNode };
type AnswersProps = {
  of: Answer[]; /** The one this person chose. */ at: number | null; onPick?(i: number): void; label: string;
  /** Once it's over: the right ones, or those with the most votes. */ right?: number[]; /** How many chose each. */ n?: number[]; /** The faces that gather on the right one. */ who?: Person[]; /** Draw how many as bars, for votes. */ bars?: boolean; me?: Person;
  /** They come in one after another. */ fresh?: boolean; /** Where the right one ends, so that the page can slide until it shows. */ onRight?(end: number): void;
};
/** Calm, full-width answers. The chosen one fills and the others step back; at the end the right one lights up and the rest fade. */
export function Answers({ of, at, onPick, label, right, n, who, bars, me, fresh, onRight }: AnswersProps) {
  const tight = useTight(), low = useLow() || tight > 0, over = !!right, most = Math.max(1, ...(n ?? [])), big = !tight && of.every(o => o.label.length <= 22), pairs = !over && tight > 2 && of.length > 2 && of.every(o => o.label.split(' ').every(w => w.length < 10) && o.label.length <= 14);
  return <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: tight > 1 ? 4 : low ? 7 : 10, ...(pairs ? { flexDirection: 'row', flexWrap: 'wrap' } as const : null) }}>{of.map((o, i) => {
    const row = <One key={i} o={o} half={pairs} big={big} on={at === i} other={at !== null && at !== i} over={over} lit={!!right?.includes(i)} n={n?.[i]} part={bars ? (n?.[i] ?? 0) / most : undefined} who={right?.includes(i) ? who : undefined} me={over && at === i && !right!.includes(i) ? me : undefined} onPick={onPick && !over ? () => onPick(i) : undefined} />;
    if (pairs) return <View key={i} style={{ flexGrow: 1, flexBasis: '46%' }}>{row}</View>;
    return fresh ? <Keys key={i} frames={[{ y: 18, opacity: 0 }, {}]} ms={320} delay={80 + i * 80}>{row}</Keys> : onRight && right?.[0] === i ? <View key={i} onLayout={e => onRight(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>{row}</View> : row;
  })}</View>;
}

function One({ o, half, big, on, other, over, lit, n, part, who, me, onPick }: { o: Answer; /** Two beside each other. */ half?: boolean; big: boolean; on: boolean; other: boolean; over: boolean; lit: boolean; n?: number; part?: number; who?: Person[]; me?: Person; onPick?(): void }) {
  const { color: c } = useTheme(), { rtl } = useT(), tight = useTight(), low = useLow() || tight > 0, { width } = useWindowDimensions(), [w, setW] = useState(0), full = on && !over, tone = full ? 'ctai' : 'ink', dim = over ? (lit || part !== undefined ? 1 : .46) : other ? .62 : 1;
  return (
    <Ease to={{ opacity: dim, scale: over && lit ? 1.015 : 1 }} ms={320}>
      <Press again still role="radio" off={!onPick} state={{ checked: on }} label={over && n !== undefined ? `${o.label}, ${n}` : o.label} onPress={onPick}
        look={{ minHeight: half ? 58 : over && !lit && part === undefined ? size.tap + 2 : tight > 2 ? 44 : tight > 1 ? 46 : low ? 52 : 60, borderRadius: 22, backgroundColor: c.surf, borderWidth: 2, borderColor: over ? lit ? c.ring : 'transparent' : full ? c.cta : c.line, overflow: 'hidden' }}>
        <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: half ? 6 : space.gap, paddingStart: half ? 6 : 9, paddingEnd: half ? 4 : space.near, paddingVertical: over && !lit && part === undefined ? 1 : tight > 1 ? 1 : low ? 4 : 8 }}>
          <Ease from={{ opacity: full ? 1 : 0 }} to={{ opacity: full ? 1 : 0 }} ms={160} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: c.cta }} />
          {part !== undefined && w > 0 && <Keys frames={[{ x: rtl ? w : -w }, { x: (rtl ? 1 : -1) * w * (1 - part) }]} ms={900} delay={150} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w }}><View style={{ flex: 1, backgroundColor: lit ? c.glow : c.surf2, opacity: lit ? .4 : 1 }} /></Keys>}
          {half ? <View style={{ width: 28, height: 28, margin: -1, alignItems: 'center', justifyContent: 'center', transform: [{ scale: .74 }] }}>{o.lead}</View> : o.lead}
          <View style={{ flex: 1, gap: 6 }}><Say kind={big ? 'h2' : 'h3'} tone={tone} most={tight > 2 ? 1.1 : tight > 1 ? 1.2 : big ? 1.3 : 1.4}>{o.label}</Say>{who && who.length > 0 && <Gather of={who} on="surf" most={width < 350 ? 5 : 7} />}</View>
          {o.end}{me && <Face p={me} size={26} />}
          {over && n !== undefined && (n > 0 || part !== undefined) && <Say kind={part !== undefined ? 'h2' : 'h3'} num tone={lit ? 'ink' : 'mut'} most={1.2}>{n}</Say>}{over && lit && part === undefined && <Pop delay={200}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Icon name="tick" size={17} tone="ctai" /></View></Pop>}
        </View>
      </Press>
    </Ease>
  );
}
export const Pop = ({ delay = 0, children }: { delay?: number; children: ReactNode }) => <Keys frames={[{ scale: .3, opacity: 0 }, { at: .6, scale: 1.14 }, {}]} ms={320} delay={delay}>{children}</Keys>;
/** Faces that come one by one and stay: those who were right, or who have answered so far. */
export function Gather({ of, on, d = 28, most = 7, delay = 350 }: { of: Person[]; on: 'bg' | 'surf'; d?: number; most?: number; delay?: number }) {
  const { color: c } = useTheme(), shown = of.slice(0, of.length === most + 1 ? most + 1 : most), rest = of.length - shown.length;
  return <View accessible accessibilityRole="image" accessibilityLabel={of.map(p => p.name).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', minHeight: d + 4 }}>{shown.map((p, i) => <Pop key={p.id ?? p.name} delay={delay + i * 70}><View style={{ marginStart: i ? -d * .24 : 0, borderRadius: d, borderWidth: 2, borderColor: c[on] }}><Face p={p} size={d} /></View></Pop>)}{rest > 0 && <Say kind="meta" bold tone="mut" num style={{ marginStart: 6 }}>{`\u2066+${rest}\u2069`}</Say>}</View>;
}
export const Sym = ({ name }: { name: IconName }) => <Icon name={name} size={20} />;
