import { memo, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { CardBack, CardFront } from '../CardArt';
import { useTheme } from '../theme';
import { CARD_H, CARD_W, lie, type Spot } from './place';

/** A card with a face. `id` is its own number; `sign` and `v` as in CardFront. */
export type Tile = { id: number; sign: 0 | 1 | 2 | 3 | 4; v: string; lead?: number };
/** A style that puts a card at a spot and leaves it there. */
export const lay = (s: Spot): ViewStyle => { const p = lie(s); return { position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, transform: [{ translateX: p.x }, { translateY: p.y }, { rotate: p.turn + 'deg' }, { scale: p.scale }] }; };
/** One card on the table, with the shadow it throws. Face down without `of`. */
export const Lying = memo(function Lying({ of, dim }: { of?: Tile; dim?: boolean }) {
  const { color: c } = useTheme();
  return <View style={{ width: CARD_W, height: CARD_H, borderRadius: 8, boxShadow: `0px 2px 5px ${c.shade}59` }}>{of ? <CardFront sign={of.sign} v={of.v} lead={of.lead} /> : <CardBack />}{dim && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 8, backgroundColor: c.shade, opacity: .36 }} />}</View>;
});
export const At = ({ spot, children, z }: { spot: Spot; children: ReactNode; z?: number }) => <View style={[lay(spot), { pointerEvents: 'none', zIndex: z }]}>{children}</View>;
