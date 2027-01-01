import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { ease, time, useCalm } from './theme/motion';

export type Pose = { opacity?: number; x?: number; y?: number; scale?: number };
export type EaseProps = ViewProps & { to: Pose; from?: Pose; ms?: number; steady?: boolean; onDone?(): void; style?: StyleProp<ViewStyle>; children?: ReactNode };
const REST = { opacity: 1, x: 0, y: 0, scale: 1 }, KEYS = Object.keys(REST) as (keyof Pose)[];

/** A view that eases to wherever `to` says, whenever it changes; `from` is where it begins. Cheap, and the only movement the first screen may use.
 *  `steady` moves evenly, and moves even for people who asked for less movement: for a bar that shows time. */
export function Ease({ to, from, ms = time.panel, steady, onDone, style, children, ...rest }: EaseProps) {
  const calm = useCalm(), at = useRef<Record<keyof Pose, Animated.Value>>(null), done = useRef(onDone); done.current = onDone;
  at.current ??= Object.fromEntries(KEYS.map(k => [k, new Animated.Value({ ...REST, ...to, ...from }[k])])) as Record<keyof Pose, Animated.Value>;
  const v = at.current, goal = KEYS.map(k => to[k] ?? REST[k]);
  useEffect(() => {
    const all = Animated.parallel(KEYS.map((k, i) => Animated.timing(v[k], { toValue: goal[i], duration: calm && !steady && k !== 'opacity' ? 0 : ms, easing: steady ? Easing.linear : ease.out, useNativeDriver: true })));
    all.start(r => { if (r.finished) done.current?.(); });
    return () => all.stop();
  }, goal);
  return <Animated.View {...rest} style={[style, { opacity: v.opacity, transform: [{ translateX: v.x }, { translateY: v.y }, { scale: v.scale }] }]}>{children}</Animated.View>;
}
