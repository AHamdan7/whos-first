import { Cloth, Ellipse, M, Shade, Tea } from '../art';
import { Bit, Pic, shows, Tap, Txt } from '../how';
import { Rounds } from '../Options';
import type { Game } from '../types';
import { CountUs } from './Screen';
import * as words from './words';

// The smallest game there is, and the one to copy: words.ts, a picture for the shelf, three small moving ones, a screen for every step, and a line in ../index.ts.
const Art = () => <Cloth><Shade x={150} y={128} w={236} h={92} /><Ellipse cx={150} cy={120} rx={116} ry={45} fill={M.brassLo} /><Ellipse cx={150} cy={115} rx={116} ry={45} fill={M.brass} /><Ellipse cx={150} cy={113} rx={104} ry={38} fill={M.brassHi} opacity={.35} />
  <Tea x={104} y={78} s={.92} /><Tea x={196} y={78} s={.92} /><Tea x={150} y={66} s={.86} /><Tea x={78} y={104} /><Tea x={222} y={104} /><Tea x={150} y={112} s={1.14} /></Cloth>;
const Mine = () => <Pic><Bit x={60} y={40} w={54} h={46} r={12} c="surf" line="ring" /><Bit x={60} y={40} w={50} h={42} go={shows(.34)}><Txt big>3</Txt></Bit><Bit x={60} y={40} w={54} h={46} r={12} c="cta" go={[{ at: 0, opacity: 0 }, { at: .66, opacity: 0 }, { at: .74 }, { at: .96 }, { at: 1, opacity: 0 }]}><Txt big tone="ctai">?</Txt></Bit><Tap x={60} y={44} at={.28} /></Pic>;
/** Everybody's numbers, one after another, with a plus between them. */
const Sum = ({ y, open, at }: { y: number; open?: boolean; at: number }) => <>{['3', '7', '2'].map((n, i) => <Bit key={n} x={14 + i * 29} y={y} w={20} h={26} r={6} c="surf" go={shows(at + i * .08)}><Txt tone={open ? 'ink' : 'mut'}>{open ? n : '?'}</Txt></Bit>)}{[28.5, 57.5, 86.5].map((x, i) => <Bit key={x} x={x} y={y} w={10} h={20} go={shows(at + .04 + i * .08, 0)}><Txt tone="mut">{i < 2 ? '+' : '='}</Txt></Bit>)}</>;
const Guess = () => <Pic><Sum y={24} at={.04} /><Bit x={60} y={58} w={54} h={28} r={14} c="surf" line="ring" /><Bit x={60} y={58} w={50} h={28} go={shows(.56, 0)}><Txt>14</Txt></Bit><Tap x={64} y={60} at={.5} /></Pic>;
const Win = () => <Pic><Sum y={22} open at={.03} /><Bit x={103} y={22} w={24} h={28} go={shows(.3)}><Txt tone="acc">12</Txt></Bit>{[['9', 24], ['14', 60], ['20', 96]].map(([n, x]) => <Bit key={n} x={x as number} y={58} w={30} h={26} r={13} c="surf"><Txt tone="mut">{n as string}</Txt></Bit>)}<Bit x={60} y={58} w={34} h={30} r={15} c="cta" go={[{ at: 0, opacity: 0, scale: .7 }, { at: .48, opacity: 0, scale: .7 }, { at: .58, scale: 1.12 }, { at: .66 }, { at: .96 }, { at: 1, opacity: 0 }]}><Txt tone="ctai">14</Txt></Bit></Pic>;

export const count: Game = { id: 'count', group: 'quick', words, art: Art, how: [Mine, Guess, Win], cfg: { rounds: 3 }, Options: p => <Rounds {...p} of={[2, 3, 5]} />, Screen: CountUs };
