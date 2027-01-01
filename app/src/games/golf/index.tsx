import { View } from 'react-native';
import { at, course, HOLES } from '../../rules/courses/golf.js';
import { sport, type Under } from '../../stage/Sport';
import { radius, Say, space, useTheme } from '../../ui';
import { useT } from '../../words';
import { Circle, Cloth, Ellipse, G, M, Path, Shade } from '../art';
import { Bit, Pic } from '../how';
import { Choice } from '../Options';
import type { Game } from '../types';
import * as words from './words';

// --- the shelf: a flag in its cup, a ball on its way, and a putter ---
const Art = () => <Cloth><Path d="M36 96 L268 96 C276 96 280 99 282 106 L306 212 L-6 212 L22 106 C24 99 28 96 36 96 Z" fill={M.woodLo} /><Path d="M36 91 L268 91 C276 91 280 94 282 101 L306 207 L-6 207 L22 101 C24 94 28 91 36 91 Z" fill={M.woodHi} /><Path d="M44 102 L260 102 C266 102 269 104 270 109 L292 212 L8 212 L34 109 C35 104 38 102 44 102 Z" fill={M.leaf} /><Ellipse cx={206} cy={142} rx={22} ry={8.5} fill={M.brassLo} /><Ellipse cx={206} cy={141} rx={19} ry={7} fill={M.night} /><Path d="M206 142 L206 34" stroke={M.ivory} strokeWidth={4} strokeLinecap="round" /><Path d="M206 36 C224 30 236 46 258 42 C250 54 252 60 256 70 C236 76 226 60 206 68 Z" fill={M.red} /><Circle cx={206} cy={33} r={4.5} fill={M.brass} /><Shade x={112} y={172} w={54} /><Circle cx={108} cy={154} r={21} fill={M.ivory} /><Path d="M92 166 A21 21 0 0 0 129 152 A24 24 0 0 1 92 166 Z" fill={M.edge} opacity={.8} />{[[101, 146], [110, 143], [98, 155], [107, 153], [116, 151], [105, 162]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.5} fill={M.edge} />)}<G transform="rotate(20 60 90)"><Path d="M58 -6 L58 132" stroke={M.brassHi} strokeWidth={5} /><Path d="M58 -14 L58 30" stroke={M.wood} strokeWidth={9} strokeLinecap="round" /><Path d="M50 126 L84 126 C90 126 90 142 84 142 L50 142 C46 142 46 126 50 126 Z" fill={M.brass} /><Path d="M50 126 L84 126 C87 126 88.4 130 88.4 133 L47.2 133 C47.2 129 48 126 50 126 Z" fill={M.brassHi} /></G></Cloth>;

// --- how to play ---
const Green = ({ tall = 92 }: { tall?: number }) => <><Bit x={60} y={40} w={66} h={tall} r={0} fill={M.wood} /><Bit x={60} y={40} w={56} h={tall} r={0} fill={M.leaf} /></>;
const Cup = ({ x = 60, y = 27 }: { x?: number; y?: number }) => <><Bit x={x} y={y} w={12} h={8} r={6} fill={M.night} /><Bit x={x} y={y - 9} w={2} h={20} r={1} fill={M.ivory} /><Bit x={x + 6} y={y - 15} w={12} h={8} r={1} fill={M.red} /></>;
const PULL = [{ at: 0 }, { at: .12 }, { at: .42, y: 20 }, { at: .5, y: 20 }];
const Pull = () => <Pic><Green /><Cup />{[0, 1].map(i => <Bit key={i} x={60} y={44 - i * 7} w={4 - i * .6} h={4 - i * .6} r={2} fill={M.glow} go={[{ at: 0, opacity: 0 }, { at: .16 + i * .06, opacity: 0 }, { at: .24 + i * .06 }, { at: .5 }, { at: .54, opacity: 0 }, { at: 1, opacity: 0 }]} />)}<Bit x={60} y={52} w={9} h={9} r={5} fill={M.ivory} go={[{ at: 0 }, { at: .52 }, { at: .78, y: -25 }, { at: .82, y: -25, scale: .4, opacity: 0 }, { at: 1, y: -25, scale: .4, opacity: 0 }]} /><Bit x={60} y={54} w={18} h={18} r={9} line="ink" go={[...PULL, { at: .56, y: 20, scale: 1.3, opacity: 0 }, { at: 1, y: 20, opacity: 0 }]} /></Pic>;
const Wet = () => <Pic><Bit x={60} y={40} w={126} h={92} r={0} fill={M.leaf} /><Bit x={32} y={36} w={40} h={26} r={13} fill={M.straw} /><Bit x={88} y={36} w={40} h={26} r={13} fill={M.sea} /><Bit x={88} y={31} w={18} h={2} r={1} fill={M.glass} go={[{ x: -4, opacity: .5 }, { at: .5, x: 4 }, { x: -4, opacity: .5 }]} /><Bit x={32} y={68} w={9} h={9} r={5} fill={M.ivory} go={[{ at: 0 }, { at: .1 }, { at: .24, y: -22 }, { at: .5, y: -33 }, { at: 1, y: -33 }]} /><Bit x={88} y={68} w={9} h={9} r={5} fill={M.ivory} go={[{ at: 0 }, { at: .48 }, { at: .6, y: -30 }, { at: .68, y: -30, scale: .3, opacity: 0 }, { at: .84, opacity: 0, scale: .3 }, { at: .85, opacity: 0 }, { at: .93 }, { at: 1 }]} /><Bit x={88} y={38} w={12} h={9} r={6} line="bg" go={[{ at: 0, opacity: 0 }, { at: .6, opacity: 0, scale: .6 }, { at: .64 }, { at: .84, scale: 2.2, opacity: 0 }, { at: 1, opacity: 0 }]} /></Pic>;
const Few = () => <Pic>{[0, 1].map(j => <Bit key={j} x={60} y={24 + j * 32} w={96} h={26} r={9} c="surf" line={j ? 'line' : 'ring'} go={[{ at: 0 }, { at: .7 }, { at: .8, scale: j ? 1 : 1.06 }, { at: 1 }]} />)}{[0, 1].map(j => <Bit key={j} x={24} y={24 + j * 32} w={16} h={16} r={8} fill={j ? M.brick : M.teal} />)}{[0, 1].map(j => Array.from({ length: j ? 5 : 2 }, (_, i) => <Bit key={`${j}${i}`} x={42 + i * 13} y={24 + j * 32} w={9} h={9} r={5} fill={M.ivory} line="line" go={[{ at: 0, opacity: 0, scale: .3 }, { at: .1 + i * .11, opacity: 0, scale: .3 }, { at: .18 + i * .11 }, { at: 1 }]} />))}</Pic>;

