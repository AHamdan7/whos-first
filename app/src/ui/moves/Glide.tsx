import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { time, useCalm } from '../theme/motion';
import { CURVES } from './frames';

export type Pose = { x: number; y: number; turn: number; scale: number; opacity?: number };
export type GlideProps = Omit<ViewProps, 'style'> & { to: Pose; /** Where it begins the first time. */ from?: Pose; ms?: number; /** Before the first move only. */ delay?: number; style?: StyleProp<ViewStyle>; children?: ReactNode };
/** Something that lies at `to`, and glides there whenever that changes, from wherever it is at that moment: cards in a hand closing up. In a browser it's Glide.web.tsx. With less movement it's simply there. */
export function Glide({ to, from, ms = time.card, delay = 0, style, children, ...rest }: GlideProps) {
  const calm = useCalm(), a = calm ? to : from ?? to, x = useSharedValue(a.x), y = useSharedValue(a.y), r = useSharedValue(a.turn), s = useSharedValue(a.scale), o = useSharedValue(a.opacity ?? 1), first = useSharedValue(!!from);
  useEffect(() => {
    const how = { duration: calm ? 0 : ms, easing: Easing.bezier(...CURVES.travel) }, go = (v: number) => first.value && delay ? withDelay(delay, withTiming(v, how)) : withTiming(v, how);
    x.value = go(to.x); y.value = go(to.y); r.value = go(to.turn); s.value = go(to.scale); o.value = go(to.opacity ?? 1); first.value = false;
  }, [to.x, to.y, to.turn, to.scale, to.opacity]);
  const moved = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: r.value + 'deg' }, { scale: s.value }] }));
  return <Animated.View {...rest} style={[style, moved as ViewStyle]}>{children}</Animated.View>;
}
