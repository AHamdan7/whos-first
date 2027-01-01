import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from './theme';

const useName = () => 'g' + useId().replace(/\W/g, '');
/** The soft light at the top of a page. */
export function Glow() {
  const { color: c } = useTheme(), id = useName();
  return (
    <View aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '38%', pointerEvents: 'none' }}>
      <Svg width="100%" height="100%" viewBox="0 0 38.33 38" preserveAspectRatio="none">
        <Defs><RadialGradient id={id} gradientUnits="userSpaceOnUse" cx="19.17" cy="-8" r="46" fx="19.17" fy="-8"><Stop offset="0" stopColor={c.glow} stopOpacity=".42" /><Stop offset="1" stopColor={c.glow} stopOpacity="0" /></RadialGradient></Defs>
        <Rect width="38.33" height="38" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
/** Fades whatever is behind it into the page, from `from` to `to` (parts of its height). */
export function FadeOut({ from, to }: { from: number; to: number }) {
  const { color: c } = useTheme(), id = useName();
  return (
    <View aria-hidden style={{ position: 'absolute', top: 0, bottom: -1, left: 0, right: 0, pointerEvents: 'none' }}>
      <Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none">
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">{[[from, 0], [(from + to) / 2, .6], [to, 1]].map(([o, a]) => <Stop key={o} offset={o} stopColor={c.bg} stopOpacity={a} />)}</LinearGradient></Defs>
        <Rect width="10" height="100" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
