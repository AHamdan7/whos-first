import { useLayoutEffect, useRef } from 'react';
import { View, type ViewStyle } from 'react-native';
import { time, useCalm } from '../theme/motion';
import { CURVES } from './frames';
import type { GlideProps, Pose } from './Glide';

export type { GlideProps } from './Glide';
const css = (p: Pose) => `translate(${p.x}px,${p.y}px) rotate(${p.turn}deg) scale(${p.scale})`, curve = `cubic-bezier(${CURVES.travel.join()})`;
/** See Glide.tsx. The browser does the moving. */
export function Glide({ to, from, ms = time.card, delay = 0, style, children, ...rest }: GlideProps) {
  const calm = useCalm(), box = useRef<any>(null);
  useLayoutEffect(() => {
    const el = box.current as HTMLElement | null; if (!from || calm || !el?.animate) return;
    const a = el.animate([{ transform: css(from), opacity: from.opacity ?? 1 }, { transform: css(to), opacity: to.opacity ?? 1 }], { duration: ms, delay, easing: curve, fill: 'backwards' }); return () => a.cancel();
  }, []);
  return <View ref={box} {...rest} style={[style, { opacity: to.opacity ?? 1, transform: css(to) as never, transitionProperty: calm ? 'none' : 'transform, opacity', transitionDuration: `${ms}ms`, transitionTimingFunction: curve } as unknown as ViewStyle]}>{children}</View>;
}
