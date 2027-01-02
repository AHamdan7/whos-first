import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import type { Player } from '../../net/types';
import { blind } from '../../rules/ink.js';
import { Btn, Face, Faces, feel, Link, Now, Peek, Press, radius, Round, Say, size, space, useTheme } from '../../ui';
import { album } from '../../ui/draw/album';
import type { Line } from '../../ui/draw/easel';
import { Ink } from '../../ui/draw/Ink';
import { Paper, Sheet } from '../../ui/draw/Paper';
import { Pens } from '../../ui/draw/Pens';
import * as pw from '../../ui/draw/words';
import { Keys } from '../../ui/moves';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import * as words from './words';

type Strokes = number[][];
const MOST = 420, EACH = 161;       // what the rules let through: numbers in all, and in one line
const hand: { key: string; s: Strokes; /** What was there before the paper was cleared. */ was: Strokes } = { key: '', s: [], was: [] };       // this person's lines, which they can't see, kept in case the page is drawn again

export function Blind(p: GameProps) { return p.g.step === 'draw' || p.g.step === 'hold' ? p.role === 'player' ? <Draw {...p} /> : <Look {...p} /> : p.g.step === 'vote' ? <Vote {...p} /> : <Best {...p} />; }

function Draw({ g, S, me, act }: GameProps) {
  const { t } = useT(words), { t: d } = useT(pw), { waiting, line } = useWho(S, me), key = `${S.nightId}.${g.tok.split('.')[1]}.${g.round}`, [, turn] = useState(0), [c, setC] = useState(0), now = useRef<number[]>([]), done = g.got.includes(me), over = g.step === 'hold'; if (hand.key !== key) { hand.key = key; hand.s = []; hand.was = []; }
  const s = hand.s, used = s.reduce((n, l) => n + l.length, 0), full = used > MOST - 8, send = (more = {}) => act({ s: hand.s, ...more }, 'ink'), q = g.q as [string, string];
  useEffect(() => { if (over && !done) { feel('bad'); if (hand.s.length) send(); } }, [over]);
  // The paper is 500 wide for the pen and 100 in the message. Points too close together are left out, so a long drawing still fits.
  const ink = (p: number[], _n: number, end: boolean) => { const l = now.current; for (let i = 0; i < p.length; i += 2) { const x = Math.round(p[i] / 5), y = Math.round(p[i + 1] / 5), last = i >= p.length - 2 && end; if (l.length < 2 || (Math.hypot(x - l.at(-2)!, y - l.at(-1)!) >= (last ? 1 : 2.4) && l.length < EACH - 1)) l.push(x, y); } if (!end) return; now.current = []; if (l.length && !full) { hand.s = [...hand.s, [c, ...l]]; turn(n => n + 1); send(); } };
  const many = s.length, back = (l: Strokes) => { hand.s = l; turn(n => n + 1); send(l.length ? {} : { pass: 1 }); };
  if (done && !over) return <><Now state="wait" who={waiting}>{line}</Now><Peek kind="h1" en={q[0]} ar={q[1]} /><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}><Faces of={S.players.filter(p => g.got.includes(p.id))} size={44} most={6} /><Say center tone="mut">{t('sent')}</Say></View></>;
  return (
    <>
      {over ? <Now hush state="watch">{t('now.hold')}</Now> : <Now state="do">{t('now.draw')}</Now>}
      <Peek kind="h1" most={1.1} en={q[0]} ar={q[1]} />
      <Paper lines={NONE} ghost pen={over || g.paused || full ? null : { n: 0, c, w: 1 }} onInk={ink} label={many ? t('lines', { n: many }) : t('here')} note={many ? undefined : t('here')}><View style={{ position: 'absolute', right: 10, top: 8, pointerEvents: 'none' }}>{many > 0 && <Keys key={many} frames={[{ scale: 1.4 }, {}]} ms={260}><Count n={many} /></Keys>}</View></Paper>
      <Pens plain c={c} setC={setC} off={over} />
      {many ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><Round again off={over} icon="undo" label={d('undo')} onPress={() => back(s.slice(0, -1))} /><Round again off={over} icon="bin" label={d('clear')} onPress={() => { hand.was = s; back([]); }} /><View style={{ flex: 1 }}><Btn off={over} onPress={() => { send({ fin: 1 }); feel('good'); }}>{t('done')}</Btn></View></View> : hand.was.length && !over ? <Link center tone="mut" icon="undo" onPress={() => back(hand.was)}>{d('undo')}</Link>
        : <Link center tone="mut" onPress={() => act({ s: [], pass: 1, fin: 1 }, 'ink')}>{t('pass')}</Link>}
    </>
  );
}
const NONE: Line[] = [];
/** How many lines are on the paper, since nobody can see them. */
function Count({ n }: { n: number }) { const { color: c } = useTheme(); return <View style={{ minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 8, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Say bold num most={1} tone="ctai">{String(n)}</Say></View>; }

/** For someone who isn't playing: what they're drawing, and who has finished. */
function Look({ g, S, me }: GameProps) {
  const { t } = useT(words), { waiting, line } = useWho(S, me), q = g.q as [string, string], over = g.step === 'hold', play = S.players.filter(p => p.on && !g.sit.includes(p.id)), wait = new Set(waiting.map(p => p.id));
  return <><Now state="watch" sub={over ? undefined : line}>{t(over ? 'now.hold' : 'now.look')}</Now><View style={{ flex: 1, justifyContent: 'center', gap: space.group }}><Peek kind="ask" en={q[0]} ar={q[1]} /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.gap }}>{play.map(p => <View key={p.id} style={{ opacity: wait.has(p.id) ? .45 : 1 }}><Face p={p} size={48} badge={wait.has(p.id) ? undefined : 'tick'} named /></View>)}</View></View></>;
}

