import { createContext, useContext, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { Icon, radius, Say, useTheme, type IconName } from '../ui';
import { Keys, type Frame } from '../ui/moves';
import type { Colours } from '../ui/theme';
import { Way } from '../ui/Way';

// The small moving pictures that teach a game: a stage of 120 by 80, and a few things on it that all take the same time and play three times.
export const TURN = 3000;       // ms, once round
const TIMES = 3;
/** How wide the small pictures are, set by whoever shows them. */
export const PicSize = createContext(108);
/** The stage. */
export function Pic({ children }: { children: ReactNode }) {
  const { color: c } = useTheme(), size = useContext(PicSize);
  return <View aria-hidden style={{ width: size, height: size / 1.5, borderRadius: radius.small, backgroundColor: c.surf2, overflow: 'hidden' }}><Way scene style={{ position: 'absolute', left: (size - 120) / 2, top: (size / 1.5 - 80) / 2, width: 120, height: 80, transform: [{ scale: size / 120 }] }}>{children}</Way></View>;
}
type BitProps = { x: number; y: number; w?: number; h?: number; r?: number; c?: keyof Colours; line?: keyof Colours; fill?: string; /** What it does, from 0 to 1. Each place is added to x and y. */ go?: Frame[]; curve?: 'out' | 'both' | 'even' | 'travel'; children?: ReactNode; style?: ViewStyle };
/** One thing on the stage. x and y are its middle. */
export function Bit({ x, y, w = 24, h = 24, r = 6, c: k, line, fill, go, curve = 'both', children, style }: BitProps) {
  const { color: c } = useTheme(), look: ViewStyle = { position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, backgroundColor: fill ?? (k && c[k]), borderWidth: line ? 2 : 0, borderColor: line && c[line], alignItems: 'center', justifyContent: 'center', ...style };
  return go ? <Keys frames={go} ms={TURN} times={TIMES} curve={curve === 'both' ? 'even' : curve} style={look}>{children}</Keys> : <View style={look}>{children}</View>;
}
/** Appears at `at` and stays until the turn ends. */
export const shows = (at: number, y = 6): Frame[] => [{ at: 0, opacity: 0, y }, { at, opacity: 0, y }, { at: Math.min(.98, at + .08), opacity: 1 }, { at: .96, opacity: 1 }, { at: 1, opacity: 0 }];
export const fades = (at: number): Frame[] => [{ at: 0 }, { at }, { at: Math.min(1, at + .08), opacity: 0 }, { at: 1, opacity: 0 }];
/** A fingertip that comes and presses at `at`. */
export function Tap({ x, y, at }: { x: number; y: number; at: number }) {
  return <><Bit x={x} y={y} w={30} h={30} r={15} line="ring" go={[{ at: 0, opacity: 0, scale: .4 }, { at, opacity: 0, scale: .4 }, { at: at + .03, opacity: .9, scale: .5 }, { at: at + .14, opacity: 0, scale: 1.3 }, { at: 1, opacity: 0 }]} /><Bit x={x} y={y} w={18} h={18} r={9} c="ink" go={[{ at: 0, opacity: 0, x: 12, y: 14 }, { at: Math.max(.01, at - .16), opacity: 0, x: 12, y: 14 }, { at: at - .03, opacity: .55 }, { at, opacity: .8, scale: .78 }, { at: at + .05, opacity: .55 }, { at: at + .16, opacity: 0, y: 8 }, { at: 1, opacity: 0 }]} /></>;
}
/** A digit or a letter on something. */
export const Txt = ({ children, tone = 'ink', big }: { children: string; tone?: keyof Colours; big?: boolean }) => <Say kind={big ? 'h2' : 'h3'} num tone={tone} most={1}>{children}</Say>;
export const Pict = ({ name, tone = 'ink', size = 18 }: { name: IconName; tone?: keyof Colours; size?: number }) => <Icon name={name} tone={tone} size={size} />;
/** A person: head and shoulders in a circle, in one of the lounge's colours. */
export function Head({ x, y, d = 20, c: k = 'mut', go }: { x: number; y: number; d?: number; c?: keyof Colours; go?: Frame[] }) {
  const { color: c } = useTheme(), part = (w: number, h: number, top: number): ViewStyle => ({ position: 'absolute', left: (d - w * d) / 2, top: top * d, width: w * d, height: h * d, borderRadius: w * d / 2, backgroundColor: c.surf });
  return <Bit x={x} y={y} w={d} h={d} r={d / 2} c={k} go={go} style={{ overflow: 'hidden' }}><View style={part(.38, .38, .17)} /><View style={part(.72, .6, .63)} /></Bit>;
}
