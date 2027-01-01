import { View } from 'react-native';
import { course } from '../../rules/courses/archery.js';
import { sport, type Under } from '../../stage/Sport';
import { Icon, radius, Say, space, useTheme } from '../../ui';
import { Way } from '../../ui/Way';
import { useT } from '../../words';
import { Circle, Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, Tap, Txt } from '../how';
import type { Game } from '../types';
import * as words from './words';

// --- the shelf: a target with two arrows in it ---
const ring = [[46, M.cream], [37, M.coal], [28, M.sea], [19, M.brick], [10, M.amber]] as const;
const Art = () => <Cloth><Shade x={150} y={176} w={120} /><Path d="M128 60 L108 176 M172 60 L192 176" stroke={M.woodLo} strokeWidth={9} strokeLinecap="round" /><Path d="M127 60 L107 176 M171 60 L191 176" stroke={M.wood} strokeWidth={5} strokeLinecap="round" /><Circle cx={153} cy={97} r={60} fill={M.strawLo} /><Circle cx={150} cy={94} r={60} fill={M.straw} />{ring.map(([r, c]) => <Circle key={r} cx={150} cy={94} r={r * 1.14} fill={c} />)}<Circle cx={150} cy={94} r={4.5} fill={M.glow} />
  {[[154, 90, 46, 34], [132, 108, 40, 46]].map(([x, y, a, b]) => <G key={x}><Path d={`M${x + 3} ${y + 6} L${x + a + 6} ${y + b + 8}`} stroke={M.shade} strokeOpacity={.3} strokeWidth={4} /><Path d={`M${x} ${y} L${x + a} ${y + b}`} stroke={M.cane} strokeWidth={3.4} strokeLinecap="round" /><Path d={`M${x + a * .7} ${y + b * .7} l9 -4 l${a * .3} ${b * .3} l-9 4 Z M${x + a * .7} ${y + b * .7} l-6 7 l${a * .3} ${b * .3} l6 -7 Z`} fill={M.feather} /></G>)}<Ellipse cx={132} cy={66} rx={34} ry={20} fill={M.lamp} opacity={.12} /></Cloth>;

// --- how to play ---
const Goal = ({ x = 60, y = 36, d = 56 }: { x?: number; y?: number; d?: number }) => <>{[1, .8, .6, .4, .2].map((k, i) => <Bit key={k} x={x} y={y} w={d * k} h={d * k} r={d} fill={[M.ivory, M.night, M.blue, M.red, M.brass][i]} line={i === 0 ? 'line' : undefined} />)}</>;
const Sight = ({ go }: { go: Parameters<typeof Bit>[0]['go'] }) => <Bit x={60} y={36} w={18} h={18} r={9} line="ring" go={go} />;
const Hold = () => <Pic><Goal /><Sight go={[{ at: 0, x: -30, y: 22, opacity: 0 }, { at: .22, x: -30, y: 22, opacity: 0 }, { at: .3, x: -30, y: 22 }, { at: .42, x: -30, y: 22 }, { at: .72 }, { at: 1 }]} /><Bit x={84} y={66} w={20} h={20} r={10} c="ink" go={[{ at: 0, x: -30, y: 14, opacity: 0 }, { at: .2, x: -30, y: 4 }, { at: .42, x: -30, y: 4 }, { at: .72, y: -14 }, { at: .97, y: -14 }, { at: 1, y: -14, opacity: 0 }]} /></Pic>;
const Ribbon = ({ x }: { x: number }) => <><Bit x={x} y={40} w={3} h={60} r={1} c="mut" />{[0, 1, 2].map(i => <Bit key={i} x={x + 9 + i * 11} y={15} w={13} h={10 - i * 2} r={3} c="bad" go={[0, .25, .5, .75, 1].map((at, k) => ({ at, y: (k % 2 ? 2.5 : -1.5) * (i + .4) }))} />)}</>;
const Wind = () => <Pic><Goal x={78} y={44} d={48} /><Ribbon x={12} /><Bit x={78} y={44} w={18} h={18} r={9} line="ring" go={[{ at: 0 }, { at: .25 }, { at: .6, x: -19 }, { at: 1, x: -19 }]} /><Bit x={59} y={44} w={9} h={9} r={5} fill={M.ivory} line="ink" go={[{ at: 0, opacity: 0 }, { at: .66, opacity: 0 }, { at: .68 }, { at: .84, x: 19 }, { at: .96, x: 19 }, { at: 1, x: 19, opacity: 0 }]} /></Pic>;
const Ten = () => <Pic><Goal x={44} y={40} d={64} /><Bit x={46} y={50} w={4} h={26} r={2} fill={M.ivory} go={[{ at: 0, scale: 2, x: 6, y: 26 }, { at: .3, scale: 2, x: 6, y: 26 }, { at: .48, scale: .7, y: -5 }, { at: .96, scale: .7, y: -5 }, { at: 1, scale: .7, y: -5, opacity: 0 }]}><Bit x={2} y={23} w={12} h={9} r={2} c="bad" /></Bit><Bit x={98} y={40} w={34} h={34} r={17} c="cta" go={[{ at: 0, opacity: 0, scale: .4 }, { at: .5, opacity: 0, scale: .4 }, { at: .6, scale: 1.15 }, { at: .66 }, { at: .96 }, { at: 1, opacity: 0 }]}><Txt tone="ctai">10</Txt></Bit></Pic>;