/** As many in a row as stay large enough to judge. */
function useWall(n: number) { const { width } = useWindowDimensions(), cols = n > 6 ? 3 : 2, wide = Math.min(width, size.page) - 2 * space.near; return { cols, side: Math.floor((wide - (cols - 1) * space.small) / cols) }; }

function Vote({ g, S, me, mine, role, act }: GameProps) {
  const { t } = useT(words), { color: c } = useTheme(), { waiting, line } = useWho(S, me), q = g.q as [string, string], pics = g.pics as { s: Strokes }[], all = useMemo(() => pics.map(p => blind(p.s) as Line[]), [pics.length]), [at, setAt] = useState<number | null>(null), { side } = useWall(pics.length), play = role === 'player', said = g.got.includes(me);
  return (
    <>
      {!play ? <Now state="watch" sub={line}>{t('now.judge')}</Now> : said ? <Now state="wait" who={waiting}>{line}</Now> : <Now state="do">{t('now.vote')}</Now>}
      <Peek kind="h2" en={q[0]} ar={q[1]} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: space.small, paddingVertical: 2 }}>{all.map((l, i) => { const own = mine?.i === i, on = at === i; return (
        <Press key={i} again role="radio" state={{ checked: on }} off={own || !play} label={`${t('pick', { n: i + 1 })}${own ? `. ${t('yours')}` : ''}`} onPress={() => { setAt(i); act({ v: i }, 'vote'); feel('pick'); }} look={{ borderRadius: radius.small + 4, borderWidth: 3, borderColor: on ? c.ring : 'transparent', opacity: own ? .55 : 1 }}>
          <Sheet side={side - 6}><Ink small lines={l} /></Sheet>{own || !l.length ? <View style={{ position: 'absolute', left: 8, bottom: 8, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12, backgroundColor: c.surf }}><Say kind="meta" bold most={1}>{t(own ? 'yours' : 'blank')}</Say></View> : null}{on && <View style={{ position: 'absolute', right: 8, top: 8 }}><Face p={S.players.find(p => p.id === me)!} size={30} /></View>}
        </Press>); })}</ScrollView>
    </>
  );
}

/** The best, drawn again as it was made, and then everyone's with their names. */
function Best({ g, S, me }: GameProps) {
  const { t } = useT(words), q = g.q as [string, string], { who } = useWho(S, me), list = useMemo(() => [...(g.pics as { s: Strokes; id: string; n: number }[])].sort((a, b) => b.n - a.n).map(p => ({ ...p, lines: blind(p.s) as Line[] })), []), most = list[0]?.n ?? 0, top = most ? list.filter(p => p.n === most).slice(0, 2) : [], rest = list.filter(p => !top.includes(p)), { side } = useWall(9), { width, height } = useWindowDimensions(), big = Math.min(top.length > 1 ? (Math.min(width, size.page) - 2 * space.near - space.gap) / 2 : Math.min(width, size.page) - 2 * space.near, height * .42);
  useEffect(() => { for (const p of list) album.keep(S.nightId, { k: `${g.tok.split('.')[1]}.${g.round}.${p.id}`, name: who(p.id)?.name ?? '', en: q[0], ar: q[1], lines: p.lines }); if (top.some(p => p.id === me)) feel('win'); }, []);
  return (
    <>
      <Now state="tell">{t(list.length > 1 ? 'now.end' : 'few')}</Now>
      <ScrollView style={{ flex: 1, marginHorizontal: -6 }} contentContainerStyle={{ flexGrow: 1, gap: space.gap, paddingHorizontal: 6, paddingBottom: space.mid }}>
        <Peek kind="h2" en={q[0]} ar={q[1]} />
        {top.length > 0 && <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.gap }}>{top.map(p => <View key={p.id} style={{ width: big, alignItems: 'center', gap: space.small }}><Sheet side={big}><Ink lines={p.lines} how={2600} /></Sheet><Name p={who(p.id)} n={p.n} big /></View>)}</View>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.small }}>{rest.map(p => <View key={p.id} style={{ width: side, gap: 4, marginBottom: 4 }}><Sheet side={side}><Ink small lines={p.lines} /></Sheet><Name p={who(p.id)} n={p.n} /></View>)}</View>
      </ScrollView>
    </>
  );
}
function Name({ p, n, big }: { p?: Player; n: number; big?: boolean }) { const { t } = useT(words); return p ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Face p={p} size={big ? 40 : 26} ring={big ? 'ring' : undefined} /><View style={{ flexShrink: 1 }}><Say kind={big ? 'h3' : 'meta'} bold lines={1} most={1.1}>{p.name}</Say>{n > 0 ? <Say kind="meta" tone={big ? 'acc' : 'mut'} bold={big} lines={big ? 1 : 2} most={big ? 1.1 : 1}>{t('votes', { n })}</Say> : null}</View></View> : null; }
