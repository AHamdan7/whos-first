import { useEffect, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View, type TextInputInstance, type ViewProps } from 'react-native';
import { useInk } from '../../net';
import type { Player } from '../../net/types';
import { linesOf } from '../../rules/ink.js';
import { seatOf } from '../../rules/seats.js';
import { Btn, Face, feel, Field, Link, Now, Peek, Press, radius, Round, Say, space, useTheme, nameWide, shortName } from '../../ui';
import { useKeyboard } from '../../ui/keyboard';
import { Keys, Nudge } from '../../ui/moves';
import type { Line } from '../../ui/draw/easel';
import { album } from '../../ui/draw/album';
import { Paper } from '../../ui/draw/Paper';
import { Pens } from '../../ui/draw/Pens';
import { penHas, usePen } from '../../ui/draw/pen';
import * as pw from '../../ui/draw/words';
import { useT } from '../../words';
import { Sure } from '../acting';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Blanks } from './Blanks';
import * as words from './words';

type Pair = [string, string];
const HOLD = { onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() } as ViewProps;       // in a browser, pressing a button would take the keyboard away

export function Sketch(p: GameProps) {
  const { g, me, role } = p;
  return g.step === 'choose' ? <Choose {...p} /> : g.step === 'sketch' && g.art === me && role === 'player' ? <Draw {...p} /> : <Seen {...p} />;
}
/** Everyone who watches the ink come. */
function Seen(p: GameProps) { const ops = useInk(); return p.g.step === 'reveal' ? <Reveal {...p} ops={ops} /> : <Guess {...p} ops={ops} />; }

/** Three cards: one easy, one in the middle, one hard. */
function Choose({ g, S, me, mine, act }: GameProps) {
  const { t, L } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), opts = mine?.opts as Pair[] | undefined, [at, setAt] = useState<number | null>(null), [sure, setSure] = useState(false), i = L === 'ar' ? 1 : 0, art = who(g.art);
  if (g.art !== me) return <><Now state="wait" who={art && [art]}>{t('now.picking', { name: name(g.art) })}</Now><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{art && <><Face p={art} size={112} ring="ring" /><Say kind="h2" center>{art.name}</Say></>}</View></>;
  if (sure) return <><Now state="do">{t('now.pick')}</Now><View style={{ flex: 1, justifyContent: 'center' }}><Sure stay={() => setSure(false)} go={() => act({ no: 1 }, 'w')} /></View></>;
  return (
    <>
      <Now state="do">{t('now.pick')}</Now>
      <View style={{ flex: 1, justifyContent: 'center', gap: space.gap }}>{opts?.map((w, k) => <Keys key={k} frames={[{ y: 24, opacity: 0 }, {}]} ms={340} delay={k * 80}><Press label={`${w[i]}. ${t(`l${k}` as 'l0')}`} hint={t(`more${k}` as 'more0')} onPress={() => { setAt(k); act({ w: k }, 'w'); feel('pick'); }} look={{ minHeight: 92, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.mid, paddingVertical: space.gap, borderRadius: radius.panel, backgroundColor: at === k ? c.cta : c.surf, borderWidth: 2, borderColor: at === k ? c.ring : c.line }}>
        <View style={{ flex: 1, gap: 2 }}><Say kind="h1" tone={at === k ? 'ctai' : 'ink'} most={1.2}>{w[i]}</Say><Say tone={at === k ? 'ctai' : 'mut'} most={1.2}>{w[1 - i]}</Say></View>
        <View style={{ alignItems: 'center', gap: 4 }}><View style={{ flexDirection: 'row', gap: 4 }}>{[0, 1, 2].map(n => <View key={n} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: n <= k ? at === k ? c.ctai : c.acc : at === k ? 'transparent' : c.surf2, borderWidth: 1, borderColor: at === k ? c.ctai : c.acc }} />)}</View><Say kind="meta" bold tone={at === k ? 'ctai' : 'mut'}>{t(`l${k}` as 'l0')}</Say>{k > 0 && <Say kind="meta" num tone={at === k ? 'ctai' : 'mut'}>{`\u2066+${k}\u2069`}</Say>}</View>
      </Press></Keys>)}</View>
      <Link center tone="mut" onPress={() => setSure(true)}>{t('pass')}</Link>
    </>
  );
}

