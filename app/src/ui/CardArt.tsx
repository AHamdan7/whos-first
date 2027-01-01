import { memo } from 'react';
import Svg, { G, Path, Rect, Text } from 'react-native-svg';
import { MOON, SEATS } from './logo-shapes';
import type { Lounge } from './prefs';
import { CARD, SIGNS, useTheme } from './theme';
import { font } from './theme/fonts';
import { Way } from './Way';

/** The four signs, 24 by 24: heart, circle, triangle, square. */
export const SIGN_PATHS = ['M12 21C5.5 15.6 2 12.2 2 7.9 2 4.9 4.3 2.8 7 2.8c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 2.7 0 5 2.1 5 5.1 0 4.3-3.5 7.7-10 13.1Z', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M10.3 3.3c.8-1.3 2.6-1.3 3.4 0l8.6 15.1c.8 1.3-.2 3-1.7 3H3.4c-1.5 0-2.5-1.7-1.7-3Z', 'M5.5 2.5h13a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3Z'] as const;
/** One sign in its own colour, or in a tile of it (`tile`): for quiz answers, and to say a colour in words and shape. */
/** Which of the four signs a side has. Sides without a name of their own are called Red, Blue, Green and Yellow, in that order. */
export const signOf = (side: number) => [0, 3, 2, 1][side % 4] as 0 | 1 | 2 | 3;
export function Sign({ n, size = 24, tile, color }: { n: 0 | 1 | 2 | 3; size?: number; tile?: boolean; /** When it lies on something with a colour of its own. */ color?: string }) {
  const { dark } = useTheme(), s = SIGNS[n];
  return (
    <Svg width={size} height={size} viewBox={tile ? '-9 -9 42 42' : '0 0 24 24'} aria-hidden>
      {tile && <Rect x={-9} y={-9} width={42} height={42} rx={13} fill={s.fill} />}<Path d={SIGN_PATHS[n]} fill={color ?? (tile ? s.on : dark ? s.night : s.ivory)} />
    </Svg>
  );
}

const MARKS: Record<string, string> = { rev: 'M5 7.5h13.5M15 4l3.5 3.5L15 11M19 16.5H5.5M9 13l-3.5 3.5L9 20', skip: 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM6.9 6.9l10.2 10.2' };
function Glyph({ v, x, y, s, fill, start }: { v: string; x: number; y: number; s: number; fill: string; start?: boolean }) {
  return MARKS[v]
    ? <G transform={`translate(${start ? x - 1 : x - s * .55} ${y - s * .86}) scale(${s * 1.1 / 24})`}><Path d={MARKS[v]} fill="none" stroke={fill} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></G>
    : <Text x={x} y={y} fontSize={s} fontFamily={font[700]} fill={fill} textAnchor={start ? 'start' : 'middle'}>{v}</Text>;
}
const star = (x: number, y: number, r: number) => Array.from({ length: 16 }, (_, i) => { const q = i % 2 ? r * .765 : r, a = i * Math.PI / 8; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';
// Any colour: all four signs, and the chosen one alone stays bright once it's on the table.
const QUARTERS = ['M9 3H36V53H3V9A6 6 0 0 1 9 3Z', 'M38 3H65A6 6 0 0 1 71 9V53H38Z', 'M3 55H36V105H9A6 6 0 0 1 3 99Z', 'M38 55H71V99A6 6 0 0 1 65 105H38Z'], ONE = star(37, 54, 9);
function Wild({ four, lead, width, F }: { four: boolean; lead?: number; width: number; F: Lounge['front'] }) {
  const bold = F === 'bold', night = F === 'night', ink = night ? CARD.nightInk : CARD.ink, dim = (i: number) => lead === undefined || lead > 3 || lead === i ? 1 : bold ? .28 : .16;
  const corner = four ? <Text x={bold ? 7 : 6.5} y={22} fontSize={17} fontFamily={font[700]} fill={bold ? SIGNS[0].on : ink}>+4</Text> : null;
  return (
    <Way scene><Svg width={width} height={width * 108 / 74} viewBox="0 0 74 108" aria-hidden>
      <Rect width={74} height={108} rx={8} fill={night ? CARD.night : CARD.ivory} />
      {bold ? QUARTERS.map((d, i) => <G key={i} opacity={dim(i)}><Path d={d} fill={SIGNS[i].fill} /><Path d={SIGN_PATHS[i]} fill={SIGNS[i].on} opacity={.9} transform={`translate(${i % 2 ? 46 : 11} ${i < 2 ? 27 : 64}) scale(.72)`} /></G>)
        : <><Rect x={.75} y={.75} width={72.5} height={106.5} rx={7.3} fill="none" stroke={night ? CARD.nightEdge : CARD.ivoryEdge} strokeWidth={1.2} />{SIGNS.map((s, i) => <Path key={i} d={SIGN_PATHS[i]} fill={night ? s.night : s.ivory} opacity={dim(i)} transform={`translate(${i % 2 ? 41 : 11} ${i < 2 ? 27 : 59}) scale(.92)`} />)}</>}
      {bold && <Rect x={19} y={38} width={36} height={32} rx={16} fill={CARD.ivory} />}
      {four ? <Text x={36} y={bold ? 61 : 60} fontSize={bold ? 20 : 18} fontFamily={font[700]} fill={ink} textAnchor="middle">+4</Text> : bold ? <Path d={ONE} fill={CARD.ink} /> : <Path d={ONE} fill={ink} transform="translate(11.1 16.2) scale(.7)" />}
      {corner && <>{corner}<G transform="rotate(180 37 54)">{corner}</G></>}
    </Svg></Way>
  );
}

/** The front of a card, 74 by 108. `sign` is 0 to 3, `v` a digit, '+2', 'rev' or 'skip'; or `sign` 4 with 'any' or '+4', and `lead` for the colour that was chosen. In the person's own style, unless `front` says another. */
export const CardFront = memo(function CardFront({ sign, v, width = 74, front, lead }: { sign: 0 | 1 | 2 | 3 | 4; v: string; width?: number; front?: Lounge['front']; lead?: number }) {
  const { lounge } = useTheme(), F = front ?? lounge.front; return sign === 4 ? <Wild four={v === '+4'} lead={lead} width={width} F={F} /> : <Plain n={sign} v={v} width={width} F={F} />;
});
function Plain({ n, v, width, F }: { n: 0 | 1 | 2 | 3; v: string; width: number; F: Lounge['front'] }) {
  const s = SIGNS[n], bold = F === 'bold', night = F === 'night', ink = bold ? s.on : night ? s.night : s.ivory;
  const corner = bold
    ? <><Glyph v={v} x={8.5} y={23} s={17} fill={ink} start /><Path d={SIGN_PATHS[n]} fill={ink} transform="translate(7.5 27) scale(.52)" /></>
    : <><Glyph v={v} x={7.5} y={23} s={19} fill={ink} start /><Path d={SIGN_PATHS[n]} fill={ink} transform="translate(6.5 27) scale(.56)" /></>;
  return (
    <Way scene><Svg width={width} height={width * 108 / 74} viewBox="0 0 74 108" aria-hidden>
      <Rect width={74} height={108} rx={8} fill={night ? CARD.night : CARD.ivory} />
      {bold ? <Rect x={3} y={3} width={68} height={102} rx={6} fill={s.fill} /> : <Rect x={.75} y={.75} width={72.5} height={106.5} rx={7.3} fill="none" stroke={night ? CARD.nightEdge : CARD.ivoryEdge} strokeWidth={1.2} />}
      <Path d={SIGN_PATHS[n]} fill={ink} opacity={bold ? .18 : 1} transform={bold ? 'translate(7 24) scale(2.5)' : 'translate(13 31) scale(2)'} />
      <Glyph v={v} x={37} y={bold ? 66 : n === 2 ? 65 : 62.5} s={bold ? (MARKS[v] ? 34 : v.length > 1 ? 31 : 38) : n === 2 ? 17 : 20} fill={bold ? ink : night ? CARD.nightOn : CARD.ivory} />
      {corner}<G transform="rotate(180 37 54)">{corner}</G>
    </Svg></Way>
  );
}

const STARS = [22, 54, 86].flatMap(y => [21, 53].map(x => star(x, y, 11))).join(''), DOTS = star(37, 38, 5) + star(37, 70, 5), TWO = star(18, 20, 3.4) + star(56, 88, 3.4);
const ARCS = [12, 19, 26, 33, 40].map(r => `M${37 - r * .72} 100A${r * .72} ${r} 0 0 1 ${37 + r * .72} 100M${37 - r * .72} 8A${r * .72} ${r} 0 0 0 ${37 + r * .72} 8`).join('');
/** The back of a card, in the person's table colour and pattern. */
export const CardBack = memo(function CardBack({ width = 74, back }: { width?: number; back?: Lounge['back'] }) {
  const { color: c, lounge } = useTheme(), B = back ?? lounge.back;
  return (
    <Svg width={width} height={width * 108 / 74} viewBox="0 0 74 108" aria-hidden>
      <Rect width={74} height={108} rx={8} fill={CARD.backEdge} /><Rect x={3.5} y={3.5} width={67} height={101} rx={6} fill={c.backc} />
      <Rect x={7.5} y={7.5} width={59} height={93} rx={4} fill="none" stroke={c.trim} strokeWidth={1.2} opacity={.8} />
      {B === 'stars' && <><Path d={STARS} fill="none" stroke={c.trim} strokeWidth={1.1} /><Path d={DOTS} fill={c.trim} /></>}
      {B === 'lines' && <Path d={ARCS} fill="none" stroke={c.trim} strokeWidth={1.3} />}
      {B === 'moon' && <><Path d={MOON} fill={c.trim} transform="translate(17 34) scale(.4)" /><Path d={TWO} fill={c.trim} /></>}
      {B === 'seats' && SEATS.map(d => <Path key={d} d={d} fill={c.trim} transform="translate(17 34) scale(.4)" />)}
    </Svg>
  );
});
