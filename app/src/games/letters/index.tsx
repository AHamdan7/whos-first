import { View } from 'react-native';
import { Chip, Chips, Say, space, toast } from '../../ui';
import { useT } from '../../words';
import { Cloth, Circle, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, Pict, shows, Tap, Txt } from '../how';
import { Choice, Rounds } from '../Options';
import type { Cfg, Game } from '../types';
import { Letters } from './Screen';
import { box, BOXES, USUAL } from './words';
import * as words from './words';

// Two tiles on a sheet with boxes to fill, and the pencil.
const Brick = ({ x, y, turn, children }: { x: number; y: number; turn: number; children: React.ReactNode }) => <G transform={`translate(${x} ${y}) rotate(${turn})`}><Rect x={-35} y={-33} width={74} height={76} rx={14} fill={M.shade} opacity={.3} /><Rect x={-36} y={-36} width={72} height={76} rx={14} fill={M.edge} /><Rect x={-36} y={-36} width={72} height={69} rx={14} fill={M.ivory} />{children}</G>;
const Art = () => <Cloth><Shade x={150} y={158} w={210} h={34} /><G transform="translate(150 104) rotate(-3)"><Rect x={-96} y={-66} width={192} height={132} rx={8} fill={M.paper} />{[-44, -14, 16, 46].map((y, i) => <G key={y}><Rect x={-84} y={y - 9} width={18} height={18} rx={4} fill="none" stroke={M.edge} strokeWidth={2.5} /><Path d={`M-54 ${y}H${[20, 62, 44, 70][i]}`} stroke={M.ink} strokeWidth={4} strokeLinecap="round" opacity={.2} /></G>)}</G>
  <Brick x={112} y={92} turn={-10}><Path d="M-15 19 0-21 15 19M-9.500 6H9.500" fill="none" stroke={M.ink} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" /></Brick>
  <Brick x={196} y={104} turn={9}><Path d="M-20-6C-22 13-10 14 0 14S22 13 20-6" fill="none" stroke={M.ink} strokeWidth={7.5} strokeLinecap="round" /><Circle cx={0} cy={25} r={4.6} fill={M.ink} /></Brick>
  <Shade x={232} y={166} w={78} h={10} o={.2} /><G transform="translate(236 156) rotate(-68)"><Rect x={-5} y={-44} width={10} height={74} fill={M.red} /><Rect x={-5} y={-52} width={10} height={9} rx={3} fill={M.brassHi} /><Path d="M-5 30H5L0 46Z" fill={M.paper} /><Path d="M-1.700 40.500H1.700L0 46Z" fill={M.ink} /></G></Cloth>;
const Turn = () => <Pic><Bit x={60} y={40} w={46} h={50} r={10} c="backc" line="trim" go={[{ at: 0 }, { at: .22, turn: -4 }, { at: .28, turn: 4 }, { at: .34 }, { at: .4, scale: .1, opacity: 1 }, { at: .41, scale: .1, opacity: 0 }, { at: 1, opacity: 0 }]} /><Bit x={60} y={40} w={46} h={50} r={10} c="surf" line="ring" go={[{ at: 0, scale: .1, opacity: 0 }, { at: .41, scale: .1, opacity: 0 }, { at: .42, scale: .1 }, { at: .5, scale: 1.08 }, { at: .56 }, { at: .96 }, { at: 1, opacity: 0 }]}><Txt big>B</Txt></Bit></Pic>;
const Fill = () => <Pic>{[22, 42, 62].map((y, i) => <Bit key={y} x={60} y={y} w={92} h={15} r={7} c="surf"><Bit x={30 + [6, 0, 9][i]} y={7.5} w={[48, 36, 54][i]} h={5} r={3} c="ink" go={shows(.1 + i * .22, 0)} /></Bit>)}{[22, 42, 62].map((y, i) => <Bit key={y} x={100} y={y} w={14} h={14} r={7} go={shows(.2 + i * .22, 0)}><Pict name="tick" size={12} tone="ok" /></Bit>)}</Pic>;
const Only = () => <Pic><Bit x={60} y={24} w={88} h={22} r={9} c="surf" /><Bit x={42} y={24} w={36} h={6} r={3} c="ink" /><Bit x={88} y={24} w={28} h={18} r={9} c="cta" go={shows(.3)}><Txt tone="ctai">10</Txt></Bit><Bit x={60} y={56} w={88} h={22} r={9} c="surf" go={[{ at: 0, y: -4, x: 3 }, { at: .5 }, { at: 1 }]} /><Bit x={62} y={60} w={88} h={22} r={9} c="surf" line="line" /><Bit x={42} y={60} w={30} h={6} r={3} c="mut" /><Bit x={88} y={60} w={24} h={18} r={9} c="surf2" go={shows(.56)}><Txt tone="mut">5</Txt></Bit></Pic>;

const SECS = [60, 90, 120, 180] as const, clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words), on = (cfg.cats ?? USUAL) as string[];
  const turn = (c: string) => { const n = on.includes(c) ? on.filter(x => x !== c) : BOXES.filter(x => x === c || on.includes(x)); if (n.length < 3) toast(t('least')); else set({ ...cfg, cats: n }); };
  return (
    <>
      <Rounds cfg={cfg} set={set} of={[1, 2, 3, 5]} />
      <Choice label={t('script')} of={[{ k: 'both', label: t('both') }, { k: 'en', label: t('en') }, { k: 'ar', label: t('ar') }]} at={cfg.script} onPick={script => set({ ...cfg, script })} />
      <Choice label={t('time')} of={SECS.map(k => ({ k, label: clock(k) }))} at={cfg.secs} onPick={secs => set({ ...cfg, secs })} />
      <View style={{ gap: space.small }}><Say bold>{t('boxes')}</Say><Chips>{BOXES.map(k => <Chip key={k} many on={on.includes(k)} onPress={() => turn(k)}>{t(box(k))}</Chip>)}</Chips></View>
    </>
  );
}

export const letters: Game = {
  id: 'letters', group: 'words', words, art: Art, how: [Turn, Fill, Only], cfg: { rounds: 2, script: 'both', secs: 120, cats: USUAL }, Options, Screen: Letters,
  keep: g => g.round + (g.step === 'write' || g.step === 'hold' ? 'write' : g.step + (g.ci ?? '')), due: (g, me) => g.step === 'write' && !g.got.includes(me),
};
