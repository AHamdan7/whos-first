import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { MOON, NAME, SEATS } from './logo-shapes';

type Colours = { mk1: string; mk2: string; mk3: string; ink: string };

/** Six seats and a moon, in the person's own colours. */
export function Mark({ size, c }: { size: number; c: Colours }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {SEATS.map((d, i) => <Path key={i} d={d} fill={i % 2 ? c.mk2 : c.mk3} />)}
      <Path d={MOON} fill={c.mk1} />
    </Svg>
  );
}

/** "Layali ليالي", always as drawn outlines. */
export function Name({ height, c }: { height: number; c: Colours }) {
  const [, , w, h] = NAME.box.split(' ').map(Number);
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Layali">
      <Svg width={height * w / h} height={height} viewBox={NAME.box}>
        <Path d={NAME.en} fill={c.ink} />
        <G x={NAME.arAt}><Path d={NAME.ar} fill={c.ink} /></G>
      </Svg>
    </View>
  );
}
