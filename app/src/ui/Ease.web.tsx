import { useEffect, useRef, useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import type { EaseProps, Pose } from './Ease';
import { time, useCalm } from './theme/motion';

export type { Pose } from './Ease';
const where = ({ opacity = 1, x = 0, y = 0, scale = 1 }: Pose): ViewStyle => ({ opacity, transform: [{ translateX: x }, { translateY: y }, { scale }] });

/** The same as Ease.tsx, done by the browser itself, so nothing extra is downloaded for it. */
export function Ease({ to, from, ms = time.panel, steady, onDone, style, children, ...rest }: EaseProps) {
  const calm = useCalm(), [off, go] = useState(!from), done = useRef(onDone), goal = JSON.stringify(to); done.current = onDone;
  useEffect(() => { if (off) return; let b = 0; const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => go(true)); }); return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); }; }, [off]);
  useEffect(() => { if (!off) return; const w = setTimeout(() => done.current?.(), ms); return () => clearTimeout(w); }, [goal, off]);
  const css = { transitionProperty: calm && !steady ? 'opacity' : 'opacity, transform', transitionDuration: off ? `${ms}ms` : '0ms', transitionTimingFunction: steady ? 'linear' : 'cubic-bezier(.2,.7,.3,1)' } as unknown as ViewStyle;
  return <View {...rest} style={[style, css, where(off ? to : { ...to, ...from })]}>{children}</View>;
}
