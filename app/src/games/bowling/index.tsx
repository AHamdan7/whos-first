import { View } from 'react-native';
import { course, sheet, turn } from '../../rules/courses/bowling.js';
import { sport, type Under } from '../../stage/Sport';
import { radius, Say, space, useTheme } from '../../ui';
import { useT } from '../../words';
import { Circle, Cloth, Ellipse, G, M, Mine, Path, Shade } from '../art';
import { Bit, Pic } from '../how';
import { Choice } from '../Options';
import type { Game } from '../types';
import * as words from './words';

// --- the shelf: three pins and a ball on the boards ---
const PIN = 'M0 0 C-7 0 -8.5 -4 -9 -10 C-12 -24 -13.5 -33 -12 -44 C-10.5 -56 -4.6 -62 -4.8 -72 C-5 -78 -8.2 -82 -8 -89 C-7.6 -97 -3.6 -100 0 -100 C3.6 -100 7.6 -97 8 -89 C8.2 -82 5 -78 4.8 -72 C4.6 -62 10.5 -56 12 -44 C13.5 -33 12 -24 9 -10 C8.5 -4 7 0 0 0 Z';
const Pin = ({ x, y, s }: { x: number; y: number; s: number }) => <G transform={`translate(${x} ${y}) scale(${s})`}><Ellipse cx={4} cy={0} rx={15} ry={4} fill={M.shade} opacity={.35} /><Path d={PIN} fill={M.ivory} /><Path d="M3 -99.6 C7 -98 8 -94 8 -89 C8.2 -82 5 -78 4.8 -72 C4.6 -62 10.5 -56 12 -44 C13.5 -33 12 -24 9 -10 C8.5 -4 7 0 1 0 C6 -14 6 -34 4 -48 C2 -60 1 -70 2 -80 C3 -88 4 -94 3 -99.6 Z" fill={M.edge} opacity={.75} /><Path d="M-4.9 -73.5 L4.9 -73.5 L5.5 -77 L-5.5 -77 Z M-5.4 -66 L5.4 -66 L4.9 -69.5 L-4.9 -69.5 Z" fill={M.red} /></G>;
const Art = () => <Cloth><Path d="M0 104 L300 104 L300 200 L0 200 Z" fill={M.woodHi} />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <Path key={i} d={`M${150 + (i - 4) * 38} 104 L${150 + (i - 4) * 82} 200`} stroke={M.wood} strokeWidth={1.4} />)}<Path d="M0 104 L300 104" stroke={M.brassLo} strokeWidth={2} /><Pin x={186} y={140} s={1.02} /><Pin x={238} y={140} s={1.02} /><Pin x={212} y={156} s={1.2} /><Shade x={92} y={180} w={104} /><Mine d="M46 134 A46 46 0 1 0 138 134 A46 46 0 1 0 46 134 Z" light={-.12} /><Path d="M48 128 C66 104 84 150 100 126 C114 106 128 118 137 126" stroke={M.brassHi} strokeWidth={7} fill="none" strokeLinecap="round" /><Path d="M56 156 C74 140 90 176 112 156 C120 148 128 150 132 152" stroke={M.brassHi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.7} /><Ellipse cx={75} cy={111} rx={17} ry={11} fill={M.glass} opacity={.35} transform="rotate(-32 75 111)" />{[[103, 100], [114, 108], [101, 112]].map(([x, y]) => <Ellipse key={x} cx={x} cy={y} rx={4.6} ry={4} fill={M.night} />)}</Cloth>;

// --- how to play ---
const Lane = () => <><Bit x={60} y={40} w={68} h={92} r={0} fill={M.woodLo} /><Bit x={60} y={40} w={56} h={92} r={0} fill={M.woodHi} />{[-14, 0, 14].map(x => <Bit key={x} x={60 + x} y={40} w={1} h={92} r={0} fill={M.wood} />)}</>;
const PINS = [[60, 26], [53, 19], [67, 19], [46, 12], [60, 12], [74, 12]];
const Pins = ({ fall }: { fall?: number }) => <>{PINS.map(([x, y], i) => <Bit key={i} x={x} y={y} w={7.5} h={7.5} r={4} fill={M.ivory} go={fall ? [{ at: 0 }, { at: fall + i * .012 }, { at: fall + .14 + i * .012, x: (x - 60) * .9 + (i % 2 ? 4 : -4), y: -9, opacity: 0 }, { at: 1, x: (x - 60) * .9, y: -9, opacity: 0 }] : undefined} />)}</>;
const Slide = () => <Pic><Lane /><Pins /><Bit x={60} y={64} w={16} h={16} r={8} c="table" line="line" go={[{ at: 0, x: -16 }, { at: .2, x: -16 }, { at: .45, x: 15 }, { at: .6, x: 15 }, { at: .8, x: 4 }, { at: 1, x: 4 }]} /><Bit x={60} y={66} w={18} h={18} r={9} line="ink" go={[{ at: 0, x: -16, opacity: 0 }, { at: .12, x: -16 }, { at: .2, x: -16 }, { at: .45, x: 15 }, { at: .6, x: 15 }, { at: .8, x: 4 }, { at: .92, x: 4 }, { at: 1, x: 4, opacity: 0 }]} /></Pic>;
const Flick = () => <Pic><Lane /><Pins fall={.62} /><Bit x={60} y={64} w={16} h={16} r={8} c="table" line="line" go={[{ at: 0 }, { at: .28 }, { at: .36, x: 8, y: -12, scale: .92 }, { at: .48, x: 12, y: -26, scale: .8 }, { at: .62, x: 2, y: -40, scale: .68 }, { at: .7, x: -3, y: -50, scale: .6, opacity: 0 }, { at: 1, x: -3, y: -50, scale: .6, opacity: 0 }]} /><Bit x={60} y={68} w={18} h={18} r={9} line="ink" go={[{ at: 0, opacity: 0 }, { at: .14 }, { at: .26 }, { at: .36, x: 5, y: -22 }, { at: .46, x: 5, y: -30, opacity: 0 }, { at: 1, x: 5, y: -30, opacity: 0 }]} /></Pic>;
const Two = () => <Pic><Bit x={60} y={40} w={96} h={92} r={0} fill={M.woodHi} />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const r = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3, j = i - r * (r + 1) / 2, at = i === 6 || i === 9 ? .66 : .24; return <Bit key={i} x={60 + (j - r / 2) * 22} y={62 - r * 15} w={11} h={11} r={6} fill={M.ivory} go={[{ at: 0 }, { at: at + r * .02 }, { at: at + .08 + r * .02, scale: .3, opacity: 0 }, { at: 1, scale: .3, opacity: 0 }]} />; })}{[0, 1].map(i => <Bit key={i} x={60} y={70} w={15} h={15} r={8} c="table" line="line" go={[{ at: 0, opacity: 0, y: 18 }, { at: .08 + i * .42, opacity: 0, y: 18 }, { at: .12 + i * .42, y: 10 }, { at: .26 + i * .42, x: i ? 30 : 0, y: -46 }, { at: .3 + i * .42, x: i ? 30 : 0, y: -56, opacity: 0 }, { at: 1, opacity: 0, x: i ? 30 : 0, y: -56 }]} />)}</Pic>;

