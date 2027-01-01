import { memo, useMemo, useRef } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Keys } from '../moves';
import { time, useCalm, useTheme } from '../theme';
import { rim } from './place';

const STEPS = 48, TAIL = 7;
/** A light that runs round the table's edge the way play goes: `dir` 1 is clockwise. When that changes it turns back from wherever it is. `a`, `b`: how far the edge is from the middle. */
export const EdgeLight = memo(function EdgeLight({ cx, cy, a, b, dir }: { cx: number; cy: number; a: number; b: number; dir: number }) {
  const { color: c } = useTheme(), calm = useCalm(), run = useRef({ dir, from: .5, at: Date.now() });
  if (run.current.dir !== dir) { const r = run.current, gone = (Date.now() - r.at) / time.lap; run.current = { dir, from: r.from + r.dir * gone, at: Date.now() }; }
  const from = run.current.from, frames = useMemo(() => { const e = rim(cx, cy, a, b); return Array.from({ length: STEPS + 1 }, (_, i) => e.at(from + dir * i / STEPS)); }, [cx, cy, a, b, dir]);
  if (calm) return null;
  return <View aria-hidden style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>{Array.from({ length: TAIL }, (_, i) => { const s = 6 - i * .55; return (
    <Keys key={i} frames={frames} ms={time.lap} delay={i * 42} curve="even" times={Infinity} style={{ position: 'absolute', left: -s / 2, top: -s / 2, width: s, height: s }}>
      <View style={{ width: s, height: s, borderRadius: s, backgroundColor: c.lit, opacity: (1 - i / TAIL) ** 1.4, boxShadow: i < 3 ? `0px 0px 9px 2px ${c.lit}` : undefined }} />
    </Keys>); })}</View>;
});

const W = 190, H = 210, ARROW = 'M38 47A82 82 0 0 1 150 44M150 44l-15-1.5M150 44l-5-14.5';
/** Two arrows round the middle of the table that show which way play goes, and swing over when it's turned round. */
export const Turns = memo(function Turns({ cx, cy, k, dir }: { cx: number; cy: number; k: number; dir: number }) {
  const { color: c } = useTheme(), was = useRef(dir), turned = useRef(false); if (was.current !== dir) { was.current = dir; turned.current = true; }
  const to = dir > 0 ? 0 : 180;
  return (
    <View aria-hidden style={{ position: 'absolute', left: cx - W / 2, top: cy - H / 2, width: W, height: H, pointerEvents: 'none', transform: [{ scale: k }] }}>
      <Keys frames={turned.current ? [{ flip: 180 - to, opacity: .5 }, { at: .5, flip: 90, opacity: 1 }, { flip: to, opacity: .5 }] : [{ flip: to, opacity: .5 }, { flip: to, opacity: .5 }]} ms={turned.current ? 700 : 1} curve="both">
        <Svg width={W} height={H}>{[0, 180].map(r => <Path key={r} d={ARROW} transform={`rotate(${r} ${W / 2} ${H / 2})`} stroke={c.arrow} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}</Svg>
      </Keys>
    </View>
  );
});
