import { ScrollView, View } from 'react-native';
import { useT } from '../words';
import { Ease } from './Ease';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Row } from './Card';
import { Say } from './Say';
import { radius, size, space, time, useTheme } from './theme';

type One<K> = { k: K; label: string };
/** Two to four choices side by side, all in view: short words only. */
export function Seg<K extends string | number>({ of, at, onPick, label }: { of: readonly One<NoInfer<K>>[]; at: K; onPick(k: NoInfer<K>): void; label?: string }) {
  const { color: c } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', backgroundColor: c.surf2, borderRadius: 25, padding: 3 }}>
      {of.map(o => { const on = o.k === at; return (
        <Press key={o.k} again role="radio" state={{ checked: on }} onPress={() => { if (!on) onPick(o.k); }} style={{ flex: 1 }}
          look={{ flexGrow: 1, minHeight: size.tap, borderRadius: 22, paddingHorizontal: 6, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.surf : undefined, borderWidth: 1, borderColor: on ? c.line : 'transparent' }}>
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
/** Chips in a line that slides sideways (`slide`), or that wraps. */
export function Chips({ children, slide }: { children: React.ReactNode; slide?: boolean }) {
  if (!slide) return <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.small }}>{children}</View>;
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.side, flexGrow: 0 }} contentContainerStyle={{ gap: space.small, paddingHorizontal: space.side }}>{children}</ScrollView>;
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
