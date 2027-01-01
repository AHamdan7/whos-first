import { Children, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon } from './Icon';
import { Press } from './Press';
import { Say } from './Say';
import { radius, size, space, useTheme } from './theme';

/** A panel: things that belong together. `rows` is for a list of `Row`s: no padding, and a hairline between them. */
export function Card({ children, rows, style }: { children: ReactNode; rows?: boolean; style?: StyleProp<ViewStyle> }) {
  const { color: c } = useTheme();
  return (
    <View style={[{ backgroundColor: c.surf, borderColor: c.line, borderWidth: 1, borderRadius: radius.panel, overflow: rows ? 'hidden' : undefined }, rows ? null : { padding: 18, gap: space.gap }, style]}>
      {rows ? Children.toArray(children).map((r, i) => <View key={i}>{i > 0 && <View style={{ height: 1, marginStart: 18, backgroundColor: c.line }} />}{r}</View>) : children}
    </View>
  );
}

type RowProps = { title: string; sub?: string; start?: ReactNode; end?: ReactNode; onPress?(): unknown; /** It opens something. */ more?: boolean; label?: string };
/** One line of a list: a picture or drawing at the start, a title, a quieter line under it, and a value or switch at the end. */
export function Row({ title, sub, start, end, onPress, more, label }: RowProps) {
  const { color: c } = useTheme();
  const inside = (pressed: boolean) => (
    <View style={{ minHeight: size.btn, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: pressed ? c.surf2 : undefined }}>
      {start}
      <View style={{ flex: 1, gap: 2 }}><Say kind="h3">{title}</Say>{sub ? <Say kind="meta" tone="mut">{sub}</Say> : null}</View>
      {end}{more && <Icon name="next" size={18} tone="mut" />}
    </View>
  );
  return onPress ? <Press onPress={onPress} label={label} still>{({ pressed }) => inside(pressed)}</Press> : inside(false);
}
