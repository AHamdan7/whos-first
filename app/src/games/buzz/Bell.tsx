import { useId } from 'react';
import Svg, { RadialGradient } from 'react-native-svg';
import { Defs, Ellipse, G, M, Path, Stop } from '../art';

// A brass bell like the one on a hotel's desk, seen from a little above: 300 by 260. Its base stays still; the dome, and the button on top, are drawn by themselves, so they can sink when it's pressed.
export const Base = () => <><Ellipse cx={150} cy={214} rx={146} ry={40} fill={M.shade} opacity={.14} /><Ellipse cx={150} cy={208} rx={136} ry={38} fill={M.shade} opacity={.22} /><Ellipse cx={150} cy={198} rx={132} ry={40} fill={M.woodLo} /><Ellipse cx={150} cy={188} rx={132} ry={40} fill={M.wood} /><Ellipse cx={150} cy={186} rx={122} ry={34} fill={M.woodHi} opacity={.55} /><Ellipse cx={150} cy={184} rx={104} ry={27} fill={M.shade} opacity={.35} /></>;
export function Dome() {
  const id = 'b' + useId().replace(/\W/g, '');
  return <><Defs><RadialGradient id={id} cx="36%" cy="24%" r="86%"><Stop offset="0" stopColor={M.ivory} /><Stop offset=".2" stopColor={M.brassHi} /><Stop offset=".58" stopColor={M.brass} /><Stop offset="1" stopColor={M.brassLo} /></RadialGradient></Defs><Path d="M48 172C48 96 92 52 150 52S252 96 252 172C252 190 206 204 150 204S48 190 48 172Z" fill={`url(#${id})`} /><Path d="M48 172C48 190 94 204 150 204S252 190 252 172" fill="none" stroke={M.brassLo} strokeWidth={4} /><Path d="M78 148C80 108 100 84 126 74" fill="none" stroke={M.ivory} strokeWidth={9} strokeLinecap="round" opacity={.55} /><Ellipse cx={150} cy={56} rx={26} ry={9} fill={M.brassLo} /></>;
}
export const Knob = () => <><Path d="M143 32H157V58H143Z" fill={M.brassLo} /><Ellipse cx={150} cy={30} rx={23} ry={12} fill={M.brassLo} /><Ellipse cx={150} cy={26} rx={23} ry={12} fill={M.brass} /><Ellipse cx={146} cy={23} rx={13} ry={5} fill={M.brassHi} /></>;
export const Layer = ({ w, of: Of }: { w: number; of: () => React.ReactNode }) => <Svg width={w} height={w * 260 / 300} viewBox="0 0 300 260"><Of /></Svg>;
/** The whole bell, still. */
export const Bell = ({ w }: { w: number }) => <Svg width={w} height={w * 260 / 300} viewBox="0 0 300 260"><G><Base /><Dome /><Knob /></G></Svg>;
