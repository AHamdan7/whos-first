import { Drawings } from '../../ui/draw/Drawings';
import { INK } from '../../ui/draw/look';
import { useT } from '../../words';
import { Cloth, G, M, Path, Rect, Shade } from '../art';
import { Bit, Head, Pic, shows, Tap } from '../how';
import { Rounds } from '../Options';
import type { Cfg, Game } from '../types';
import { Blind } from './Screen';
import * as words from './words';

// An embroidered sleeping mask lying on a sheet of paper with a wandering line that fades away.
const Art = () => <Cloth><G transform="rotate(4 150 104)"><Rect x={66} y={34} width={172} height={138} rx={5} fill={M.shade} opacity={.22} /><Rect x={62} y={30} width={172} height={138} rx={5} fill={M.paper} />
  <Path d="M84 62C98 44 118 50 112 66S86 84 100 92 132 78 142 60" fill="none" stroke={INK[1]} strokeWidth={6} strokeLinecap="round" /><Path d="M142 60C150 46 168 46 172 58" fill="none" stroke={INK[1]} strokeWidth={6} strokeLinecap="round" opacity={.55} /><Path d="M172 58C176 72 190 76 202 66" fill="none" stroke={INK[1]} strokeWidth={6} strokeLinecap="round" opacity={.2} /></G>
  <Shade x={150} y={156} w={150} h={26} /><G transform="rotate(-6 150 128)"><Path d="M50 116C74 112 80 108 92 108M250 116C226 112 220 108 208 108" fill="none" stroke={M.brassLo} strokeWidth={6} strokeLinecap="round" /><Path d="M88 112C100 98 128 98 150 106 172 98 200 98 212 112 218 138 200 158 178 156 164 155 158 142 150 142S136 155 122 156C100 158 82 138 88 112Z" fill={M.blue} /><Path d="M94 114C106 104 130 104 150 112 170 104 194 104 206 114" fill="none" stroke={M.brassHi} strokeWidth={2.500} strokeDasharray="5 5" />
  <Path d="M104 130C112 138 126 138 134 130M166 130C174 138 188 138 196 130" fill="none" stroke={M.brassHi} strokeWidth={3.500} strokeLinecap="round" /><Path d="M107 134 103 140M119 137V144M131 134 135 140M169 134 165 140M181 137V144M193 134 197 140" stroke={M.brassHi} strokeWidth={2.500} strokeLinecap="round" /></G></Cloth>;
const Same = () => <Pic>{[28, 60, 92].map((x, i) => <Bit key={x} x={x} y={44} w={28} h={30} r={3} fill={M.paper} go={shows(.06 + i * .07)}><Bit x={14} y={15} w={14} h={10} r={5} fill={INK[[1, 6, 4][i]]} go={shows(.3 + i * .1, 0)} /></Bit>)}{[28, 60, 92].map((x, i) => <Head key={x} x={x} y={18} d={16} c={i === 1 ? 'acc' : 'mut'} />)}</Pic>;
const Gone = () => <Pic><Bit x={60} y={40} w={66} h={58} r={5} fill={M.paper} />{[[40, 46], [48, 36], [57, 32], [66, 36], [73, 46], [80, 52]].map(([x, y], i) => <Bit key={i} x={x} y={y} w={10} h={10} r={5} fill={INK[1]} go={[{ at: 0, opacity: 0 }, { at: .12 + i * .1, opacity: 0 }, { at: .15 + i * .1, opacity: 1 }, { at: .36 + i * .1, opacity: 0 }, { at: 1, opacity: 0 }]} />)}</Pic>;
const Best = () => <Pic>{[36, 84].map((x, i) => <Bit key={x} x={x} y={40} w={38} h={40} r={4} fill={M.paper} line={i ? 'ring' : undefined}><Bit x={17} y={18} w={18} h={12} r={6} fill={INK[i ? 4 : 1]} /></Bit>)}<Tap x={92} y={50} at={.4} /><Head x={98} y={24} d={18} c="acc" go={shows(.46, 0)} /></Pic>;
const Options = ({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) => { const { t } = useT(words); return <Rounds cfg={cfg} set={set} of={[1, 2, 3, 4]} label={t('rounds')} />; };
export const blindDraw: Game = { id: 'draw', group: 'party', words, art: Art, how: [Same, Gone, Best], cfg: { rounds: 2 }, Options, Screen: Blind, After: Drawings, keep: g => g.round + (g.step === 'hold' ? 'draw' : g.step) };
