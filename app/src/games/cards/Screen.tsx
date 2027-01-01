import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { fitsCard } from '../../rules/cards1.js';
import { seatOf } from '../../rules/seats.js';
import { CardFront, Face, feel, Now, Press, Round, Say, Sheet, size, space, through, useTheme, type Person } from '../../ui';
import { SIGN_PATHS } from '../../ui/CardArt';
import { SIGNS } from '../../ui/theme';
import { Burst, Count, Fly, Glide, Keys, TurnOver } from '../../ui/moves';
import { CARD_H, CARD_W, EdgeLight, floor, Halo, Hand, Landing, lie, Lying, Middle, place, Ring, Seat, setTable, Who, type Place, type Spot, type Tile, type Time } from '../../ui/table';
import { useT } from '../../words';
import { one } from '../say';
import type { GameProps } from '../types';
import { tile, useFlow, type Card } from './flow';
import * as words from './words';

const worth = (v: Card['v']) => typeof v === 'number' ? v : v === 'any' || v === 'four' ? 50 : 20, COL = ['col0', 'col1', 'col2', 'col3'] as const;
type Box = { w: number; h: number; x: number; y: number };

/** What `Cards` in Tables.tsx adds when there are two tables. */
type More = { /** Under the line that says what to do, or beside it on a small phone. */ head?: ReactNode; side?: ReactNode; /** A smaller line in it: how the other table is doing. */ sub?: string; /** The final. */ grand?: boolean; /** What the winner's panel says. */ under?(t: (k: 'fin.won' | 'goes') => string): string | null };
export function Table({ g, S, me, mine, act, now, head, side, sub, grand, under: says }: GameProps & More) {
  const { t, L } = useT(words), { width: W, height: H } = useWindowDimensions(), [box, setBox] = useState<Box | null>(null), view = useRef<any>(null), seats = g.seats ?? [], n = seats.length;
  const at = seatOf(seats, me), watch = at < 0, base = watch ? 0 : at, p = useMemo(() => box ? place(box.w, box.h, n, watch) : null, [box, n, watch]), order = useMemo(() => Array.from({ length: n }, (_, i) => (base + i) % n), [base, n]);
  const flow = useFlow(g, p, order, watch, now, { slow: t('m.slow'), caught: t('m.caught'), bluff: t('m.bluff'), fair: t('m.fair'), last: t('m.last'), skip: t('m.skip'), rev: t('m.rev'), take: k => t('m.take', { n: k }) });
  const [lift, setLift] = useState<Tile | null>(null), [ask, setAsk] = useState<{ x: Card; from: Spot } | null>(null), [help, setHelp] = useState(false), say = useRef(false), key = `${g.tok}`;

  // The picture behind is stretched so its table is exactly here.
  const under = box && p ? { cx: box.x + p.cx, cy: box.y + p.cy, a: p.edge.a, b: p.edge.b } : null, real = under ? floor(under, W, H) : null;
  useLayoutEffect(() => { if (under) setTable(under); }, [box, p]);

  const who = (s: number): Person[] => seats[s].who.map(id => S.players.find(x => x.id === id)).filter(x => !!x), on = (s: number) => !seats[s].who.length || seats[s].who.some(id => S.players.find(x => x.id === id)?.on), name = (s: number) => one(seats[s].n, L), colour = (c: number) => t(COL[c] ?? 'col0');
  const turn = g.step === 'turn' ? g.turn as number : -1, over = g.step === 'over', hand: Card[] = useMemo(() => (mine?.hand ?? []).filter((x: Card) => x.i !== flow.sent), [mine?.hand, flow.sent]), tiles = useMemo(() => hand.map(x => tile(x)), [hand]), card = (id: number) => hand.find(x => x.i === id);
  const capt = S.players.find(x => x.id === seats[base]?.cap), may = !watch && (!g.cap || seats[base].cap === me || !capt?.on), my = !watch && turn === base && flow.sent === null, go = my && may, drew: number | null = mine?.drew ?? null, choose = go && g.col === 4;
  const fits = (x: Card) => g.col !== 4 && (drew === null ? !g.drew && fitsCard(g as never, x as never) : x.i === drew && fitsCard(g as never, x as never)), some = go && hand.some(fits), team = !watch && seats[base].who.length > 1;
  const time: Time | null = turn >= 0 && g.timed ? { end: g.end, dur: g.dur, now } : null;

  useEffect(() => { setAsk(null); say.current = false; }, [key]);
  useEffect(() => { if (over && g.won === base && !watch) { const w = setTimeout(() => feel('win'), 900); return () => clearTimeout(w); } }, [over]);
  // Someone with one card who hasn't said so: a moment first, then anyone may catch them.
  const [late, setLate] = useState(false), open = typeof g.open === 'number' && g.open !== base && !watch ? g.open as number : -1; useEffect(() => { setLate(false); if (open < 0) return; const w = setTimeout(() => setLate(true), 1600); return () => clearTimeout(w); }, [open]);

  const put = (x: Card, from: Spot, c?: number) => { setAsk(null); setLift(null); act({ play: x.i, ...(c === undefined ? {} : { c }), ...(say.current ? { call: 1 } : {}) }); flow.send(x, from, c); };
  const play = (q: Tile, from: Spot) => { const x = card(q.id); if (!x) return; if (x.c === 4) { feel('pick'); setAsk({ x, from }); } else put(x, from); };
  const lifted = (q: Tile | null) => { setLift(q); if (team && !(q === null && !lift)) act({ tip: q ? q.id : -1 }, 'tip'); };
  const spotOf = (x: Card): Spot => { const i = hand.indexOf(x), s = p!.cards(hand.length).spots[i]; return { ...s, y: s.y - 26, turn: 0 }; };
  const called = g.called[base] || say.current, [, again] = useState(0), shout = () => { feel('good'); if (my && hand.length === 2) say.current = true; act({ call: 1 }); again(n => n + 1); };
  const named = (q: Tile) => { const v = t(`v.${q.v}` as 'v.any'); return q.sign === 4 ? v : t('card', { c: colour(q.sign), v: q.v.length > 1 ? v : q.v }); }, label = (q: Tile) => { const x = card(q.id), c = named(q); return go && x && fits(x) ? t('card.ok', { card: c }) : c; }, seen = flow.heap.at(-1);

  const sign = tile(g.top).v, needs = sign.length > 1 ? t(`v.${sign}` as 'v.skip') : sign;
  const line = g.step === 'deal' ? t('now.deal') : over ? g.cut ? t('now.cut', { name: name(g.won) }) : g.won === base && !watch ? t(team ? 'now.wonT' : 'now.won') : t('now.they', { name: name(g.won) })
    : choose || ask ? t('now.col') : my && !may ? t('now.capt', { name: capt?.name ?? '' }) : go ? g.pend ? g.dare ? t('now.dare') : t(some ? 'now.pend' : 'now.take', { n: g.pend }) : drew !== null ? t('now.kept') : !some ? t('now.none') : lift && !fits(card(lift.id) ?? { i: -1, c: -1, v: -1 }) ? t(tile(g.top).sign === 4 ? 'now.unfit1' : 'now.unfit', { c: colour(g.col), v: needs }) : lift && fits(card(lift.id) ?? { i: -1, c: -1, v: -1 }) ? t('now.again') : t('now.play')
    : !watch && hand.length === 1 && g.open === base ? t('now.say') : turn < 0 ? t('now.ready') : flow.sent !== null ? t('now.sent') : g.after === base && !watch ? t('now.next', { name: name(turn) }) : t('now.turn', { name: name(turn) });
  const act2 = go || !watch && g.open === base && hand.length === 1 || over && g.won === base && !watch, up = lift ? card(lift.id) : undefined, kept = drew !== null ? card(drew) : undefined;

  const buttons = !p || over || watch || choose || ask ? [] : [
    late && open >= 0 && g.count[open] === 1 && <Act key="c" hot onPress={() => act({ catch: 1 })}>{t('catch', { name: name(open) })}</Act>,
    (my && hand.length === 2 && !g.pend && g.step === 'turn' || hand.length === 1 && g.open === base) && !called && <Act key="s" hot onPress={shout}>{t('say')}</Act>,
    go && !g.pend && drew === null && <Act key="d" hot={!some} onPress={() => act({ draw: 1 })}>{t('take')}</Act>,
    go && g.pend > 0 && !g.dare && <Act key="p" hot={!some} onPress={() => act({ draw: 1 })}>{t('takeN', { n: g.pend })}</Act>,
    go && drew !== null && <Act key="k" onPress={() => act({ pass: 1 })}>{t('keep')}</Act>,
    go && (kept ?? (up && fits(up) ? up : undefined)) && !(hand.length === 2 && !called) && <Act key="y" hot onPress={() => { const x = kept ?? up!; play(tile(x), spotOf(x)); }}>{t('play')}</Act>,
  ].filter(x => !!x);

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><View style={{ flex: 1 }}><Now over sub={sub} state={act2 ? 'do' : watch ? 'watch' : 'wait'}>{line}</Now></View>{side}</View>
      {head}
      <View ref={view} style={{ flex: 1, marginHorizontal: -space.near, marginBottom: watch ? 0 : -space.small }} onLayout={e => { const { width: w, height: h } = e.nativeEvent.layout; view.current?.measureInWindow((x: number, y: number) => setBox(b => b && b.w === w && b.h === h && b.x === x && b.y === y ? b : { w, h, x, y })); }}>
        {p && real && under && <>
          {grand && <Halo cx={p.cx} cy={p.cy} a={real.a} b={real.b} />}
          <EdgeLight cx={p.cx} cy={p.cy} a={real.a} b={real.b} dir={g.dir} />{grand && <EdgeLight cx={p.cx} cy={p.cy} a={real.a} b={real.b} dir={g.dir} start={0} />}
          <Middle p={p} heap={flow.heap} stock={g.stock} sign={flow.heap.length ? g.col : 4} name={g.col < 4 ? colour(g.col) : ''} dir={g.dir} top={seen && t('top', { card: named(seen), c: g.col < 4 ? colour(g.col) : '' })} take={t('take')} tap={go && !choose && !ask && drew === null && !g.dare ? () => act({ draw: 1 }) : null} glow={go && !some && drew === null && g.col !== 4} />
          {over && g.hands && <Turned g={g} p={p} order={order} watch={watch} />}
          {order.map((s, i) => i > 0 && <Seat key={i} p={p} i={i} of={who(s)} name={name(s)} count={over ? g.count[s] : flow.shown(s)} note={over && g.hands ? score(g, s) : undefined} away={!on(s)} time={turn === s ? time : null} last={g.step === 'turn' && g.count[s] === 1 ? t('last') : null} lit={over && g.won === s} bare={over} label={t('seat', { name: name(s), cards: t('cards', { n: g.count[s] }) })} />)}
          {watch ? <Backs p={p} n={over ? 0 : flow.shown(base)} /> : <Hand key={g.round} p={p} cards={tiles} active={go && !choose} can={q => { const x = card(q.id); return !!x && fits(x); }} onPlay={play} onLift={lifted} label={label} from={p.deck} wait={flow.wait} gap={flow.gap} deal={flow.deal} on={team ? q => <Tips of={Object.entries(mine?.sug ?? {}).filter(([id, c]) => id !== me && c === q.id).map(([id]) => S.players.find(x => x.id === id)).filter(x => !!x)} /> : undefined} />}
          {p.pill > 0 && <Mine p={p} of={who(base)} name={name(base)} note={over && g.hands ? score(g, base) : t('cards', { n: watch ? flow.shown(base) : hand.length })} time={turn === base ? time : null} lit={over && g.won === base} />}
          {p.pill > 0 && !watch && <View style={{ position: 'absolute', right: space.gap, bottom: 4, zIndex: 22 }}><Round icon="help" label={t('help')} onPress={() => setHelp(true)} /></View>}
          {over && g.hands && !g.two && <Points g={g} p={p} order={order} />}
          {flow.air.map(f => <Fly key={f.id} from={lie(f.from)} to={lie(f.to)} ms={f.ms} delay={f.delay} onDone={() => flow.land(f.id)} style={{ width: CARD_W, height: CARD_H, zIndex: f.card ? 40 : 15 }}>{f.card ? f.up ? <Lying of={f.card} /> : <TurnOver ms={f.ms} delay={f.delay} front={<Lying of={f.card} />} back={<Lying />} /> : <Lying />}</Fly>)}
          {flow.marks.map(m => { const i = order.indexOf(m.seat), s = i > 0 ? p.seats[i] : { x: p.cx, y: p.handY - 14 }; return <Landing key={m.id} m={m} x={s.x} y={s.y} wide={p.w} onDone={flow.gone} />; })}
          {my && !may && <View style={[{ position: 'absolute', left: space.mid, right: space.mid, top: p.rowY + 10, alignItems: 'center', zIndex: 35 }, through]}><Note>{t('tip')}</Note></View>}
          {buttons.length > 0 && <View style={[{ position: 'absolute', left: space.small, right: space.small, top: p.rowY, height: p.row, flexDirection: 'row', justifyContent: 'center', gap: 10, zIndex: 35 }, through]}>{buttons}</View>}
          {go && g.dare && g.pend > 0 && <Dare p={p} q={t('dare.q', { name: name(g.dare.s), c: colour(g.dare.c) })} b={t('dare.b')} take={t('takeN', { n: g.pend })} dare={t('dare')} onTake={() => act({ draw: 1 })} onDare={() => act({ dare: 1 })} />}
          {(choose || ask) && <Colours p={p} x={ask ? tile(ask.x) : null} title={t(ask ? 'pick' : 'pick.first')} warn={ask?.x.v === 'four' && hand.some(x => x.c === g.col) ? t('bluff', { c: colour(g.col) }) : ''} names={COL.map(k => t(k))} onPick={c => { feel('good'); if (ask) put(ask.x, { ...p.pile, y: p.cy, x: p.cx }, c); else act({ col: c }); }} back={ask ? t('back') : ''} onBack={() => setAsk(null)} />}
          {over && <Won p={p} of={who(g.won)} title={g.won === base && !watch ? t(team ? 'now.wonT' : 'now.won') : t('now.they', { name: name(g.won) })} plus={g.two ? 0 : g.plus} under={g.two ? says?.(t) ?? '' : g.plus ? t('pts') : t('nobody')} mine={g.won === base && !watch} />}
        </>}
      </View>
      <Help open={help} onClose={() => setHelp(false)} />
    </>
  );
}
/** What someone's pill says at the end: what their cards were worth, or the winner's points; in a game to 500, everyone's total. */
const score = (g: GameProps['g'], s: number) => g.two && s === g.won ? '0' : g.goal ? String(g.score[s]) : s === g.won ? `\u2066+${g.plus}\u2069` : String((g.hands[s] as Card[]).reduce((n, x) => n + worth(x.v), 0));

