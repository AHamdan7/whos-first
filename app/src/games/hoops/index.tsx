import { View } from 'react-native';
import { course, HOT } from '../../rules/courses/hoops.js';
import { sport, type Under } from '../../stage/Sport';
import { radius, Say, useTheme } from '../../ui';
import { Keys } from '../../ui/moves';
import { useT } from '../../words';
import { Circle, Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, Txt } from '../how';
import type { Game } from '../types';
import * as words from './words';

// --- the shelf: a ball on its way into the net ---
const NET = [0, 1, 2, 3, 4, 5].map(i => `M${112 + i * 15.2} 104 L${122 + i * 11} 158 M${112 + i * 15.2} 104 L${i ? 111 + i * 11 : 122} 158`).join(' ');
const Art = () => <Cloth><Rect x={76} y={14} width={148} height={88} rx={7} fill={M.edge} /><Rect x={80} y={18} width={140} height={80} rx={5} fill={M.ivory} /><Path d="M122 48 L178 48 L178 88 L122 88 Z" stroke={M.red} strokeWidth={4} fill="none" /><Ellipse cx={150} cy={102} rx={40} ry={8} fill="none" stroke={M.brick} strokeWidth={5} /><Path d={NET} stroke={M.ivory} strokeWidth={2} opacity={.65} /><Shade x={156} y={92} w={60} /><Circle cx={152} cy={76} r={29} fill={M.teaHi} /><Path d="M129 94 A29 29 0 0 0 181 74 A33 33 0 0 1 129 94 Z" fill={M.tea} opacity={.8} /><G stroke={M.woodLo} strokeWidth={2.4} fill="none"><Path d="M124 70 C140 62 164 62 180 70 M146 48 C140 66 142 90 150 105 M130 57 C142 66 144 86 136 99 M172 55 C160 66 160 88 170 98" /></G><Path d="M111 105 C124 112 176 112 189 105" stroke={M.red} strokeWidth={6} fill="none" strokeLinecap="round" /><Path d={NET} stroke={M.ivory} strokeWidth={2.2} /></Cloth>;

// --- how to play ---
const Board = ({ y = 18 }: { y?: number }) => <><Bit x={60} y={y} w={48} h={28} r={4} fill={M.ivory} line="line" /><Bit x={60} y={y + 3} w={18} h={12} r={1} line="bad" /></>;
const Rim = ({ y = 33 }: { y?: number }) => <><Bit x={60} y={y} w={26} h={5} r={3} fill={M.brick} />{[-9, -3, 3, 9].map(x => <Bit key={x} x={60 + x * .85} y={y + 9} w={1.6} h={14} r={1} fill={M.ivory} />)}</>;
const B = (p: Partial<Parameters<typeof Bit>[0]>) => <Bit x={60} y={62} w={16} h={16} r={8} fill={M.teaHi} {...p} />;
const Flick = () => <Pic><Board /><B go={[{ at: 0 }, { at: .3 }, { at: .5, y: -46, scale: .72 }, { at: .58, y: -50, scale: .68 }, { at: .7, y: -28, scale: .62 }, { at: .82, y: -8, scale: .62 }, { at: .86, y: -2, scale: .62, opacity: 0 }, { at: .87, y: 22, scale: 1, opacity: 0 }, { at: 1 }]} /><Rim /><Bit x={60} y={66} w={18} h={18} r={9} line="ink" go={[{ at: 0, opacity: 0, y: 2 }, { at: .1, y: 2 }, { at: .26, y: 2 }, { at: .36, y: -26 }, { at: .42, y: -34, opacity: 0 }, { at: 1, opacity: 0, y: -34 }]} /></Pic>;
const Worth = () => <Pic>{[0, 1].map(j => { const x = 32 + j * 56; return <View key={j}><Bit x={x} y={6} w={15} h={15} r={8} fill={M.teaHi} go={j ? [{ at: 0, y: -14 }, { at: .1, y: -14 }, { at: .34, y: 34 }, { at: .4, y: 46, opacity: 0 }, { at: 1, y: 46, opacity: 0 }] : [{ at: 0, x: -10, y: -14 }, { at: .1, x: -10, y: -14 }, { at: .22, x: -9, y: 15 }, { at: .32, x: 2, y: 4 }, { at: .46, x: 0, y: 34 }, { at: .52, y: 46, opacity: 0 }, { at: 1, y: 46, opacity: 0 }]} /><Bit x={x} y={30} w={26} h={5} r={3} fill={M.brick} />{[-8, -3, 3, 8].map(q => <Bit key={q} x={x + q} y={39} w={1.6} h={14} r={1} fill={M.cane} />)}<Bit x={x} y={64} w={26} h={22} r={8} c={j ? 'cta' : 'surf'} line={j ? undefined : 'line'} go={[{ at: 0, opacity: 0, scale: .5 }, { at: .42, opacity: 0, scale: .5 }, { at: .52, scale: 1.15 }, { at: .58 }, { at: .94 }, { at: 1, opacity: 0 }]}><Txt tone={j ? 'ctai' : 'ink'}>{j ? '3' : '2'}</Txt></Bit></View>; })}</Pic>;
const Fire = () => <Pic>{[0, 1, 2].map(i => <B key={i} x={28 + i * 32} y={40} w={22} h={22} r={11} go={[{ at: 0, opacity: .25, scale: .8 }, { at: .1 + i * .16, opacity: .25, scale: .8 }, { at: .18 + i * .16, scale: 1.2 }, { at: .24 + i * .16 }, { at: .94 }, { at: 1, opacity: .25, scale: .8 }]} />)}{[0, 1, 2].map(i => <Bit key={`g${i}`} x={28 + i * 32} y={40} w={32} h={32} r={16} line="ring" go={[{ at: 0, opacity: 0 }, { at: .54, opacity: 0, scale: .7 }, { at: .64, scale: 1.15 }, { at: .76 }, { at: .84, scale: 1.12 }, { at: .94 }, { at: 1, opacity: 0 }]} />)}</Pic>;

