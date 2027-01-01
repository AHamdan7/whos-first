import { useId } from 'react';
import { View } from 'react-native';
import Svg from 'react-native-svg';
import { useTheme } from '../../ui';
import { Ease } from '../../ui/Ease';
import { Way } from '../../ui/Way';
import { Circle, Defs, Ellipse, G, LinearGradient, M, Path, Rect, Stop } from '../art';
import { B } from './look';
import { Thing } from './things';

export type Item = [kind: number, spot: number, off: number, look: number];
// A wall shelf, a table laid at dusk, and a market stall: 300 by 260, each with three rows to stand things on.
const ROWS = [[{ y: 80, s: 1, w: 57 }, { y: 163, s: 1, w: 57 }, { y: 246, s: 1, w: 57 }], [{ y: 118, s: .8, w: 46 }, { y: 177, s: .92, w: 52 }, { y: 246, s: 1.04, w: 57 }], [{ y: 104, s: .9, w: 56 }, { y: 175, s: .9, w: 56 }, { y: 246, s: .9, w: 56 }]];
export const spotOf = (at: number, spot: number, off = 0) => { const r = ROWS[at][Math.floor(spot / 5)]; return { x: 150 + (spot % 5 - 2) * r.w + off * .7, y: r.y, s: r.s }; };

function Shelf({ id, dark }: { id: string; dark: boolean }) {
  return <><Rect width={300} height={260} fill={dark ? B.wallDark : B.wall} /><Rect width={300} height={260} fill={`url(#${id})`} />{ROWS[0].map(r => <G key={r.y}><Rect x={6} y={r.y + 9} width={288} height={7} fill={M.shade} opacity={.18} /><Path d={`M4 ${r.y - 5}H296L300 ${r.y + 3}H0Z`} fill={B.boardHi} /><Rect x={0} y={r.y + 3} width={300} height={9} fill={B.board} /><Rect x={0} y={r.y + 10} width={300} height={2} fill={B.boardLo} /></G>)}</>;
}
function Table({ id }: { id: string }) {
  return (
    <><Rect width={300} height={100} fill={B.duskLo} /><Path d="M92 90V64A58 58 0 0 1 208 64V90Z" fill={B.dusk} /><Circle cx={172} cy={34} r={10} fill={B.cream} /><Circle cx={177} cy={31} r={9} fill={B.dusk} /><G fill={B.cream}><Circle cx={118} cy={38} r={1.2} /><Circle cx={136} cy={24} r={1} /><Circle cx={150} cy={52} r={1} /><Circle cx={190} cy={60} r={1.2} /></G><Path d="M150 6V88M92 58H208" stroke={M.woodLo} strokeWidth={3} /><Path d="M92 88V64A58 58 0 0 1 208 64V88" stroke={M.wood} strokeWidth={5} fill="none" />
      <Path d="M34 88H266L300 260H0Z" fill={B.linen} /><Path d="M34 88H266L268 96H32Z" fill={B.linenLo} /><Path d="M104 88H196L214 260H86Z" fill={M.red} opacity={.85} /><Path d="M108 88H112L96 260H91ZM188 88H192L209 260H204Z" fill={M.gold} /><Rect width={300} height={260} fill={`url(#${id})`} /></>
  );
}
function Stall({ id, dark }: { id: string; dark: boolean }) {
  return (
    <><Rect width={300} height={260} fill={dark ? B.wallDarkLo : B.wallLo} /><Rect width={300} height={260} fill={`url(#${id})`} />
      {ROWS[2].map(r => <G key={r.y}><Path d={`M4 ${r.y - 7}H296L300 ${r.y + 3}H0Z`} fill={B.crateHi} /><Rect x={0} y={r.y + 3} width={300} height={15} fill={B.crate} /><Path d={`M0 ${r.y + 10}H300M60 ${r.y + 3}V${r.y + 18}M150 ${r.y + 3}V${r.y + 18}M240 ${r.y + 3}V${r.y + 18}`} stroke={B.crateLo} strokeWidth={1.4} opacity={.7} /></G>)}
      {Array.from({ length: 10 }, (_, i) => <Path key={i} d={`M${i * 30} 0H${i * 30 + 30}V22A15 11 0 0 1 ${i * 30} 22Z`} fill={i % 2 ? B.awningHi : B.awning} />)}<Rect width={300} height={5} fill={M.shade} opacity={.16} /></>
  );
}
/** The place, with what stands on it. `lit`: only these spots stay bright. `dark`: the light is out. It never turns round for Arabic: left is left for everyone. */
export function Place({ at, scene = [], dark: out, lit, w }: { at: number; scene?: Item[]; dark?: boolean; lit?: number[]; w: number }) {
  const { dark } = useTheme(), id = 'p' + useId().replace(/\W/g, '');
  return (
    <View aria-hidden style={{ width: w, height: w * 260 / 300, borderRadius: 24, overflow: 'hidden', backgroundColor: B.duskLo }}><Way scene>
      <Svg width={w} height={w * 260 / 300} viewBox="0 0 300 260">
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={M.glass} stopOpacity={dark ? .1 : .3} /><Stop offset="1" stopColor={M.shade} stopOpacity={dark ? .3 : .1} /></LinearGradient></Defs>
        {at === 0 ? <Shelf id={id} dark={dark} /> : at === 1 ? <Table id={id} /> : <Stall id={id} dark={dark} />}
        {scene.map(([k, spot, off, v]) => { const p = spotOf(at, spot, off), on = lit?.includes(spot); return <G key={spot}>{on && <><Ellipse cx={p.x} cy={p.y - 30 * p.s} rx={31 * p.s} ry={38 * p.s} fill={B.flame} opacity={.34} /><Ellipse cx={p.x} cy={p.y - 30 * p.s} rx={31 * p.s} ry={38 * p.s} fill="none" stroke={B.flame} strokeWidth={3} /></>}<Thing k={k} v={v} x={p.x} y={p.y} s={p.s} dim={!!lit && !on} /></G>; })}
      </Svg>
      <Ease from={{ opacity: 1 }} to={{ opacity: out ? 1 : 0 }} ms={out ? 260 : 420} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}><View style={{ flex: 1, backgroundColor: B.duskLo, opacity: .94 }} /></Ease>
    </Way></View>
  );
}