/** A button over the table, for use in a hurry. */
function Act({ children, onPress, hot }: { children: string; onPress(): void; hot?: boolean }) {
  const { color: c } = useTheme();
  return <Press onPress={onPress} style={{ flexShrink: 1 }} look={{ height: size.hurry, minWidth: 96, paddingHorizontal: 18, borderRadius: size.hurry / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: hot ? c.cta : c.surf, borderWidth: hot ? 2 : 1, borderColor: hot ? c.ring : c.line, boxShadow: `0px 3px 10px ${c.shade}55` }}><Say kind="button" tone={hot ? 'ctai' : 'ink'} lines={1} most={1.2}>{children}</Say></Press>;
}
const Note = ({ children }: { children: string }) => { const { color: c } = useTheme(); return <View style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, pointerEvents: 'none' }}><Say kind="meta" center>{children}</Say></View>; };
/** My own place, in front of my cards: also for whoever a watcher sits behind. */
function Mine({ p, of, name, note, time, lit }: { p: Place; of: Person[]; name: string; note: string; time: Time | null; lit?: boolean }) {
  const { color: c } = useTheme(), { rtl } = useT(), hot = !!time || lit;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 3, alignItems: 'center', zIndex: 22, pointerEvents: 'none' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, height: 46, paddingLeft: rtl ? 16 : 3, paddingRight: rtl ? 3 : 16, borderRadius: 23, maxWidth: p.w - 130, backgroundColor: c.surf, borderWidth: hot ? 2 : 1, borderColor: hot ? c.ring : c.line, boxShadow: `0px 2px 9px ${c.shade}66` }}>
        <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Who of={of} size={32} />{time && <View style={{ position: 'absolute', top: 0, left: 0 }}><Ring size={40} wide={3.5} {...time} /></View>}</View>
        <Say kind="h3" lines={1} most={1.15} style={{ flexShrink: 1 }}>{name}</Say><Say tone="mut" num lines={1} most={1.15} style={{ flexShrink: 0 }}>{note}</Say>
      </View>
    </View>
  );
}
/** For someone watching: the cards of the first player, from the back. */
const Backs = ({ p, n }: { p: Place; n: number }) => <>{p.cards(Math.min(n, 20)).spots.map((s, i) => <Glide key={i} to={lie(s)} ms={200} style={{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, pointerEvents: 'none' }}><Lying /></Glide>)}</>;
/** Who in my team suggests this card. */
const Tips = ({ of }: { of: Person[] }) => of.length ? <View style={{ position: 'absolute', top: -14, left: -4, flexDirection: 'row' }}>{of.slice(0, 2).map((x, i) => <View key={x.id ?? i} style={{ marginLeft: i ? -8 : 0 }}><Face p={x} size={26} ring="ring" /></View>)}</View> : null;

