import { useEffect, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { norm } from '../../rules/util.js';
import { seatOf } from '../../rules/seats.js';
import { Btn, Face, Faces, feel, Field, Icon, Now, Press, Say, Sheet, Sign, space, useTheme, signOf } from '../../ui';
import { useKeyboard } from '../../ui/keyboard';
import { Burst, Keys } from '../../ui/moves';
import { useT } from '../../words';
import { one, type Both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { DARK, FREE, Table, type Spot } from './Table';
import * as words from './words';

type Clue = { t: string; n: number; s?: number };
type Last = { i: number; o: number; by: string; s: number } | null;
/** The whole game in one place: the sides, the clue, and all the words. It's kept from the first clue to the end, so nothing jumps. */
export function SecretWords({ g, S, me, mine, role, act }: GameProps) {
  const { t, L } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), { up } = useKeyboard(), { height } = useWindowDimensions(), low = height < 700;
  const seats = g.seats!, side = role === 'player' ? seatOf(seats, me) : -1, my = side >= 0 ? seats[side] : null, turn = seats[g.turn], clue = g.clue as Clue | null, open = g.open as (number | null)[], last = g.last as Last, end = g.step === 'end';
  const key = (end ? g.key : mine?.key) as number[] | undefined, giver = !!my && my.giver === me, ours = side === g.turn, gives = giver && ours && g.step === 'clue', guess = ours && !giver && g.step === 'guess', cap = g.cap && turn.cap !== turn.giver ? turn.cap : null, may = guess && (!cap || cap === me || !who(cap)?.on), at = (g.sug as Record<string, number>)[me] ?? null;
  const [seen, setSeen] = useState(false), [marks, setMarks] = useState<number[]>([]), [text, setText] = useState(''), [log, setLog] = useState(false), [tip, setTip] = useState<number | null>(null), ref = useRef<TextInputInstance>(null), was = useRef(last?.i ?? -1), hide = giver && !end && !seen, label = (s: number) => one(seats[s].n as Both, L), word = (i: number) => one(g.grid[i], L);
  useEffect(() => { setTip(null); }, [g.step, g.turn, last?.i]); useEffect(() => { if (g.step === 'clue') { setMarks([]); setText(''); } }, [g.step, g.turn]);
  useEffect(() => { if (!last || last.i === was.current) return; was.current = last.i; feel(last.o === DARK ? 'bad' : side >= 0 ? last.o === side ? 'good' : last.s === side ? 'bad' : 'flip' : 'flip'); }, [last?.i]);
  useEffect(() => { if (end) setTimeout(() => feel(g.won !== null && g.won === side ? 'win' : 'flip'), 500); }, [end]);

  // The clue: as many words as you've marked.
  const clean = text.replace(/\s+/g, ' ').trim(), many = /\s/.test(clean), there = (g.grid as string[][]).some((w, i) => open[i] === null && w.some(x => norm(x) === norm(clean))), n = Math.min(6, marks.filter(i => open[i] === null).length), ok = !!norm(clean) && !many && !there && n > 0, say = () => { if (!ok) return; feel('good'); act({ clue: clean, n }, 'clue'); ref.current?.blur(); };
  const mine1 = tip ?? at, tap = (i: number) => {
    if (gives) { if (key?.[i] === side) setMarks(m => m.includes(i) ? m.filter(x => x !== i) : m.length < 6 ? [...m, i] : m); return; }
    if (!guess) return; if (mine1 === i) { if (may) { act({ pick: i }, 'pick'); setTip(null); } else { act({ tip: -1 }, 'tip'); setTip(-1); } return; }
    setTip(i); act({ tip: i }, 'tip');
  };
  const sug = g.sug as Record<string, number>, spots: Spot[] = (g.grid as Both[]).map((w, i) => {
    const o = open[i], k = hide ? undefined : key?.[i], tips = guess || g.step === 'guess' ? Object.entries(sug).filter(([id, x]) => x === i && (id !== me || tip === null || tip === i)).map(([id]) => who(id)).filter(p => !!p) : [], whose = (x: number) => x === DARK ? t('trap') : x === FREE ? t('free') : label(x);
    return { w: one(w, L), open: o, key: end && o !== null ? undefined : k, own: !end && k !== undefined && k === side, mark: gives ? marks.includes(i) : giver && g.step === 'guess' && ours ? marks.includes(i) && o === null : guess && mine1 === i, tips, label: [one(w, L), o !== null ? `${t('open')}: ${whose(o)}` : k !== undefined ? whose(k) : '', tips.map(p => p.name).join(', ')].filter(Boolean).join(', ') };
  });
  const what = last && (last.o === DARK ? t('was.trap', { w: word(last.i) }) : last.o === FREE ? t('was.free', { w: word(last.i) }) : last.o === side && last.s === side ? t('was.ours', { w: word(last.i) }) : t('was.side', { w: word(last.i), side: label(last.o) })) || undefined, gone = ours && !giver && !end && turn.giver && !who(turn.giver)?.on && g.step === 'clue';
  const line = end ? { s: 'tell', t: g.won === null ? t('now.end') : g.won === side ? t('now.won') : t('now.lost', { side: label(g.won) }) } : hide ? { s: 'do', t: t('now.warn') } : gives ? { s: 'do', t: many ? t('one') : there && norm(clean) ? t('table') : t('now.give') } : g.step === 'clue' && last && side >= 0 && last.s === side && last.o !== side && !ours ? { s: 'tell', t: t('now.miss', { side: label(g.turn) }) } : g.step === 'clue' ? { s: ours || side < 0 ? 'wait' : 'watch', t: t('now.wait', { name: name(turn.giver) }) } : guess ? { s: 'do', t: mine1 !== null && mine1 >= 0 && may ? t('now.again') : may ? t('now.pick') : t('now.tip', { name: name(cap) }) } : giver && ours ? { s: 'watch', t: t('now.hush') } : { s: 'watch', t: t('now.them', { side: label(g.turn) }) };
  const gap = low ? space.small : space.gap;
  return (
    <View style={{ flex: 1, gap }}>
      {up && gives ? null : <Now state={line.s as 'do'} sub={gives || hide || end ? undefined : what}>{line.t}</Now>}
      {up && gives ? null : <Sides {...{ g, S, side, label }} />}
      {gives && !hide ? <View style={{ flexDirection: 'row', gap: space.small, alignItems: 'center' }}><View style={{ flex: 1 }}><Field ref={ref} quiet label={t('clue')} placeholder={t('clue.hint')} value={text} onChangeText={setText} maxLength={24} returnKeyType="send" onSubmitEditing={say} /></View><Btn fit off={!ok} onPress={say}>{n ? t('say', { n }) : t('say.none')}</Btn></View>
        : end ? <Ended {...{ g, label, side }} />
        : <ClueLine {...{ g, clue, turn: g.turn, who, t }} onPress={() => setLog(true)} end={gone ? <Btn fit onPress={() => act({ lead: 1 }, 'lead')}>{t('lead')}</Btn> : may && g.picks > 0 ? <Btn fit kind="quiet" onPress={() => act({ stop: 1 }, 'pick')}>{t('stop')}</Btn> : null} gone={gone ? t('away', { name: name(turn.giver) }) : undefined} />}
      <Table of={spots} onPick={gives && !hide || guess ? tap : undefined} small={up && gives} />
      {hide && <View style={{ position: 'absolute', start: 0, end: 0, bottom: 0, top: 0, justifyContent: 'center', alignItems: 'center' }}><View style={{ width: '100%', maxWidth: 340, borderRadius: 24, padding: space.group, gap: space.gap, backgroundColor: c.surf, borderWidth: 2, borderColor: c.ring, alignItems: 'center' }}><Icon name="eye" size={30} tone="acc" /><Say kind="h2" center>{t('warn')}</Say><Say tone="mut" center>{t('warn.b')}</Say><Btn onPress={() => { feel('flip'); setSeen(true); }}>{t('warn.go')}</Btn></View></View>}
      <Log {...{ g, S, label, side }} open={log} onClose={() => setLog(false)} />
    </View>
  );
}

type Some = { g: GameProps['g']; label(s: number): string; side: number };
/** How many words each side still has to find. The one whose turn it is stands out. */
function Sides({ g, label, side }: Some & { S: GameProps['S'] }) {
  const { t } = useT(words), { color: c } = useTheme(), few = g.seats!.length < 3;
  return <View style={{ flexDirection: 'row', gap: space.small }}>{g.seats!.map((_, s) => { const on = s === g.turn && g.step !== 'end'; return (
    <View key={s} accessible accessibilityRole="image" accessibilityLabel={`${label(s)}, ${t('to', { n: g.need[s] })}`} style={{ flex: 1, height: 34, borderRadius: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: space.small, backgroundColor: on ? c.surf : undefined, borderWidth: on ? 2 : 1, borderColor: on ? c.ring : c.line }}>
      <Sign n={signOf(s)} size={17} />{few && <Say kind="meta" bold={s === side} tone={on ? 'ink' : 'mut'} lines={1} most={1} style={{ flexShrink: 1 }}>{label(s)}</Say>}<Say kind="h3" num most={1}>{g.need[s]}</Say>
    </View>); })}</View>;
}

/** The clue, large, with how many guesses are left. Before there is one: who's thinking. Tap it for the sides and the clues so far. */
function ClueLine({ g, clue, turn, who, t, end, gone, onPress }: { g: GameProps['g']; clue: Clue | null; turn: number; who(id?: string | null): GameProps['S']['players'][number] | undefined; t(k: 'for' | 'left' | 'think' | 'log', o?: object): string; end: React.ReactNode; gone?: string; onPress(): void }) {
  const { color: c } = useTheme(), { width } = useWindowDimensions(), g0 = who(g.seats![turn].giver), long = clue ? [...clue.t].length : 0, wide = width > 360 && !end;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}>
      <Press onPress={onPress} label={clue ? `${clue.t}, ${t('for', { n: clue.n })}, ${t('left', { n: g.tries })}` : undefined} hint={t('log')} style={{ flex: 1 }} look={{ minHeight: 60, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.gap, paddingVertical: 6, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>
        {clue ? <Sign n={signOf(turn)} size={34} tile /> : g0 ? <Face p={g0} size={38} away={!g0.on} /> : null}
        <View style={{ flex: 1 }}>{clue
          ? <Keys key={clue.t} frames={[{ scale: .8, opacity: 0 }, { at: .6, scale: 1.04 }, {}]} ms={360}><Say kind={long < (wide ? 12 : 7) ? 'h1' : long < (wide ? 18 : 12) ? 'h2' : 'h3'} lines={1} most={1}>{clue.t}</Say><Say kind="meta" tone="mut" num lines={1} most={1.1}>{t('left', { n: g.tries })}</Say></Keys>
          : <Say kind="h3" tone="mut" lines={1} most={1.2}>{gone ?? t('think', { name: g0?.name ?? '' })}</Say>}</View>
        {clue && !end ? <View style={{ minWidth: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cta }}><Say kind="h2" num tone="ctai" most={1}>{clue.n}</Say></View> : null}
        {!end && <Icon name="list" size={18} tone="mut" />}
      </Press>
      {end}
    </View>
  );
}

function Ended({ g, label, side }: Some) {
  const { t } = useT(words), { color: c } = useTheme(), won = g.won as number | null;
  return <View style={{ minHeight: 60, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.gap, backgroundColor: c.surf, borderWidth: won !== null ? 2 : 1, borderColor: won !== null ? c.ring : c.line }}>{won !== null && <Sign n={signOf(won)} size={38} tile />}<Say kind="h3" style={{ flex: 1 }}>{won === null ? t('over') : t('wins', { side: label(won) })}</Say>{won !== null && won === side ? <View style={{ position: 'absolute', start: '50%', top: 30 }}><Burst /></View> : null}</View>;
}

/** Who's on each side, and every clue so far. */
function Log({ g, S, label, side, open, onClose }: Some & { S: GameProps['S']; open: boolean; onClose(): void }) {
  const { t } = useT(words), log = g.log as Clue[];
  return (
    <Sheet open={open} onClose={onClose} title={t('log')}>
      {g.seats!.map((x, s) => { const mine = log.filter(l => l.s === s); return (
        <View key={s} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><Sign n={signOf(s)} size={20} /><Say kind="h3" bold={s === side} style={{ flex: 1 }}>{label(s)}</Say><Faces of={x.who.map(id => S.players.find(p => p.id === id)).filter(p => !!p)} size={28} on="surf" /></View>
          <Say tone="mut" num>{mine.length ? mine.map(l => `\u2068${l.t}\u2069 \u2066${l.n}\u2069`).join(' · ') : t('log.none')}</Say>
          <Say kind="meta" tone="mut">{t('role.is', { name: S.players.find(p => p.id === x.giver)?.name ?? '' })}</Say>
        </View>); })}
    </Sheet>
  );
}