// --- the board over the hoop: seconds, points, and how many in a row ---
const Score: Under = ({ hud, total }) => {
  const { color: c } = useTheme(), { t } = useT(words), run = (hud.run ?? 0) as number, left = (hud.left ?? course.secs) as number, last = left <= 10, hot = run >= HOT;
  return (
    <View testID="score" accessible accessibilityLabel={t('score', { n: total, left, run })} style={{ flexDirection: 'row', alignSelf: 'center', alignItems: 'center', width: '100%', maxWidth: 340, borderRadius: radius.small, borderWidth: 1, borderColor: hot ? c.ring : c.line, backgroundColor: c.surf + 'E6', paddingVertical: 4 }}>
      <View style={{ flex: 1, alignItems: 'center' }}><Say kind="meta" tone="mut" lines={1} most={1}>{t('secs')}</Say><Say bold num lines={1} most={1.1} tone={last ? 'bad' : 'ink'}>{String(left)}</Say></View>
      <View style={{ flex: 1, alignItems: 'center' }}><Keys again={total} frames={[{ scale: total ? 1.35 : 1 }, {}]} ms={260}><Say kind="h1" num lines={1} most={1.1}>{String(total)}</Say></Keys>{hud.add > 0 && <Keys again={hud.n} frames={[{ y: 8, opacity: 0, scale: .6 }, { at: .2, y: 0, scale: 1.1 }, { at: .7 }, { y: -10, opacity: 0 }]} ms={800} style={{ position: 'absolute', end: 0, top: 4 }}><Say bold num tone="acc" most={1.1}>{`\u200e+${hud.add}`}</Say></Keys>}</View>
      <View style={{ flex: 1, alignItems: 'center', gap: 4 }}><Say kind="meta" tone="mut" lines={1} most={1}>{t('row')}</Say>{hot ? <Say bold num lines={1} most={1.1} tone="acc">{String(run)}</Say> : <View style={{ flexDirection: 'row', gap: 5, height: 20, alignItems: 'center' }}>{[0, 1, 2].map(i => <View key={i} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: c.ring, backgroundColor: i < run ? c.ring : undefined }} />)}</View>}</View>
    </View>
  );
};
const Best = (v: number, t: (k: string, a?: Record<string, string | number>) => string) => t(v >= 2000 ? 'best.net' : 'best.in');
export const hoops: Game = { id: 'hoops', group: 'sports', words, art: Art, how: [Flick, Worth, Fire], load: sport(course, m => m.Court, { words, Over: Score, sounds: ['net', 'hit', 'whoosh', 'bounce', 'good'], best: Best }), keep: g => String(g.round), due: () => false };