function Panel({ p, children, wide = 290 }: { p: Place; children: React.ReactNode; wide?: number }) {
  const { color: c } = useTheme(), w = Math.min(p.w - 28, wide);
  return <View style={[{ position: 'absolute', left: (p.w - w) / 2, width: w, bottom: p.h - p.rowY - p.row, zIndex: 50 }, through]}><Keys frames={[{ y: 14, opacity: 0, scale: .96 }, {}]} ms={220} delay={340}><View style={{ gap: space.gap, padding: space.near, borderRadius: 24, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, boxShadow: `0px 8px 24px ${c.shade}66` }}>{children}</View></Keys></View>;
}
/** A plus four: take it, or say they had no right to play it. */
const Dare = ({ p, q, b, take, dare, onTake, onDare }: { p: Place; q: string; b: string; take: string; dare: string; onTake(): void; onDare(): void }) => <Panel p={p}><View style={{ gap: 2 }}><Say kind="h3" center>{q}</Say><Say kind="meta" tone="mut" center>{b}</Say></View><View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}><Act onPress={onTake}>{take}</Act><Act hot onPress={onDare}>{dare}</Act></View></Panel>;

/** Four big quarters round the card: each with its sign and its name. */
function Colours({ p, x, title, warn, names, onPick, back, onBack }: { p: Place; x: Tile | null; title: string; warn: string; names: string[]; onPick(c: number): void; back: string; onBack(): void }) {
  const born = useRef(Date.now()), calm = (f: () => void) => () => { if (Date.now() - born.current > 350) f(); };       // a browser follows a touch with a click of its own, on whatever is there by then: that one must not close what it has just opened
  const { color: c, dark } = useTheme(), d = Math.min(p.w - 44, Math.max(236, Math.min(300, p.B * 1.35))), q = (d - 8) / 2, hole = d * .34, top = Math.max(4, Math.min(p.cy - d / 2, p.rowY + p.row - d - 40 - (warn ? 44 : 0)));
  return (
    <>
      <Press still label={back || title} off={!back} onPress={calm(onBack)} style={{ position: 'absolute', left: 0, right: 0, top: -4, bottom: -12, zIndex: 44 }} look={{ width: '100%', height: '100%' }}><Svg width="100%" height="100%" viewBox="0 0 10 100" preserveAspectRatio="none"><Defs><LinearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c.shade} stopOpacity={0} /><Stop offset=".14" stopColor={c.shade} stopOpacity={dark ? .6 : .42} /><Stop offset="1" stopColor={c.shade} stopOpacity={dark ? .6 : .42} /></LinearGradient></Defs><Rect width={10} height={100} fill="url(#veil)" /></Svg></Press>
      <View style={[{ position: 'absolute', left: 0, right: 0, top, alignItems: 'center', gap: space.small, zIndex: 50 }, through]}>
        <View style={{ width: d, height: d, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {SIGNS.map((s, i) => { const r = { borderRadius: 14, [['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'][i]]: q }, in_ = { paddingLeft: i % 2 ? q * .22 : q * .06, paddingRight: i % 2 ? q * .06 : q * .22, paddingTop: i > 1 ? q * .26 : 0, paddingBottom: i > 1 ? 0 : q * .26 };
            return <Keys key={i} frames={[{ scale: .6, opacity: 0, x: i % 2 ? -q / 3 : q / 3, y: i > 1 ? -q / 3 : q / 3 }, {}]} ms={240} delay={i * 35}><Press label={names[i]} onPress={calm(() => onPick(i))} look={{ width: q, height: q, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: s.fill, borderWidth: 2, borderColor: c.surf, ...r, ...in_ }}><Svg width={34} height={34} viewBox="0 0 24 24"><Path d={SIGN_PATHS[i]} fill={s.on} /></Svg><Say kind="h3" most={1.1} lines={1} style={{ color: s.on }}>{names[i]}</Say></Press></Keys>; })}
          <View style={{ position: 'absolute', left: (d - hole) / 2, top: (d - hole) / 2, width: hole, height: hole, borderRadius: hole, backgroundColor: c.surf, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>{x ? <CardFront sign={x.sign} v={x.v} width={hole * .5} /> : <Say kind="h1">?</Say>}</View>
        </View>
        <View style={{ maxWidth: d + 20, paddingHorizontal: space.mid, paddingVertical: space.small, borderRadius: 18, backgroundColor: c.surf }}><Say kind="h3" center>{title}</Say>{warn ? <Say kind="meta" tone="mut" center>{warn}</Say> : null}</View>
      </View>
    </>
  );
}

/** The end of a round: everyone's cards turn over, the right way up for whoever is looking. Under the names. */
const Turned = ({ g, p, order, watch }: { g: GameProps['g']; p: Place; order: number[]; watch: boolean }) => <>{order.map((s, i) => (i > 0 || watch) && s !== g.won && (i ? p.fan(i, g.hands[s].length) : p.cards(Math.min(20, g.hands[s].length)).spots).map((f, j) => { const t = (f.turn % 360 + 360) % 360, up = { ...f, turn: t > 91 && t < 269 ? f.turn - 180 : f.turn }, wait = 600 + i * 90; return (
  <Glide key={s + '.' + j} to={lie({ ...up, scale: f.scale * (i ? 1.16 : 1) })} from={lie(up)} ms={320} delay={wait} style={{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, pointerEvents: 'none' }}><TurnOver ms={340} delay={wait} front={<Lying of={tile(g.hands[s][j])} />} back={<Lying />} /></Glide>); }))}</>;
/** And what they were worth flies to the winner. */
function Points({ g, p, order }: { g: GameProps['g']; p: Place; order: number[] }) {
  const win = order.indexOf(g.won), to = win > 0 ? p.seats[win] : { x: p.cx, y: p.h - 30 };
  return <>{order.map((s, i) => { const sum = (g.hands[s] as Card[]).reduce((n, x) => n + worth(x.v), 0), from = i ? p.seats[i] : { x: p.cx, y: p.handY - 50 }; return s !== g.won && g.plus > 0 && sum > 0 && (
    <Keys key={s} frames={[{ ...from, opacity: 0, scale: .6 }, { at: .14, ...from, scale: 1.15 }, { at: .3, ...from }, { at: .92, ...to }, { at: 1, ...to, scale: .6, opacity: 0 }]} ms={1100} delay={1500 + i * 130} curve="both" style={{ position: 'absolute', left: -30, top: -15, width: 60, alignItems: 'center', pointerEvents: 'none', zIndex: 32 }}><Chip>{`\u2066+${sum}\u2069`}</Chip></Keys>); })}</>;
}
const Chip = ({ children }: { children: string }) => { const { color: c } = useTheme(); return <View style={{ height: 30, minWidth: 44, paddingHorizontal: 9, borderRadius: 15, backgroundColor: c.cta, borderWidth: 2, borderColor: c.ring, alignItems: 'center', justifyContent: 'center' }}><Say kind="h3" tone="ctai" num most={1}>{children}</Say></View>; };
function Won({ p, of, title, plus, under, mine }: { p: Place; of: Person[]; title: string; plus: number; under: string; mine: boolean }) {
  const { color: c } = useTheme(), w = Math.max(132, Math.min(p.w - 2 * (p.face + 64), 176)), d = p.low ? 44 : 60;
  return <View style={{ position: 'absolute', left: p.cx - w / 2, width: w, top: p.cy - 90 * p.k, height: 180 * p.k, alignItems: 'center', justifyContent: 'center', zIndex: 30, pointerEvents: 'none' }}><Keys frames={[{ scale: .7, opacity: 0 }, { at: .7, scale: 1.05 }, {}]} ms={420} delay={950} style={{ alignItems: 'center' }}>
    <View style={{ width: w, alignItems: 'center', gap: 2, paddingVertical: space.gap, paddingHorizontal: space.small, borderRadius: 24, backgroundColor: c.surf, borderWidth: 2, borderColor: c.ring, boxShadow: `0px 8px 26px ${c.shade}77` }}><View style={{ marginBottom: 4 }}><Who of={of} size={d} /></View><Say kind="h3" center lines={2} most={1.15}>{title}</Say>{plus > 0 && <Count kind="h1" n={plus} from={0} ms={900} delay={2100} tone="acc" />}{under ? <Say kind="meta" tone="mut" center most={1.1}>{under}</Say> : null}</View>
    {mine && <View style={{ position: 'absolute', top: '40%' }}><Burst n={18} far={140} /></View>}
  </Keys></View>;
}

/** What each card does, in pictures. */
function Help({ open, onClose }: { open: boolean; onClose(): void }) {
  const { t } = useT(words), rows = [[0, '7', 'h.num'], [1, 'skip', 'h.skip'], [2, 'rev', 'h.rev'], [3, '+2', 'h.+2'], [4, 'any', 'h.any'], [4, '+4', 'h.+4']] as const;
  return <Sheet open={open} onClose={onClose} title={t('help')}><View style={{ gap: space.gap }}>{rows.map(([s, v, k]) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: space.mid }}><CardFront sign={s} v={v} width={44} /><Say style={{ flex: 1 }}>{t(k)}</Say></View>)}<Say tone="mut">{t('h.last')}</Say></View></Sheet>;
}
