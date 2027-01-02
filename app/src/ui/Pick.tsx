import { Children, useRef } from 'react';
import { Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useT } from '../words';
import { Round } from './Btn';
import { Ease } from './Ease';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Row } from './Card';
import { Say } from './Say';
import { radius, size, space, time, useTheme } from './theme';

type One<K> = { k: K; label: string };
/** Two to four choices side by side, all in view: short words only. */
export function Seg<K extends string | number>({ of, at, onPick, label }: { of: readonly One<NoInfer<K>>[]; at: K; onPick(k: NoInfer<K>): void; label?: string }) {
  const { color: c, dark } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', backgroundColor: c.surf2, borderRadius: 25, padding: 3 }}>
      {of.map(o => { const on = o.k === at; return (
        <Press key={o.k} again role="radio" state={{ checked: on }} onPress={() => { if (!on) onPick(o.k); }} style={{ flex: 1 }}
          look={{ flexGrow: 1, minHeight: size.tap, borderRadius: 22, paddingHorizontal: 6, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? dark ? `${c.ink}30` : c.surf : undefined, borderWidth: 1, borderColor: on ? c.line : 'transparent' }}>
          <Say bold tone={on ? 'ink' : 'mut'} center most={1.25}>{o.label}</Say>
        </Press>); })}
    </View>
  );
}

/** One of several small choices, or a filter. Use `Chips` to lay out a few. */
export function Chip({ children, on, onPress, icon, many }: { children: string; on?: boolean; onPress?(): void; icon?: IconName; /** More than one can be chosen. */ many?: boolean }) {
  const { color: c } = useTheme();
  return (
    <Press again role={many ? 'checkbox' : 'button'} state={many ? { checked: !!on } : { selected: !!on }} onPress={onPress} style={{ minHeight: size.tap, justifyContent: 'center' }}
      look={{ minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.near, borderRadius: radius.btn, backgroundColor: on ? c.surf2 : undefined, borderWidth: on ? 2 : 1, margin: on ? 0 : 1, borderColor: on ? c.ring : c.line }}>
      {many && on ? <Icon name="tick" size={15} /> : icon ? <Icon name={icon} size={16} tone={on ? 'ink' : 'mut'} /> : null}
      <Say bold={on} tone={on ? 'ink' : 'mut'}>{children}</Say>
    </Press>
  );
}
/** Chips in a line that slides sideways (`slide`), or that wraps. `at`: which one should be in view when a sliding line opens. */
export function Chips({ children, slide, at }: { children: React.ReactNode; slide?: boolean; at?: number }) {
  const line = useRef<ScrollViewInstance>(null), wide = useRef(0), one = useRef<{ x: number; width: number } | null>(null), { rtl } = useT();
  const show = () => { const o = one.current; if (!o || !wide.current) return; line.current?.scrollTo({ x: rtl && Platform.OS === 'web' ? Math.min(0, o.x + o.width + 60 - wide.current) : Math.max(0, o.x - 60), animated: false }); };
  if (!slide) return <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.small }}>{children}</View>;
  return (
    <ScrollView ref={line} horizontal showsHorizontalScrollIndicator={false} onContentSizeChange={w => { wide.current = w; show(); }} style={{ marginHorizontal: -space.side, flexGrow: 0 }} contentContainerStyle={{ gap: space.small, paddingHorizontal: space.side }}>
      {at ? Children.toArray(children).map((c, i) => i === at ? <View key="at" onLayout={e => { one.current = e.nativeEvent.layout; show(); }}>{c}</View> : c) : children}
    </ScrollView>
  );
}

/** A small number with minus and plus. `less` and `plus` are read aloud. `by`: how much each tap changes it. `show`: words in place of the number. */
export function Stepper({ n, min = 0, max, by = 1, show, onChange, less, plus }: { n: number; min?: number; max: number; by?: number; show?: string; onChange(n: number): void; less: string; plus: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Round again icon="minus" label={less} off={n <= min} onPress={() => onChange(Math.max(min, n - by))} /><View style={{ minWidth: show ? 74 : 30 }}><Say kind="h3" num center most={1.2}>{show ?? n}</Say></View><Round again icon="plus" label={plus} off={n >= max} onPress={() => onChange(Math.min(max, n + by))} />
    </View>
  );
}

/** A setting that's on or off. It works at once: never ask for "Save" as well. */
export function Toggle({ title, sub, on, onChange }: { title: string; sub?: string; on: boolean; onChange(on: boolean): void }) {
  const { color: c } = useTheme(), { rtl } = useT();
  return (
    <Press again still role="switch" label={title} hint={sub} state={{ checked: on }} onPress={() => onChange(!on)}>
      <Row title={title} sub={sub} end={
        <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: on ? c.cta : c.surf2, borderWidth: 1, borderColor: on ? c.cta : c.line }}>
          <Ease to={{ x: on ? (rtl ? -20 : 20) : 0 }} ms={time.press} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: on ? c.ctai : c.mut }} />
        </View>} />
    </Press>
  );
}
