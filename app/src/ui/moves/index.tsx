import { Children, useRef, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useClimb } from '../climb';
import { Say, type SayProps } from '../Say';
import { grouped } from '../places';
import { time, useCalm } from '../theme/motion';
import { useTheme } from '../theme';
import { arc, type Frame } from './frames';
import { Keys } from './Keys';

export { arc, type Frame } from './frames';
export { Glide, type GlideProps } from './Glide';
export { Keys } from './Keys';
// Movements that several games use. Play each one in the gallery. Not for Home: see the note on the first download in CONTEXT.

type Spot = Frame & { x: number; y: number };
/** Something goes from one place to another, along a slight curve, and stays there until you take it away (`onDone`). Places are measured from the top left of what it's in. */
export const Fly = ({ from, to, ms = time.card, delay = 0, lift, onDone, children, style }: { from: Spot; to: Spot; ms?: number; delay?: number; lift?: number; onDone?(): void; children: ReactNode; style?: StyleProp<ViewStyle> }) =>
  <Keys frames={arc(from, to, lift)} ms={ms} delay={delay} curve="travel" onDone={onDone} style={[{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }, style]}>{children}</Keys>;

/** A card or tile with two sides. Change `up` and it turns over. */
export function Flip({ up, front, back, ms = time.card, delay = 0, onDone }: { up: boolean; front: ReactNode; back: ReactNode; ms?: number; delay?: number; onDone?(): void }) {
  const was = useRef(up), turned = useRef(false); if (was.current !== up) { was.current = up; turned.current = true; }
  const t = turned.current ? ms : 1, hide = { backfaceVisibility: 'hidden' } as const;
  return (
    <View>
      <Keys frames={turned.current ? [{ flip: up ? 180 : 0 }, { flip: up ? 360 : 180 }] : [{ flip: up ? 360 : 180 }, { flip: up ? 360 : 180 }]} ms={t} delay={turned.current ? delay : 0} curve="both" style={hide} onDone={turned.current ? onDone : undefined}>{front}</Keys>
      <Keys frames={turned.current ? [{ flip: up ? 0 : -180 }, { flip: up ? 180 : 0 }] : [{ flip: up ? 180 : 0 }, { flip: up ? 180 : 0 }]} ms={t} delay={turned.current ? delay : 0} curve="both" style={[hide, { position: 'absolute', top: 0, left: 0 }]}>{back}</Keys>
    </View>
  );
}

/** A card that arrives face down and turns over, once. */
export function TurnOver({ front, back, ms = time.card, delay = 0, onDone }: { front: ReactNode; back: ReactNode; ms?: number; delay?: number; onDone?(): void }) {
  const hide = { backfaceVisibility: 'hidden' } as const;
  return <View><Keys frames={[{ flip: 180 }, { flip: 360 }]} ms={ms} delay={delay} curve="both" style={hide} onDone={onDone}>{front}</Keys><Keys frames={[{ flip: 0 }, { flip: 180 }]} ms={ms} delay={delay} curve="both" style={[hide, { position: 'absolute', top: 0, left: 0 }]}>{back}</Keys></View>;
}

/** A number climbing to its new value. `from` is where it starts the first time; without it, it starts there already. */
export function Count({ n, from, ms, delay, ...say }: { n: number; from?: number; ms?: number; delay?: number } & Omit<SayProps, 'children'>) { return <Say num {...say}>{grouped(useClimb(n, from, ms, delay))}</Say>; }

/** A few things coming in one after another, the first time they're shown. Never round the rows of a long list. */
export const Arrive = ({ children, gap = 70, y = 14, style }: { children: ReactNode; gap?: number; y?: number; style?: StyleProp<ViewStyle> }) => <>{Children.toArray(children).map((c, i) => <Keys key={(c as { key?: string }).key ?? i} frames={[{ y, opacity: 0 }, {}]} ms={320} delay={i * gap} style={style}>{c}</Keys>)}</>;

/** "Not that one": a tiny shake each time `go` changes. */
export function Nudge({ go, children, style }: { go: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Keys frames={go ? [{}, { x: -7 }, { x: 6 }, { x: -4 }, { x: 2 }, {}] : [{}, {}]} ms={go ? 300 : 1} curve="even" again={go} style={style}>{children}</Keys>;
}

/** A short celebration in this person's own colours: moons, cards and stars, out from the middle and gone. Put it in the middle of what it celebrates. */
export function Burst({ go = 1, n = 16, far = 120, ms = 1000 }: { go?: number; n?: number; far?: number; ms?: number }) {
  const { color: c } = useTheme(), calm = useCalm(); if (!go || calm) return null;
  return (
    <View aria-hidden style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => { const a = (i + (i % 3) * .21) / n * Math.PI * 2, d = far * (.62 + .38 * ((i * 37) % 10) / 10), x = Math.cos(a) * d, y = Math.sin(a) * d * .82, s = [7, 10, 6][i % 3];
        return <Keys key={i} again={go} ms={ms} delay={(i % 4) * 22} frames={[{ scale: .2, opacity: 0 }, { at: .12, x: x * .45, y: y * .45, scale: 1 }, { at: .55, x, y, turn: 90 + i * 24 }, { at: 1, x: x * 1.06, y: y + 34, turn: 150 + i * 30, scale: .5, opacity: 0 }]}
          style={{ position: 'absolute', left: -s / 2, top: -s / 2, width: s, height: i % 3 === 1 ? s * 1.45 : s, borderRadius: i % 3 === 1 ? 2 : s, backgroundColor: [c.acc, c.ring, c.mk2][i % 3] }} />; })}
    </View>
  );
}
