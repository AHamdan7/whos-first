import { useLayoutEffect, useRef } from 'react';
import { View } from 'react-native';
import { useCalm } from '../theme/motion';
import { CURVES, full, when, type Frame } from './frames';
import type { KeysProps } from './Keys';

const css = (f: Frame, flips: boolean) => { const a = full(f); return `${flips ? 'perspective(900px) ' : ''}translate(${a.x}px,${a.y}px) scale(${a.scale}) rotate(${a.turn}deg)${flips ? ` rotateY(${a.flip}deg)` : ''}`; };
/** See Keys.tsx. The browser plays it by itself, so sixty of them cost no more than one. */
export function Keys({ frames, ms, delay = 0, curve = 'out', times = 1, again, steady, onDone, style, children, ...rest }: KeysProps) {
  const calm = useCalm() && !steady, box = useRef<any>(null), done = useRef(onDone), key = JSON.stringify(frames) + again; done.current = onDone;
  const flips = frames.some(f => f.flip), last = frames.at(-1)!, first = calm ? { ...last, opacity: full(frames[0]).opacity } : frames[0];
  useLayoutEffect(() => {
    const el = box.current as HTMLElement | null; if (!el?.animate) { done.current?.(); return; }
    const at = when(frames), a = el.animate(frames.map((f, i) => ({ offset: at[i], opacity: full(f).opacity, transform: css(calm ? last : f, flips) })), { duration: Math.max(1, ms), delay, easing: `cubic-bezier(${CURVES[curve].join()})`, iterations: times, fill: 'both' });
    a.onfinish = () => done.current?.(); return () => a.cancel();
  }, [key, calm]);
  return <View ref={box} {...rest} style={[style, { opacity: full(first).opacity, transform: css(first, flips) as never }]}>{children}</View>;
}
