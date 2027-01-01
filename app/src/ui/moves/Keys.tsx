import { useEffect, useRef, type ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useCalm } from '../theme/motion';
import { CURVES, full, when, type Curve, type Frame } from './frames';

export type KeysProps = Omit<ViewProps, 'style'> & { frames: Frame[]; ms: number; delay?: number; curve?: Curve; /** How often. Leave it at once: nothing loops for decoration, except the light round the card table. */ times?: number; /** Changing it plays it again. */ again?: string | number; /** Moves even for people who asked for less movement: for showing time. */ steady?: boolean; onDone?(): void; style?: StyleProp<ViewStyle>; children?: ReactNode };
/** Moves something through a few moments, once. Everything in `moves` is made of it. In a browser it's Keys.web.tsx, where the browser does the work. With less movement it only fades. */
export function Keys({ frames, ms, delay = 0, curve = 'out', times = 1, again, steady, onDone, style, children, ...rest }: KeysProps) {
  const calm = useCalm() && !steady, p = useSharedValue(0), done = useRef(onDone), key = JSON.stringify(frames) + again; done.current = onDone; const tell = () => done.current?.();
  const at = when(frames), f = frames.map(full), last = f.length - 1, x = f.map(a => calm ? f[last].x : a.x), y = f.map(a => calm ? f[last].y : a.y), s = f.map(a => calm ? f[last].scale : a.scale), r = f.map(a => calm ? f[last].turn : a.turn), v = f.map(a => calm ? f[last].flip : a.flip), o = f.map(a => a.opacity), flips = v.some(n => n);
  useEffect(() => {
    p.value = 0; const move = withTiming(1, { duration: ms, easing: Easing.bezier(...CURVES[curve]) }, end => { 'worklet'; if (end && times === 1) runOnJS(tell)(); });
    p.value = withDelay(delay, times === 1 ? move : withRepeat(move, times === Infinity ? -1 : times)); return () => cancelAnimation(p);
  }, [key]);
  const moved = useAnimatedStyle(() => {
    const n = p.value, g = (l: number[]) => l.length < 2 ? l[0] : interpolate(n, at, l), t = [{ translateX: g(x) }, { translateY: g(y) }, { scale: g(s) }, { rotate: g(r) + 'deg' }];
    return { opacity: g(o), transform: flips ? [{ perspective: 900 }, ...t, { rotateY: g(v) + 'deg' }] : t };
  }, [key, calm]);
  return <Animated.View {...rest} style={[style, moved as ViewStyle]}>{children}</Animated.View>;
}
