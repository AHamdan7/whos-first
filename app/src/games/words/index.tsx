import { SIGN_PATHS, Cloth, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, shows, Tap } from '../how';
import { Choice } from '../Options';
import type { Cfg, Game } from '../types';
import { useT } from '../../words';
import { SecretWords } from './Screen';
import * as words from './words';
import { seatOf } from '../../rules/seats.js';

// Paper cards laid out on the cloth. Three have been turned over.
const CARDS: [number, number, number, number?][] = [[68, 56, -4], [123, 50, 3, 0], [178, 55, -2], [233, 51, 4], [66, 101, 3], [122, 97, -3], [179, 101, 2, 2], [235, 98, -3, 4], [67, 147, -2, 2], [123, 144, 2], [178, 148, -4, 0], [234, 145, 3]];
const Art = () => <Cloth><Shade x={150} y={166} w={232} h={30} />{CARDS.map(([x, y, turn, k], i) => <G key={i} transform={`translate(${x} ${y}) rotate(${turn})`}><Rect x={-23} y={-15} width={50} height={36} rx={6} fill={M.shade} opacity={.25} /><Rect x={-25} y={-18} width={50} height={36} rx={6} fill={k === undefined ? M.ivory : k === 4 ? M.night : [M.red, M.gold, M.teal, M.blue][k]} />
  {k === undefined ? <Path d={`M${-12 - i % 3 * 2} 0H${10 + i % 4 * 2}`} stroke={M.ink} strokeWidth={4.5} strokeLinecap="round" opacity={.7} /> : k === 4 ? <Path d="M4-9A9 9 0 1 0 10 5 7.500 7.500 0 0 1 4-9Z" fill={M.brass} /> : <Path d={SIGN_PATHS[k]} fill={M.ivory} transform="translate(-10 -10) scale(.84)" />}</G>)}</Cloth>;
const AT = [[24, 22], [60, 22], [96, 22], [24, 46], [60, 46], [96, 46]] as const;
const See = () => <Pic>{AT.map(([x, y], i) => <Bit key={i} x={x} y={y + 6} w={31} h={20} r={5} c="surf" />)}{[0, 4, 5].map(i => <Bit key={i} x={AT[i][0]} y={AT[i][1] + 6} w={31} h={20} r={5} fill={M.red} go={shows(.3, 0)} />)}{[1, 3].map(i => <Bit key={i} x={AT[i][0]} y={AT[i][1] + 6} w={31} h={20} r={5} fill={M.blue} go={shows(.3, 0)} />)}<Bit x={AT[2][0]} y={AT[2][1] + 6} w={31} h={20} r={5} fill={M.night} line="mut" go={shows(.3, 0)} /></Pic>;
const Say1 = () => <Pic><Bit x={60} y={34} w={84} h={34} r={16} c="surf" go={shows(.1)} /><Bit x={46} y={34} w={40} h={7} r={4} c="ink" go={shows(.26, 0)} /><Bit x={86} y={34} w={22} h={22} r={11} c="cta" go={shows(.44, 0)} />{[80, 86, 92].map((x, i) => <Bit key={x} x={x} y={34} w={4} h={4} r={2} c="ctai" go={shows(.46, 0)} />)}<Bit x={40} y={58} w={12} h={12} r={3} c="surf" go={shows(.1)} style={{ transform: [{ rotate: '45deg' }] }} /></Pic>;
const Find = () => <Pic>{AT.map(([x, y], i) => <Bit key={i} x={x} y={y + 6} w={31} h={20} r={5} c="surf" />)}<Bit x={AT[0][0]} y={AT[0][1] + 6} w={31} h={20} r={5} fill={M.red} go={shows(.24, 0)} /><Tap x={AT[0][0]} y={AT[0][1] + 8} at={.16} /><Bit x={AT[4][0]} y={AT[4][1] + 6} w={31} h={20} r={5} fill={M.red} go={shows(.56, 0)} /><Tap x={AT[4][0]} y={AT[4][1] + 8} at={.48} /><Bit x={AT[2][0]} y={AT[2][1] + 6} w={31} h={20} r={5} fill={M.night} line="mut" /></Pic>;

function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words);
  return <><Choice label={t('sides')} of={[{ k: 0, label: t('auto') }, { k: 2, label: '2' }, { k: 3, label: '3' }, { k: 4, label: '4' }]} at={cfg.sides} onPick={sides => set({ ...cfg, sides })} /><Choice label={t('who')} of={[{ k: 'any', label: t('any') }, { k: 'cap', label: t('cap') }]} at={cfg.who} onPick={who => set({ ...cfg, who })} /></>;
}

export const secret: Game = {
  id: 'words', group: 'words', words, art: Art, how: [See, Say1, Find], cfg: { sides: 0, who: 'any' }, Options, role: 'giver', Screen: SecretWords, keep: () => 'all',
  due: (g, me) => { const x = g.seats?.[g.turn]; return !!x && seatOf(g.seats!, me) === g.turn && (g.step === 'clue' ? x.giver === me : g.step === 'guess' && x.giver !== me); },
};