// --- the score sheet, along the top: five frames at a time ---
const mark = (n: number, i: number, balls: number[], left: number) => n === 10 && left === 10 ? 'X' : n === left ? '/' : n ? String(n) : '–';
/** What's written for each ball of a frame: X, / or a number. */
export const marks = (balls: number[]) => { let left = 10; return balls.map((n, i) => { const m = mark(n, i, balls, left); left = left - n || 10; return m; }); };
const Sheet: Under = ({ list, g, total }) => {
  const { color: c } = useTheme(), { t } = useT(words), n = g.cfg.frames as number, all = sheet(list, n), now = turn(list, n)?.frame ?? n - 1, from = Math.floor(now / 5) * 5, read = all.map((f, i) => f.balls.length ? t('frame', { n: i + 1, balls: marks(f.balls).map(m => m === 'X' ? t('strike') : m === '/' ? t('spare') : m === '–' ? '0' : m).join(' '), sum: f.sum ?? '' }) : '').filter(Boolean).join('. ');
  return (
    <View testID="sheet" accessible accessibilityRole="image" accessibilityLabel={`${t('frame.now', { n: now + 1, of: n })}. ${t('sheet', { list: read })} ${t('total')}: ${total}`} style={{ flexDirection: 'row', width: '100%', maxWidth: 440, alignSelf: 'center', borderRadius: radius.small, borderWidth: 1, borderColor: c.line, backgroundColor: c.surf + 'F7', overflow: 'hidden' }}>
      {all.slice(from, from + 5).map((f, j) => { const i = from + j, m = marks(f.balls), last = i === n - 1, boxes = last ? 3 : 2, at = last ? m : m[0] === 'X' ? ['', 'X'] : m; return (
        <View key={i} style={{ flex: last ? 1.35 : 1, borderStartWidth: j ? 1 : 0, borderColor: c.line, backgroundColor: i === now ? c.surf2 : undefined }}>
          <View style={{ flexDirection: 'row' }}>{Array.from({ length: boxes }, (_, b) => <View key={b} style={{ flex: 1, height: 22, alignItems: 'center', justifyContent: 'center', borderStartWidth: b ? 1 : 0, borderBottomWidth: 1, borderColor: c.line }}><Say kind="meta" bold num lines={1} most={1} tone={at[b] === 'X' || at[b] === '/' ? 'acc' : 'ink'}>{at[b] ?? ''}</Say></View>)}</View>
          <View style={{ height: 26, alignItems: 'center', justifyContent: 'center' }}><Say bold num lines={1} most={1} tone={f.sum === null || !f.balls.length ? 'mut' : 'ink'}>{f.sum !== null && f.balls.length && (f.done || i === now) ? String(f.sum) : i === now ? '·' : ''}</Say></View>
        </View>); })}
    </View>
  );
};
const Options: NonNullable<Game['Options']> = ({ cfg, set }) => { const { t } = useT(words); return <View style={{ gap: space.near }}><Choice label={t('frames')} of={[5, 10].map(n => ({ k: n, label: String(n) }))} at={cfg.frames} onPick={frames => set({ ...cfg, frames })} /><Choice label={t('bumpers')} of={[0, 1].map(n => ({ k: n, label: t(`bumpers.${n as 0 | 1}`) }))} at={cfg.bumpers} onPick={bumpers => set({ ...cfg, bumpers })} /></View>; };
const Best = (v: number, t: (k: string, a?: Record<string, string | number>) => string) => v >= 1500 ? t('best.split') : v >= 1030 ? t('best.run', { n: Math.round((v - 1000) / 10) }) : v >= 1000 ? t('best.strike') : v >= 500 ? t('best.spare') : t('best.pins', { n: Math.round(v / 10) });
export const bowling: Game = { id: 'bowling', group: 'sports', words, art: Art, how: [Slide, Flick, Two], cfg: { frames: 5, bumpers: 0 }, Options, load: sport(course, m => m.Alley, { words, Over: Sheet, sounds: ['pins', 'roll', 'hit', 'good'], best: Best }), keep: g => String(g.round), due: () => false };