// --- under the scene: the wind, how far, and my arrows ---
const Row: Under = ({ hud, list, total }) => {
  const { color: c } = useTheme(), { t } = useT(words), w = (hud.wind ?? 0) as number, n = Math.abs(w), label = t(!n ? 'wind.0' : w < 0 ? 'wind.l' : 'wind.r', { n });
  return (
    <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: space.small }}>
      <View accessible accessibilityRole="image" accessibilityLabel={label} testID="wind" style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.btn, backgroundColor: c.surf + 'E6', borderWidth: 1, borderColor: c.line, minWidth: 92 }}>
        <Say kind="meta" tone="mut" most={1.15}>{t('wind')}</Say><Way scene style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>{n > 0 && <View style={{ transform: [{ scaleX: w < 0 ? -1 : 1 }] }}><Icon name="next" size={20} tone="acc" /></View>}<Say kind="h2" num most={1.15}>{String(n)}</Say></Way>
      </View>
      <View accessible accessibilityRole="image" accessibilityLabel={`${t('far', { n: hud.far ?? 0 })}. ${t('arrows', { list: list.map(v => course.show(v)).join(', ') || '0' })}. ${t('total')}: ${course.show(total)}`} testID="arrows" style={{ flex: 1, justifyContent: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.btn, backgroundColor: c.surf + 'E6', borderWidth: 1, borderColor: c.line }}>
        <View style={{ flexDirection: 'row', gap: 5, justifyContent: 'space-between' }}>{[0, 1, 2, 3, 4, 5].map(i => <View key={i} style={{ flex: 1, maxWidth: 30, aspectRatio: 1, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: i === list.length ? 2 : 1, borderColor: i === list.length ? c.ring : c.line, backgroundColor: i < list.length ? list[i] >= 90 ? c.cta : c.surf2 : undefined }}>{i < list.length && <Say bold num most={1} tone={list[i] >= 90 ? 'ctai' : 'ink'}>{String(course.show(list[i]))}</Say>}</View>)}</View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><Say kind="meta" tone="mut" num lines={1} most={1}>{t('far', { n: hud.far ?? 0 })}</Say><Say kind="meta" bold num lines={1} most={1}>{t('total')}: {String(course.show(total))}</Say></View>
      </View>
    </View>
  );
};
const Best = (v: number, t: (k: string, a?: Record<string, string | number>) => string) => v > 100 ? t('best.gold') : t('best', { n: course.show(v) });
export const archery: Game = { id: 'archery', group: 'sports', words, art: Art, how: [Hold, Wind, Ten], load: sport(course, m => m.Range, { words, Under: Row, sounds: ['deal', 'whoosh', 'hit', 'good'], best: Best }), keep: g => String(g.round), due: () => false };
