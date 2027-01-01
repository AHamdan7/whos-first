import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { space, useTheme } from '../../ui';
import { CARD } from '../../ui/theme';
import { hasArabic, onTile } from '../../ui/theme/fonts';
import type { Lang } from '../../words';
import { STUFF } from '../look';

export type Letter = { en: string; ar: string[] };
/** The letters of a round, this person's own alphabet first. */
export const lettersOf = (x: Letter, L: Lang) => { const a = x.en ? [x.en] : []; return L === 'ar' ? [...x.ar, ...a] : [...a, ...x.ar]; };
/** A letter on a small tile, or the tile's back. */
export function LetterTile({ ch, d, back }: { ch?: string; d: number; back?: boolean }) {
  const { color: c } = useTheme(), edge = Math.max(2, Math.round(d * .06));
  return (
    <View aria-hidden={back} style={{ width: d, height: Math.round(d * 1.1), borderRadius: d * .2, backgroundColor: back ? c.backc : CARD.ivory, borderWidth: 1, borderBottomWidth: edge, borderColor: back ? c.trim : STUFF.edge, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {back ? <View style={{ width: d * .3, height: d * .3, borderWidth: Math.max(1, d * .02), borderColor: c.trim, borderRadius: d * .05, transform: [{ rotate: '45deg' }] }} /> : <Text allowFontScaling={false} style={[onTile(d, hasArabic(ch!)), { color: CARD.ink }]}>{ch}</Text>}
    </View>
  );
}
/** All of a round's letters in a row. */
export const Tiles = ({ of, d, each = x => x }: { of: string[]; d: number; /** Something round each tile. */ each?(tile: ReactNode, i: number): ReactNode }) => <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Math.max(4, Math.min(space.mid, d * .14)) }}>{of.map((ch, i) => <View key={ch}>{each(<LetterTile ch={ch} d={d} />, i)}</View>)}</View>;
