import { memo, useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Keys, type Frame } from '../moves';
import { useTheme, type Colours } from '../theme';

/** When a turn ends, on the room's clock, and how long it was. */
export type Time = { end: number; dur: number; now(): number };
/** A ring round someone's picture that empties as their time runs out. Only two halves turning, so it costs next to nothing. */
export const Ring = memo(function Ring({ size: d, end, dur, now, wide = 4, tone = 'ring' }: Time & { size: number; wide?: number; tone?: keyof Colours }) {
  const { color: c } = useTheme(), r = (d - wide) / 2, half = `M${d / 2} ${wide / 2}A${r} ${r} 0 0 1 ${d / 2} ${d - wide / 2}`;
  const { ms, right, left } = useMemo(() => {
    const ms = Math.max(1, end - now()), e = Math.min(1, Math.max(0, 1 - ms / Math.max(1, dur))), mid = e < .5 ? (.5 - e) / (1 - e) : 0;
    const right: Frame[] = mid ? [{ turn: e * 360 }, { at: mid, turn: 180 }, { at: 1, turn: 180 }] : [{ turn: 180 }, { turn: 180 }], left: Frame[] = mid ? [{ turn: 180 }, { at: mid, turn: 180 }, { at: 1, turn: 360 }] : [{ turn: 180 + (e - .5) * 360 }, { turn: 360 }];
    return { ms, right, left };
  }, [end, dur]);
  const arc = <Svg width={d} height={d}><Path d={half} stroke={c[tone]} strokeWidth={wide} fill="none" /></Svg>, clip = { position: 'absolute', top: 0, width: d / 2, height: d, overflow: 'hidden' } as const;
  return (
    <View aria-hidden style={{ width: d, height: d, pointerEvents: 'none' }}>
      <Svg width={d} height={d} style={{ position: 'absolute' }}><Path d={`M${d / 2} ${wide / 2}a${r} ${r} 0 1 1-.01 0Z`} stroke={c.surf} strokeWidth={wide} fill="none" opacity={.55} /></Svg>
      <View style={[clip, { left: d / 2 }]}><Keys steady curve="even" frames={right} ms={ms} again={end} style={{ position: 'absolute', left: -d / 2, top: 0 }}>{arc}</Keys></View>
      <View style={[clip, { left: 0 }]}><Keys steady curve="even" frames={left} ms={ms} again={end} style={{ position: 'absolute', left: 0, top: 0 }}>{arc}</Keys></View>
    </View>
  );
});