// --- the card, along the top: each hole with its par, and the strokes ---
const Card: Under = ({ hud, list, g, total }) => {
  const { color: c } = useTheme(), { t } = useT(words), of = g.cfg.holes as number, s = at(list, of), now = hud.hole ?? Math.min(s.hole, of - 1), more = hud.hole === s.hole ? Math.max(0, hud.n - s.n) : 0, par = (i: number) => HOLES[g.seed.h[i]].par, n = (i: number) => i < s.took.length ? s.took[i] : i === s.hole && i === now ? s.n + more : null;
  return (
    <View testID="card" accessible accessibilityRole="image" accessibilityLabel={t('card', { n: now + 1, of, par: par(now), s: n(now) ?? 0, list: s.took.map((v, i) => t('card.one', { n: i + 1, s: v, par: par(i) })).join('. ') })} style={{ flexDirection: 'row', alignSelf: 'center', width: '100%', maxWidth: of > 3 ? 440 : 330, borderRadius: radius.small, borderWidth: 1, borderColor: c.line, backgroundColor: c.surf + 'F7', overflow: 'hidden' }}>
      {g.seed.h.map((_: number, i: number) => { const v = n(i), on = i === now, low = i < s.took.length && v! < par(i); return (
        <View key={i} style={{ flex: 1, alignItems: 'center', paddingVertical: 3, borderStartWidth: i ? 1 : 0, borderColor: c.line, backgroundColor: on ? c.surf2 : undefined }}>
          <Say kind="meta" tone="mut" num lines={1} most={1}>{t('par', { n: par(i) })}</Say><Say bold num lines={1} most={1.1} tone={low ? 'acc' : v === null ? 'mut' : 'ink'}>{v === null ? '–' : String(v)}</Say>
        </View>); })}
      <View style={{ flex: 1, alignItems: 'center', paddingVertical: 3, borderStartWidth: 1, borderColor: c.line, backgroundColor: c.surf }}><Say kind="meta" tone="mut" lines={1} most={1}>{t('so')}</Say><Say bold num lines={1} most={1.1}>{list.length ? course.so(total, list.length, course.place(list, g.cfg), g)?.show ?? '0' : '0'}</Say></View>
    </View>
  );
};
const Options: NonNullable<Game['Options']> = ({ cfg, set }) => { const { t } = useT(words); return <View style={{ gap: space.near }}><Choice label={t('holes')} of={[3, 6].map(n => ({ k: n, label: String(n) }))} at={cfg.holes} onPick={holes => set({ ...cfg, holes })} /></View>; };
const Best = (v: number, t: (k: string, a?: Record<string, string | number>) => string) => v >= 10000 ? t('best.ace') : t('best.far', { m: (v / 10).toFixed(v < 100 ? 1 : 0) });
export const golf: Game = { id: 'golf', group: 'sports', words, art: Art, how: [Pull, Wet, Few], cfg: { holes: 3 }, Options, load: sport(course, m => m.Greens, { words, Over: Card, sounds: ['putt', 'hit', 'cup', 'splash'], best: Best }), keep: g => String(g.round), due: () => false };