/** The artist: the word, the paper, and the pens under it. Out loud, everyone's face as well. */
function Draw({ g, S, me, mine, act }: GameProps) {
  const ops = useInk(penHas), { t } = useT(words), { t: d } = useT(pw), { who } = useWho(S, me), loud = g.mode === 'loud', { height } = useWindowDimensions(), tight = loud && height < 700, w = mine?.w as Pair | undefined, got = (g.right as string[]).map(who).filter(Boolean) as Player[], [said, say] = useState<string | null>(null);
  const P = usePen(`${S.nightId}.${g.tok.split('.')[1]}.${g.round}`, ops, (op, i) => act({ op, i })), off = g.paused, was = useRef(got.length);
  useEffect(() => { if (got.length > was.current) feel('good'); was.current = got.length; }, [got.length]);
  return (
    <>
      <Now state="do">{t(off ? 'now.pause' : loud ? 'now.loud' : 'now.draw')}</Now>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small, minHeight: 46 }}><View style={{ flex: 1 }}>{w && <Peek kind="h1" most={1.1} lines={1} en={w[0]} ar={w[1]} />}</View><Round again off={!P.canUndo || off} icon="undo" label={d('undo')} onPress={P.undo} /><Round again off={!P.lines.length || off} icon="bin" label={d('clear')} onPress={P.clear} /></View>
      <Paper lines={P.lines} pen={off ? null : P.pen} onInk={P.onInk} label={d('paper')} note={!ops.length && !P.lines.length ? d('here') : undefined} faces={got} />
      {loud && <View accessibilityLabel={t('said')} style={{ gap: 4 }}>{!tight && <Say kind="meta" bold>{t('said')}</Say>}<ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -space.near }} contentContainerStyle={{ gap: space.small, paddingHorizontal: space.near }}>{S.players.filter(p => p.on && p.id !== me).map(p => <Press key={p.id} label={p.name} off={off || !!said} onPress={() => { say(p.id); act({ said: p.id }, 'said'); feel('good'); }} look={{ width: 58, alignItems: 'center', gap: 2, opacity: said && said !== p.id ? .4 : 1 }}><Face p={p} size={42} ring={said === p.id ? 'ring' : undefined} /><Say kind="meta" lines={1} most={1}>{p.name}</Say></Press>)}</ScrollView></View>}
      <View style={{ marginTop: got.length ? 4 : 0 }}><Pens few={tight} c={P.c} w={P.w} setC={P.setC} setW={P.setW} off={off} /></View>
    </>
  );
}

/** Everyone else: how many letters, the drawing as it comes, and somewhere to type. */
function Guess({ g, S, me, mine, role, act, ops }: GameProps & { ops: any[] }) {
  const { t, L } = useT(words), { t: d } = useT(pw), { who, name } = useWho(S, me), { up } = useKeyboard(), play = role === 'player', lines = linesOf(ops) as Line[], right = g.right as string[], side = seatOf(g.seats, me), art = seatOf(g.seats, g.art), got = right.includes(me), mate = !got && side >= 0 && right.some(id => seatOf(g.seats, id) === side), wait = !!g.seats && !g.open && side !== art, loud = g.mode === 'loud', a = L === 'ar' ? 1 : 0, can = play && !loud && !got && !mate && !wait && !(g.seats && right.length), typing = up && can;      // with the keyboard up there's little height, so the letters stand beside the paper
  const [v, type] = useState(''), ref = useRef<TextInputInstance>(null), [no, shake] = useState(0), close = mine?.close as string | undefined, last = useRef(''), chat = (g.chat ?? []) as { id: string; t: string }[], tries = chat.filter(x => x.id === me).length, before = useRef(tries), [missed, miss] = useState('');
  useEffect(() => { if (tries > before.current || tries && last.current && chat.at(-1)?.id === me) { miss(chat.filter(x => x.id === me).at(-1)!.t); shake(n => n + 1); } before.current = tries; }, [JSON.stringify(chat)]);
  useEffect(() => { if (got || mate) { feel('win'); ref.current?.blur(); } }, [got, mate]);
  useEffect(() => { if (close) { feel('bad'); shake(n => n + 1); } }, [close]);
  useEffect(() => { if (play && g.seats && g.open && side !== art && !loud) feel('turn'); }, [g.open]);
  const send = () => { const x = v.trim(); if (!x) return; miss(''); last.current = x; act({ g: x }, 'g'); type(''); feel('pick'); ref.current?.focus(); };
  const now = !play ? <Now state="watch">{t('now.watch', { name: name(g.art) })}</Now> : got ? <Now state="tell">{t('now.got')}</Now> : mate ? <Now state="wait">{t('now.mate')}</Now> : loud ? <Now state="do">{t('now.shout')}</Now> : wait ? <Now state="wait">{t('now.later')}</Now> : close ? <Now hush state="do">{t('now.close')}</Now> : g.seats && side !== art ? <Now hush state="do">{t('now.steal')}</Now> : <Now state="do">{t('now.guess', { name: name(g.art) })}</Now>;
  return (
    <>
      {typing ? null : now}
      {typing ? null : mine?.w ? <Keys frames={[{ scale: .8, opacity: 0 }, { at: .6, scale: 1.05 }, {}]} ms={420} style={{ alignSelf: 'flex-start' }}><Peek kind="h1" most={1.1} lines={1} en={mine.w[0]} ar={mine.w[1]} /></Keys> : <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.gap, minHeight: 30 }}><Blanks w={g.len[a]} lang={L} /><Blanks small w={g.len[1 - a]} lang={L === 'ar' ? 'en' : 'ar'} /></View>}
      <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', gap: space.gap }}>
        <Paper lines={lines} how="flow" label={d('paper')} note={lines.length ? undefined : t('empty')} faces={right.map(who).filter(Boolean) as Player[]}><Floats g={g} who={who} me={me} /></Paper>
        {typing && <View style={{ width: 118, justifyContent: 'center', gap: space.gap }}><Blanks w={g.len[a]} lang={L} /><Blanks small w={g.len[1 - a]} lang={L === 'ar' ? 'en' : 'ar'} />{close ? <Say kind="h3" tone="acc" most={1.1}>{t('close')}</Say> : null}</View>}
      </View>
      {can ? <Nudge go={no} style={{ marginTop: right.length ? 4 : 0 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}>
        <View style={{ flex: 1 }}><Field ref={ref} quiet stay label={t('guess')} placeholder={close && !v ? close : missed ? t('not', { t: missed }) : t('guess')} value={v} onChangeText={type} maxLength={40} autoCapitalize="none" returnKeyType="send" onSubmitEditing={send} editable={!g.paused} /></View>
        <View {...HOLD}><Round again icon="up" label={t('send')} off={!v.trim()} onPress={send} /></View>
      </View></Nudge> : null}
    </>
  );
}

