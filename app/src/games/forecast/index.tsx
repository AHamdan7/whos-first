import { Circle, Cloth, Ellipse, G, M, Path, Shade } from '../art';
import { Bit, Head, Pic, Pict, shows, Tap } from '../how';
import { Rounds } from '../Options';
import type { Game } from '../types';
import { Forecast } from './Screen';
import * as words from './words';

// The cup turned over on its saucer: what the coffee says about us.
const Art = () => <Cloth><Shade x={150} y={156} w={220} h={46} /><Ellipse cx={150} cy={146} rx={104} ry={30} fill={M.edge} /><Ellipse cx={150} cy={141} rx={104} ry={30} fill={M.ivory} /><Ellipse cx={150} cy={140} rx={104} ry={30} fill="none" stroke={M.gold} strokeWidth={2.500} opacity={.85} /><Ellipse cx={150} cy={141} rx={68} ry={18} fill={M.edge} opacity={.6} />
  <Path d="M196 138C214 142 226 148 232 154" stroke={M.woodLo} strokeWidth={6} strokeLinecap="round" opacity={.75} /><Path d="M94 140C96 104 108 72 120 62H180C192 72 204 104 206 140C190 152 110 152 94 140Z" fill={M.ivory} /><Path d="M94 140C96 104 108 72 120 62H134C122 76 114 108 114 147 104 145 97 143 94 140Z" fill={M.edge} opacity={.7} /><Ellipse cx={150} cy={62} rx={30} ry={7} fill={M.edge} /><Ellipse cx={150} cy={61} rx={23} ry={4.600} fill={M.ivory} />
  <Path d="M95 131C112 143 188 143 205 131" fill="none" stroke={M.gold} strokeWidth={3} /><Path d="M197 82C224 76 236 98 216 112 211 116 205 117 202 117" fill="none" stroke={M.ivory} strokeWidth={9} strokeLinecap="round" />
  <G transform="translate(152 102)"><Path d="M-22 0C-12-14 12-14 22 0 12 14-12 14-22 0Z" fill={M.blue} /><Circle r={9.500} fill={M.ivory} /><Circle r={5.500} fill={M.night} /><Circle cx={-2} cy={-2} r={1.800} fill={M.glass} /></G></Cloth>;
const rows = [24, 44, 64];
const Mine = () => <Pic>{rows.map(y => <Bit key={y} x={60} y={y} w={88} h={15} r={8} c="surf" />)}<Head x={92} y={44} d={12} c="acc" go={shows(.48, 0)} /><Tap x={64} y={46} at={.42} /></Pic>;
const Most = () => <Pic>{rows.map(y => <Bit key={y} x={60} y={y} w={88} h={15} r={8} c="surf" />)}<Head x={92} y={44} d={12} c="acc" /><Bit x={60} y={24} w={88} h={15} r={8} c="cta" go={shows(.5, 0)} /><Bit x={92} y={24} w={16} h={15} go={shows(.5, 0)}><Pict name="people" tone="ctai" size={14} /></Bit><Tap x={64} y={26} at={.44} /></Pic>;
const Score = () => <Pic>{[78, 44, 22].map((w, i) => <Bit key={w} x={14 + w / 2} y={rows[i]} w={w} h={13} r={7} c={i ? 'mut' : 'cta'} go={[{ at: 0, opacity: 0, x: -18 }, { at: .08 + i * .06, opacity: 0, x: -18 }, { at: .34 + i * .06 }, { at: .96 }, { at: 1, opacity: 0 }]} />)}<Bit x={104} y={24} w={20} h={20} r={10} c="acc" go={shows(.56)}><Pict name="tick" tone="bg" size={13} /></Bit></Pic>;

export const forecast: Game = { id: 'forecast', group: 'party', words, art: Art, how: [Mine, Most, Score], cfg: { rounds: 6 }, Options: p => <Rounds {...p} of={[4, 6, 8]} />, Screen: Forecast };
