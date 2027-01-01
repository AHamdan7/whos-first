import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, View, type GestureResponderEvent } from 'react-native';
import { feel } from '../feel';
import { Glide, TurnOver } from '../moves';
import { Say } from '../Say';
import { useTheme } from '../theme';
import { where } from '../where';
import { CARD_H, CARD_W, lie, type Place, type Spot } from './place';
import { Lying, type Tile } from './Tile';

const web = Platform.OS === 'web', UP = 26, READY = 10;
type HandProps = {
  p: Place; cards: Tile[]; /** Whose turn it is: mine, or not. The ones that can't be played are dimmer then. */ active: boolean; can(t: Tile): boolean;
  /** Tapped again, or pushed up. `from` is where it was. */ onPlay(t: Tile, from: Spot): void; /** One was lifted, or put down. */ onLift?(t: Tile | null): void;
  /** What it's called, read aloud. */ label(t: Tile): string; /** New cards fly in from here. */ from: Spot; /** And begin after this long: a card on its way to the pile first, or the deal. */ wait?: number; gap?: number;
  /** The first time it's drawn: are the cards dealt, or simply there? */ deal?: boolean; /** On top of a card: who suggests it. */ on?(t: Tile): ReactNode;
};
/** Your own cards along the bottom, in front of everything. Tap one to lift it, and tap it again or push it up to play it. Slide a finger along to look through them; when there are more than fit, sliding moves them along. */
export function Hand({ p, cards, active, can, onPlay, onLift, label, from, wait = 0, gap = 90, deal, on }: HandProps) {
  const { color: c } = useTheme(), [off, setOff] = useState(0), [up, setUp] = useState<number | null>(null), [push, setPush] = useState<{ id: number; x: number; y: number } | null>(null), [busy, setBusy] = useState(false), [no, setNo] = useState(0);
  const { spots, over, cw, ch, step } = useMemo(() => p.cards(cards.length, off), [p, cards.length, off]), at = useRef({ x: 0, y: 0 }), box = useRef<any>(null), touch = useRef<{ x: number; y: number; off: number; i: number; how: '' | 'slide' | 'look' | 'push' } | null>(null);
  // Which cards are new, and in what order they come.
  const known = useRef<Map<number, number> | null>(null), order = useRef(new Map<number, { delay: number; gap: number }>()); if (!known.current) known.current = new Map(deal ? [] : cards.map(x => [x.id, 0]));
  let fresh = 0; for (const x of cards) if (!known.current.has(x.id)) { known.current.set(x.id, 1); order.current.set(x.id, { delay: wait + fresh++ * gap, gap }); }
  useEffect(() => { const ids = new Set(cards.map(x => x.id)); for (const id of [...known.current!.keys()]) if (!ids.has(id)) { known.current!.delete(id); order.current.delete(id); } if (up !== null && !ids.has(up)) lift(null); }, [cards]);
  // Your turn, and nothing you can play is in sight: move along to the first that fits.
  useEffect(() => {
    if (!over) { if (off) setOff(0); return; } if (off > over) { setOff(over); return; } if (!active) return;
    const fits = cards.flatMap((x, i) => can(x) ? [i] : []); if (fits.length && !fits.some(i => spots[i].x > cw * .4 && spots[i].x < p.w - cw * .4)) setOff(Math.max(0, Math.min(over, off + spots[fits[0]].x - p.w * .4)));
  }, [active, cards.length, over]);

  const lift = (i: number | null) => { const t = i === null ? null : cards.find(x => x.id === i) ?? null; setUp(t?.id ?? null); onLift?.(t); };
  const hit = (x: number) => { let i = spots.length - 1; while (i > 0 && x < spots[i].x - cw / 2) i--; return i; };
  const play = (i: number, lifted = UP) => { const t = cards[i]; if (!t) return; if (!active || !can(t)) { setNo(n => n + 1); setUp(t.id); onLift?.(t); feel('bad'); return; } onPlay(t, { ...spots[i], y: spots[i].y - lifted, turn: 0 }); };
  const place = (e: GestureResponderEvent) => { const q = where(e); return { x: q.x - at.current.x, y: q.y - at.current.y }; };
  const end = (e: GestureResponderEvent, lost?: boolean) => {
    const t = touch.current; touch.current = null; setBusy(false); setPush(null); if (!t || lost) return; const { y } = place(e), card = cards[t.i]; if (!card) return;
    if (t.how === 'push') { if (t.y - y > 46) play(t.i, t.y - y); } else if (t.how === '') { if (up === card.id) play(t.i); else { feel('pick'); lift(card.id); } }
  };
  const move = (e: GestureResponderEvent) => {
    const t = touch.current; if (!t) return; const { x, y } = place(e), dx = x - t.x, dy = y - t.y;
    if (!t.how) { if (dy < -11 && -dy > Math.abs(dx) * 1.15) t.how = 'push'; else if (Math.abs(dx) > 8) { t.how = over ? 'slide' : 'look'; setBusy(!!over); } }
    if (t.how === 'slide') { const to = Math.max(0, Math.min(over, t.off - dx)); if (to !== off) setOff(to); }
    if (t.how === 'look') { const i = hit(x); if (dy < -34) { Object.assign(t, { how: 'push', i, x, y }); } else if (cards[i] && cards[i].id !== up) { feel('pick'); lift(cards[i].id); } }
    if (t.how === 'push') { const card = cards[t.i]; if (card) { if (up !== card.id) lift(card.id); setPush({ id: card.id, x: x - t.x, y: Math.min(0, y - t.y) }); } }
  };
  const more = over ? [Math.round(off / step), cards.length - Math.round(off / step) - Math.floor((p.w - 20 - cw) / step) - 1] : [0, 0], topY = p.handY - ch / 2;
  return (
    <>
      <View ref={box} onLayout={() => box.current?.measureInWindow((x: number, y: number) => { at.current = { x, y: y - (topY - UP - 8) }; })}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={e => { const q = place(e); touch.current = { ...q, off, i: hit(q.x), how: '' }; }} onResponderMove={move} onResponderRelease={e => end(e)} onResponderTerminate={e => end(e, true)}
        style={[{ position: 'absolute', left: 0, right: 0, top: topY - UP - 8, bottom: -8, zIndex: push ? 36 : 20 }, web && { touchAction: 'none', userSelect: 'none', cursor: 'pointer' } as object]}>
        {cards.map((t, i) => {
          const s = spots[i], ok = active && can(t), high = up === t.id, held = push?.id === t.id, new_ = order.current.get(t.id), rise = high ? UP : ok ? READY : 0, top = topY - UP - 8;
          const to = lie({ x: s.x + (held ? push.x : 0), y: s.y - top - rise + (held ? push.y : 0), turn: high ? s.turn * .35 : s.turn, scale: s.scale * (high ? 1.07 : 1) }), face = <Lying of={t} dim={active && !ok} />;
          return (
            <Glide key={t.id} to={to} from={new_ ? lie({ ...from, y: from.y - top }) : undefined} delay={new_?.delay} ms={new_ && !busy && !held && !high ? 340 : busy || held ? 0 : 200} accessible accessibilityRole="button" accessibilityLabel={label(t)} aria-disabled={!web && active ? !ok : undefined /* on the website that makes a real disabled button, and a mouse can't slide along those */}
              {...(web ? { onClick: (e: { detail: number }) => { if (e.detail === 0) up === t.id ? play(i) : lift(t.id); } } as object : { onAccessibilityTap: () => up === t.id ? play(i) : lift(t.id) })} style={{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, zIndex: high ? 30 : i }}>
              {new_ ? <TurnOver ms={300} delay={new_.delay + 20} front={face} back={<Lying />} /> : face}
              {high && <View key={no} style={{ position: 'absolute', top: -2, left: -2, right: -2, bottom: -2, borderRadius: 10, borderWidth: 2.5, borderColor: active && !ok ? c.bad : c.ring, pointerEvents: 'none' }} />}
              {on?.(t)}
            </Glide>);
        })}
      </View>
      {more.map((n, i) => n > 0 && <View key={i} aria-hidden style={{ position: 'absolute', zIndex: 21, top: topY - 2, [i ? 'right' : 'left']: 6, height: 24, minWidth: 34, paddingHorizontal: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, pointerEvents: 'none' }}><Say kind="meta" bold num most={1}>{i ? `${n} ›` : `‹ ${n}`}</Say></View>)}
    </>
  );
}
