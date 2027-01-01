import { memo } from 'react';
import { View } from 'react-native';
import { Face, type Person } from '../Face';
import { Icon, type IconName } from '../Icon';
import { Glide, Keys } from '../moves';
import { Say } from '../Say';
import { useTheme } from '../theme';
import { CARD_H, CARD_W, lie, type Place } from './place';
import { Ring, type Time } from './Ring';
import { Lying } from './Tile';

/** One or more people in a round picture of `size`. A team shows its first two, and nobody at all is the computer. */
export function Who({ of, size: d, away }: { of: Person[]; size: number; away?: boolean }) {
  const { color: c } = useTheme(); if (!of.length) return <View style={{ width: d, height: d, borderRadius: d, backgroundColor: c.surf2, alignItems: 'center', justifyContent: 'center' }}><Icon name="robot" size={d * .6} tone="mut" /></View>;
  if (of.length < 2) return <Face p={of[0]} size={d} away={away} />;
  const s = Math.round(d * .66); return <View style={{ width: d, height: d }}><Face p={of[0]} size={s} /><View style={{ position: 'absolute', right: 0, bottom: 0, borderRadius: s, borderWidth: 2, borderColor: c.surf }}><Face p={of[1]} size={s - 4} /></View></View>;
}
/** A mark that lands on someone: "+2", missed a turn. It goes by itself. */
export type Mark = { id: string; seat: number; text?: string; icon?: IconName; tone?: 'bad' | 'ok' | 'cta'; delay: number };
export function Landing({ m, x, y, wide, onDone }: { m: Mark; x: number; y: number; /** How wide the table is: a few words stay on it. */ wide: number; onDone(id: string): void }) {
  const { color: c } = useTheme(), bg = c[m.tone ?? 'cta'], on = m.tone === 'cta' || !m.tone ? 'ctai' : 'bg', said = (m.text?.length ?? 0) > 5, half = said ? 100 : 80, at = said ? Math.max(half - 14, Math.min(wide - half + 14, x)) : x;
  return <Keys frames={[{ scale: .3, opacity: 0, y: -18 }, { at: .12, scale: 1.25 }, { at: .2 }, { at: .86 }, { at: 1, scale: .9, opacity: 0, y: -6 }]} ms={said ? 2600 : 1900} delay={m.delay} onDone={() => onDone(m.id)} style={{ position: 'absolute', left: at - half, top: y - 19, width: half * 2, alignItems: 'center', pointerEvents: 'none', zIndex: 60 }}>
    <View style={{ minWidth: 38, height: 38, borderRadius: 19, paddingHorizontal: m.text && m.text.length > 3 ? 12 : 7, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: 2, borderColor: c.surf, boxShadow: `0px 2px 8px ${c.shade}66` }}>{m.icon && <Icon name={m.icon} size={20} tone={on} />}{m.text ? <Say kind="h3" tone={on} num lines={1} most={1.1}>{m.text}</Say> : null}</View>
  </Keys>;
}

type SeatProps = {
  p: Place; i: number; of: Person[]; name: string; /** Cards in their hand, as far as they've arrived. */ count: number; note?: string; away?: boolean; /** It's their turn. */ time?: Time | null;
  /** One card left. */ last?: string | null; /** Lit up: the winner. */ lit?: boolean; /** No card backs: their cards are being shown. */ bare?: boolean; label: string;
};
/** Someone else at the table: their picture, name and number of cards, and their cards from the back. */
export const Seat = memo(function Seat({ p, i, of, name, count, note, away, time, last, lit, bare, label }: SeatProps) {
  const { color: c } = useTheme(), s = p.seats[i], d = p.face, text = note ?? String(count), wide = Math.min(p.n > 6 ? 80 : p.n > 4 ? 92 : 118, [...name].length * 8.2 + text.length * 8 + 30), nudge = Math.max(wide / 2 + 3, Math.min(p.w - wide / 2 - 3, s.x)) - s.x, box = Math.max(d + 12, wide), fan = bare ? [] : p.fan(i, count), glow = !!last && !bare;
  return (
    <>
      {fan.map((f, j) => <Glide key={j} to={lie(f)} ms={220} style={{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, pointerEvents: 'none' }}>
        {glow && <Keys frames={[{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1.1 }, { opacity: .5 }, { opacity: 1, scale: 1.1 }, { opacity: .85 }]} ms={1600} style={{ position: 'absolute', top: -9, left: -9, right: -9, bottom: -9, borderRadius: 17, backgroundColor: c.ring }} />}<Lying /></Glide>)}
      <View style={{ position: 'absolute', left: s.x - box / 2, top: s.y - d / 2 - 6, width: box, alignItems: 'center', pointerEvents: 'none' }}>
        <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: d + 12, height: d + 12, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: d + 6, height: d + 6, borderRadius: d, backgroundColor: c.surf, boxShadow: lit ? `0px 0px 18px 6px ${c.ring}` : `0px 2px 7px ${c.shade}59` }} />
          <Who of={of} size={d} away={away} />
          {time && <View style={{ position: 'absolute', top: 0, left: 0 }}><Ring size={d + 12} {...time} /></View>}
          {lit && !time && <View style={{ position: 'absolute', top: 0, left: 0, width: d + 12, height: d + 12, borderRadius: d, borderWidth: 4, borderColor: c.ring }} />}
        </View>
        <View aria-hidden style={{ marginTop: -9, maxWidth: wide, transform: [{ translateX: nudge }], minHeight: 21, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, borderRadius: 11, backgroundColor: time ? c.cta : c.surf, borderWidth: 1, borderColor: time ? c.ring : c.line }}>
          <Say kind="meta" most={1} lines={1} tone={time ? 'ctai' : 'ink'} style={{ flexShrink: 1 }}>{name}</Say><Say kind="meta" most={1} bold num tone={time ? 'ctai' : 'acc'} style={{ flexShrink: 0 }}>{text}</Say>
        </View>
        {last && !bare && <View style={{ position: 'absolute', top: -7, borderRadius: 9, paddingHorizontal: 7, backgroundColor: c.ring }}><Say kind="meta" bold most={1} tone="bg" lines={1}>{last}</Say></View>}
      </View>
    </>
  );
});
