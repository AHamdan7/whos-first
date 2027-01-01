import { useId, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SIGN_PATHS } from '../ui/CardArt';
import { useTheme } from '../ui';
import { Way } from '../ui/Way';
import { STUFF as M } from './look';

// Every picture on the shelf is the same table from a little above, in this person's cloth and light, with one thing on it.
/** The cloth under the lamp, 300 by 200. Draw on it with the pieces below. */
export function Cloth({ children }: { children: ReactNode }) {
  const { color: c, dark } = useTheme(), id = 'a' + useId().replace(/\W/g, '');
  return (
    <View aria-hidden style={{ width: '100%', aspectRatio: 1.5, backgroundColor: c.table, overflow: 'hidden' }}><Way scene>
      <Svg width="100%" height="100%" viewBox="0 0 300 200">
        <Defs><RadialGradient id={id} cx="50%" cy="34%" r="80%"><Stop offset="0" stopColor={M.glass} stopOpacity={dark ? .2 : .34} /><Stop offset=".55" stopColor={M.glass} stopOpacity={0} /><Stop offset="1" stopColor={M.shade} stopOpacity={dark ? .48 : .2} /></RadialGradient></Defs>
        <Rect width={300} height={200} fill={`url(#${id})`} />{children}
      </Svg></Way>
    </View>
  );
}
/** Something in the colour of this person's own cloth, a little lighter or darker than the table it stands on: the ball, the green, the front of the ramp. */
export function Mine({ d, light = .16 }: { d: string; light?: number }) { const { color: c } = useTheme(); return <><Path d={d} fill={c.table} /><Path d={d} fill={light > 0 ? M.glass : M.shade} opacity={Math.abs(light)} /></>; }
/** What a thing throws on the cloth. */
export const Shade = ({ x, y, w, h = w * .34, o = .3 }: { x: number; y: number; w: number; h?: number; o?: number }) => <><Ellipse cx={x} cy={y} rx={w / 2 + 4} ry={h / 2 + 3} fill={M.shade} opacity={o * .45} /><Ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={M.shade} opacity={o} /></>;
/** A playing card lying on the cloth. `sign` 0 to 3, or a back. */
export function Lay({ x, y, turn = 0, s = 1, sign, back }: { x: number; y: number; turn?: number; s?: number; sign?: number; back?: boolean }) {
  const { color: c } = useTheme(), fill = [M.red, M.gold, M.teal, M.blue][sign ?? 0];
  return (
    <G transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}><Rect x={-33} y={-48} width={70} height={102} rx={8} fill={M.shade} opacity={.28} /><Rect x={-35} y={-51} width={70} height={102} rx={8} fill={M.ivory} />
      {back ? <><Rect x={-31} y={-47} width={62} height={94} rx={6} fill={c.backc} /><Rect x={-27} y={-43} width={54} height={86} rx={4} fill="none" stroke={c.trim} strokeWidth={1.3} opacity={.8} /><Path d="M0-14 4-4 14 0 4 4 0 14-4 4-14 0-4-4Z" fill={c.trim} /></>
        : <><Rect x={-31} y={-47} width={62} height={94} rx={6} fill={fill} /><Path d={SIGN_PATHS[sign ?? 0]} fill={sign === 1 ? M.ink : M.ivory} transform="translate(-21.6 -21.6) scale(1.8)" /></>}
    </G>
  );
}
/** A glass of tea. */
export function Tea({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}><Shade x={0} y={31} w={56} h={17} /><Ellipse cx={0} cy={29} rx={27} ry={8} fill={M.brassLo} /><Ellipse cx={0} cy={27} rx={27} ry={8} fill={M.brass} /><Ellipse cx={0} cy={26.4} rx={20} ry={5.4} fill={M.brassHi} opacity={.6} />
      <Path d="M-15-26C-12-12-9-4-13 8-16 20-10 27 0 27S16 20 13 8C9-4 12-12 15-26Z" fill={M.glass} opacity={.3} /><Path d="M-13.4-17C-11-8-8-3-11.5 8.5-14 19-9 25 0 25S14 19 11.5 8.5C8-3 11-8 13.4-17Z" fill={M.tea} /><Path d="M-10 10C-11.500 18-8 22-3 23" fill="none" stroke={M.teaHi} strokeWidth={3} strokeLinecap="round" opacity={.8} />
      <Ellipse cx={0} cy={-17} rx={13.4} ry={3.6} fill={M.teaHi} /><Ellipse cx={0} cy={-26} rx={15} ry={4} fill="none" stroke={M.glass} strokeWidth={1.6} opacity={.8} /></G>
  );
}
/** A small ivory tile, lying down, for a letter or a number. Only digits and Latin letters: Skia and Svg can't join Arabic ones. */
export const Tile = ({ x, y, w = 40, turn = 0, children }: { x: number; y: number; w?: number; turn?: number; children?: ReactNode }) => <G transform={`translate(${x} ${y}) rotate(${turn})`}><Rect x={-w / 2 + 2} y={-w / 2 + 4} width={w} height={w} rx={w * .2} fill={M.shade} opacity={.3} /><Rect x={-w / 2} y={-w / 2 + 2} width={w} height={w} rx={w * .2} fill={M.edge} /><Rect x={-w / 2} y={-w / 2} width={w} height={w} rx={w * .2} fill={M.ivory} />{children}</G>;
export { Circle, Defs, Ellipse, G, LinearGradient, M, Path, Rect, Stop, SIGN_PATHS };