/** What others have guessed wrong, one at a time on the paper's lower edge, so the drawing stays clear. */
function Floats({ g, who, me }: { g: GameProps['g']; who(id: string): Player | undefined; me: string }) {
  const { color: c } = useTheme(), { t } = useT(words), chat = (g.chat ?? []) as { id: string; t: string }[], was = useRef(chat), n = useRef(0), [up, set] = useState<{ k: number; id: string; t: string }[]>([]), key = JSON.stringify(chat), x = up[0], p = x && who(x.id);
  useEffect(() => {
    const old = was.current; was.current = chat; let same = Math.min(old.length, chat.length); while (same > 0 && JSON.stringify(old.slice(-same)) !== JSON.stringify(chat.slice(0, same))) same--;
    const fresh = chat.slice(same).filter(x => x.id !== me).map(x => ({ ...x, k: n.current++ })); if (fresh.length) set(l => [...l, ...fresh].slice(-4));
  }, [key]);
  return <View style={{ position: 'absolute', right: 8, bottom: -12, pointerEvents: 'none' }}>{x && <Keys key={x.k} ms={up.length > 1 ? 1300 : 2400} curve="even" frames={[{ y: 14, opacity: 0 }, { at: .12 }, { at: .88 }, { y: -8, opacity: 0 }]} onDone={() => set(l => l.filter(y => y.k !== x.k))}>
    <View accessible accessibilityRole="image" accessibilityLabel={t('floats', { name: p?.name ?? '', t: x.t })} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingStart: 4, paddingEnd: 12, height: 34, borderRadius: 17, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, maxWidth: 200 }}>{p && <Face p={p} size={26} />}<Say kind="meta" bold lines={1} most={1}>{x.t}</Say></View>
  </Keys>}</View>;
}

/** What it was, drawn once more from the start, and what everyone got for it. */
function Reveal({ g, S, me, role, ops }: GameProps & { ops: any[] }) {
  const { t } = useT(words), { t: d } = useT(pw), { who, name } = useWho(S, me), lines = useRef<Line[]>(linesOf(ops) as Line[]), [again, go] = useState(0), w = g.w as Pair, right = g.right as string[], plus = g.plus as Record<string, number>, [, late] = useState(0);
  if (ops.length && !lines.current.length) lines.current = linesOf(ops) as Line[];
  useEffect(() => { const keep = () => album.keep(S.nightId, { k: `${g.tok.split('.')[1]}.${g.round}`, name: name(g.art), en: w[0], ar: w[1], lines: linesOf(ops) as Line[] }), x = setTimeout(() => { keep(); late(1); }, 1500); return () => { clearTimeout(x); keep(); }; }, [ops.length]);
  useEffect(() => { if (role === 'player' && plus[me]) feel('good'); }, []);
  const all = Object.entries(plus).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ p: who(id), n })).filter(x => x.p) as { p: Player; n: number }[];
  return (
    <>
      <Now state="tell">{right.length ? g.seats ? t('now.side') : t('now.was', { n: right.length }) : t('now.none')}</Now>
      <Peek kind="hero" most={1.1} lines={1} en={w[0]} ar={w[1]} />
      <Paper key={again} lines={lines.current} how={Math.min(3600, 900 + lines.current.length * 130)} label={d('paper')} onPress={lines.current.length ? () => go(n => n + 1) : undefined} hint={d('again')} />
      {all.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -space.near }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: space.gap, paddingHorizontal: space.near, paddingTop: 5 }}>{all.map(({ p, n }, i) => <Keys key={p.id} frames={[{ y: 16, opacity: 0 }, {}]} ms={320} delay={300 + i * 70}><View style={{ alignItems: 'center', width: nameWide(shortName(p.name, S.players), 60), gap: 2 }}><Face p={p} size={44} ring={p.id === me ? 'ring' : undefined} badge={p.id === g.art ? 'edit' : undefined} /><Say kind="h3" num tone="acc" most={1}>{`\u2066+${n}\u2069`}</Say><Say kind="meta" tone="mut" lines={1} most={1}>{shortName(p.name, S.players)}</Say></View></Keys>)}</ScrollView> : <Say center tone="mut">{t('nobody')}</Say>}
    </>
  );
}
