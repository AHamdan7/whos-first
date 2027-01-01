import { memo, useId, useRef } from 'react';
import { View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { Sign } from '../CardArt';
import { Keys } from '../moves';
import { Press } from '../Press';
import { Say } from '../Say';
import { ON_PEOPLE, SIGNS, useTheme } from '../theme';
import { Turns } from './Edge';
import { CARD_H, CARD_W, rest, type Place } from './place';
import { At, Lying, type Tile } from './Tile';

const Light = memo(function Light({ n }: { n: number }) {
  const id = 'l' + useId().replace(/\W/g, '');
  return <Svg width="100%" height="100%" viewBox="0 0 200 180"><Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={SIGNS[n].fill} stopOpacity={1} /><Stop offset=".62" stopColor={SIGNS[n].fill} stopOpacity={.72} /><Stop offset=".8" stopColor={ON_PEOPLE} stopOpacity={.34} /><Stop offset="1" stopColor={ON_PEOPLE} stopOpacity={0} /></RadialGradient></Defs><Ellipse cx={100} cy={90} rx={100} ry={90} fill={`url(#${id})`} /></Svg>;
});

/** The middle of the table: cards to take on the left, cards played on the right, and the colour it's on now, as a light and in words. `tap`: the cards to take can be tapped. */
export const Middle = memo(function Middle({ p, heap, stock, sign, name, dir, tap, take, glow, top }: { p: Place; heap: Tile[]; /** How many are left to take. */ stock: number; /** 0 to 3, or 4 while it's being chosen. */ sign: number; /** The colour's name. */ name: string; dir: number; tap?: (() => void) | null; take: string; glow?: boolean; /** The card on top and the colour, said aloud. */ top?: string }) {
  const { color: c } = useTheme(), { k, cx, cy } = p, was = useRef(sign), before = useRef(4); if (was.current !== sign) { before.current = was.current; was.current = sign; }
  const w = 210 * k, h = 182 * k, light = { position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, pointerEvents: 'none' } as const, thick = stock > 60 ? 5 : stock > 30 ? 4 : stock > 12 ? 3 : stock > 1 ? 2 : stock, dw = CARD_W * p.deck.scale, dh = CARD_H * p.deck.scale;
  return (
    <>
      {before.current < 4 && <View key={'b' + before.current} style={light}><Light n={before.current} /></View>}
      {sign < 4 && <Keys key={sign} frames={[{ scale: .5, opacity: 0 }, { at: .7, scale: 1.14 }, {}]} ms={520} style={light}><Light n={sign} /></Keys>}
      <Turns cx={cx} cy={cy} k={k} dir={dir} />
      {Array.from({ length: thick }, (_, i) => <At key={i} spot={{ ...p.deck, x: p.deck.x + i * .9, y: p.deck.y - i * 1.7 }}><Lying /></At>)}
      {glow && <Keys frames={[{ opacity: 0 }, { opacity: 1 }, { opacity: .55 }, { opacity: 1 }]} ms={1100} style={{ position: 'absolute', left: p.deck.x - dw / 2 - 2, top: p.deck.y - dh / 2 - 9, width: dw + 8, height: dh + 11, borderRadius: 9, borderWidth: 2.5, borderColor: c.ring, pointerEvents: 'none' }} />}
      {heap.slice(-4).map(x => <At key={x.id} spot={rest(p, x.id)}><Lying of={x} /></At>)}
      {tap && <Press label={take} onPress={tap} style={{ position: 'absolute', left: p.deck.x + 2 - Math.max(46, dw + 6) / 2 - 3, top: p.deck.y - dh / 2 - 8, width: Math.max(46, dw + 6), height: dh + 14 }} look={{ width: '100%', height: '100%' }} />}
      {sign < 4 && <View style={{ position: 'absolute', left: cx - 60, width: 120, top: cy + 54 * k, alignItems: 'center', pointerEvents: 'none' }}><View accessible={!!top} accessibilityRole={top ? 'image' : undefined} accessibilityLabel={top} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 24, paddingLeft: 7, paddingRight: 9, borderRadius: 12, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Sign n={sign as 0} size={13} /><Say kind="meta" bold most={1.2} lines={1}>{name}</Say></View></View>}
    </>
  );
});
