import { Component, useEffect, useMemo, useReducer, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Platform, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import type { GameProps } from '../games/types';
import { store } from '../net/store';
import { testing } from '../net/where';
import { Btn, Face, feel, Icon, Now, prepare, Press, rolling, Say, size, space, toast, useCalm, useLounge, useTheme } from '../ui';
import { Big } from '../ui/Huge';
import { Keys } from '../ui/moves';
import { where } from '../ui/where';
import { WOODS } from '../ui/theme/colours.js';
import { useT, type Phrase } from '../words';
import type { All } from './all';
import type { Path } from './path';
import { inOrder, LiveScores, Standings } from './Scores';
import type { Box, Hud, Play, World } from './World';
import * as words from './words';

export type Course = { id: string; secs: number | ((cfg: any) => number); shots: number | null; max: number | ((cfg: any) => number); lower?: boolean; /** While they play, if the score alone doesn't say how well someone is doing: how good it is, how it's written, and how far they are. `at`: where they last said they were, or true when they've finished. */ so?(sc: number, n: number, at: number[] | true | undefined, g: GameProps['g']): { worth: number; show: string; at: number[] } | null; /** Where I am, from my shots. */ place?(l: number[], cfg: any): number[]; add(l: number[], cfg: any): number; /** A course for a go of one's own. */ seed(rnd: () => number, cfg: any): any; show(sc: number): string | number; done?(l: number[], cfg: any): boolean };
/** What a sport adds under the scene. `hud` is what its scene last said. */
export type Under = ComponentType<{ hud: Hud; list: number[]; g: GameProps['g']; total: number; S: GameProps['S']; me: string }>;
type Props = GameProps & { course: Course; /** The part that draws, which is fetched only when it's needed. */ kit: All; World: new (p: Play) => World; words: { en: Record<string, Phrase>; ar: Record<string, Phrase> }; Under?: Under; /** And above it, like a score sheet. */ Over?: Under; /** The sounds it uses, so the first isn't late. */ sounds?: Parameters<typeof prepare>[0]; /** What the best shot was worth, in words. */ best?(v: number, t: (k: string, a?: Record<string, string | number>) => string, g: GameProps['g']): string; /** A moment to enjoy the end before the scores cover it, in ms, and the phrase for it. */ linger?: { ms: number; now: string }; /** And the line above it, as a phrase of the game, if the usual one won't do. */ tell?(g: GameProps['g'], mine: boolean): string | undefined };
type Kept = { k: string; list: number[]; n: number; best: number; path?: Path; sent?: boolean; mark?: number[] };
const web = Platform.OS === 'web';
/** A phone that can't draw the scene says so, and its owner watches the scores. The game goes on. */
class Hold extends Component<{ bad(): void; children: ReactNode }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } componentDidCatch() { this.props.bad(); } render() { return this.state.bad ? null : this.props.children; } }

/** What all seven sports share on this phone: my shots so far, sending them, the scores of the others, the finger, and the best shot at the end. The scene itself is `World`. */
export function Sport(props: Props) {
  const { g, S, me, role, act, now, dark, course, World, kit, back = () => {} } = props, { t } = useT(words), { t: say, rtl } = useT(props.words), { lounge } = useLounge(), { color: c } = useTheme(), calm = useCalm(), { width, height } = useWindowDimensions();
  const key = `${S.nightId}.${g.tok.split('.')[1]}.${g.round}`, [, draw] = useReducer((n: number) => n + 1, 0), [hud, setHud] = useState<Hud>({}), [room, setRoom] = useState<Box | null>(null), [easy, setEasy] = useState(() => store.get<boolean>('easy') === true), mid = useRef<any>(null), [bad, setBad] = useState(false);
  const kept = useRef<Kept>(null!); if (kept.current?.k !== key) { const was = store.get<Kept>('shots'); kept.current = was?.k === key ? was : { k: key, list: [], n: 0, best: 0 }; }
  const k = kept.current, isOver = (l: number[]) => course.done ? course.done(l, g.cfg) : !!course.shots && l.length >= course.shots, playing = role === 'player' && !bad, over = isOver(k.list) || !!g.p[me]?.done, ends = g.start + g.secs * 1000, show = (n: number) => String(course.show(n));
  const [, woodColour, deep] = WOODS[lounge.wood], look = { table: c.table, wood: woodColour, deep, bg: c.bg, acc: c.acc, trim: c.trim };

  // --- what the scene may do ---
  const live = useRef<Play>(null!), last = useRef(0), later = useRef<ReturnType<typeof setTimeout>>(undefined), sent = useRef(0), at = useRef<number[] | undefined>(undefined), gap = 1000 + S.players.length * 100;
  const send = () => { clearTimeout(later.current); later.current = undefined; last.current = Date.now(); const { list, n } = kept.current; if (n > sent.current || at.current) { sent.current = n; act({ sc: course.add(list, g.cfg), n, ...at.current && { at: at.current } }, 'sc'); at.current = undefined; } };
  const soon = () => { later.current ??= setTimeout(send, Math.max(0, last.current + gap - Date.now())); };      // totals, and not more than one a second
  const end = (cut: boolean) => { const q = kept.current; if (q.sent) return; q.sent = true; clearTimeout(later.current); store.set('shots', q); act({ end: course.add(q.list, g.cfg), n: q.n, best: q.best, ...cut && { cut: 1 }, ...at.current && { at: at.current } }, 'sc'); draw(); };
  live.current = Object.assign(live.current ?? {}, {
    course, seed: g.seed, cfg: g.cfg, list: k.list, locked: !playing || now() > ends || now() < g.start, done: over || !playing, dark, rtl, easy, calm, look, now, start: g.start, feel, rolling, hud: (h: Hud) => setHud(was => Object.keys(h).every(x => h[x] === was[x]) ? was : { ...was, ...h }),
    at: (a: number[]) => { at.current = a; soon(); }, others: S.players.flatMap(p => p.id !== me && g.p[p.id]?.at && !g.p[p.id].done ? [{ id: p.id, at: g.p[p.id].at }] : []), mark: k.mark, keep: (m?: number[]) => { kept.current.mark = live.current.mark = m; if (m) store.set('shots', kept.current); },
    shot: (v: number, path?: Path, rank = v) => { const q = kept.current; if (isOver(q.list)) return; q.list = [...q.list, v]; q.n++; if (rank > q.best) { q.best = rank; q.path = path; } live.current.list = q.list; store.set('shots', q); if (isOver(q.list)) { live.current.done = true; if (props.linger) setHeld(true); end(false); } else soon(); draw(); },
  } satisfies Play);
  const world = useMemo(() => new World(live.current), [key]), best = g.step === 'best' && kit.isPath(g.path) ? g.path as Path : null, again = useMemo(() => { if (!best) return null; const w = new World({ ...live.current, seed: g.seed, done: true, locked: true, list: [], shot() {}, at() {}, hud() {} }); w.watch(best); return w; }, [!!best]);

  // --- just for fun, while the others are still at it: a course of their own, and nothing in it counts or is sent ---
  const [go, setGo] = useState(0), [hud2, setHud2] = useState<Hud>({}), next = useRef<ReturnType<typeof setTimeout>>(undefined), fun = useMemo(() => {
    if (!go) return null; const play: Play = { ...live.current, seed: course.seed(Math.random, g.cfg), list: [], locked: false, done: false, start: now(), mark: undefined, others: [], hud: h => setHud2(was => ({ ...was, ...h })), at() {}, keep(m) { play.mark = m; }, shot(v) { if (play.done) return; play.list = [...play.list, v]; if (isOver(play.list)) { play.done = true; next.current = setTimeout(() => setGo(n => n && n + 1), 2600); } draw(); } }; setHud2({}); return { play, world: new World(play), until: play.start + g.secs * 1000 };
  }, [go]);
  if (fun) Object.assign(fun.play, { dark, rtl, easy, calm, look, now }); useEffect(() => setGo(0), [g.step === 'play', playing, key]);       // and whoever was watching and joins in starts for real
  useEffect(() => () => clearTimeout(next.current), [go]); const said = fun ? hud2 : hud;
  if (testing) (globalThis as any).sport = { world: again ?? fun?.world ?? world, play: fun?.play ?? live.current, hud: said };

  // --- time ---
  const [lead, setLead] = useState(() => Math.ceil((g.start - now()) / 1000)), up = now() > ends;
  useEffect(() => {
    if (g.step !== 'play') return; const i = setInterval(() => { const n = now(), p = live.current; setLead(Math.max(-1, Math.ceil((g.start - n) / 1000))); p.locked = !playing || n > ends || n < g.start; if (n > ends && playing && !world.busy && !kept.current.sent) end(true); if (fun && n > fun.until && !fun.play.done) { fun.play.locked = true; if (!fun.world.busy) setGo(x => x + 1); } }, 100); return () => clearInterval(i);
  }, [g.step, g.start, playing, world, fun]);
  useEffect(() => { if (lead > 0 && lead <= 3 && playing) feel('tick'); if (lead === 0) setHud(h => ({ ...h })); }, [lead]);
  useEffect(() => { if (playing && !g.p[me]?.done && (k.sent || isOver(k.list))) { k.sent = false; end(!isOver(k.list)); } return () => { clearTimeout(later.current); later.current = undefined; }; }, [key, playing]);       // a page drawn afresh says again where it is
  useEffect(() => { if (playing && k.n && !k.sent) soon(); prepare(props.sounds ?? ['hit', 'whoosh', 'good']); }, [key]);
  const [held, setHeld] = useState(false); useEffect(() => { if (!held) return; const i = setTimeout(() => setHeld(false), props.linger?.ms); return () => clearTimeout(i); }, [held]);
  const mine = g.best?.id === me && !g.best.got; useEffect(() => { if (mine && k.path && g.best.v === k.best) act({ path: k.path }, 'path'); }, [mine, g.best?.v]);
  useEffect(() => { back(bad ? null : <Hold bad={() => setBad(true)}><kit.Stage key={again ? 'again' : fun ? 'fun' + go : 'play'} world={again ?? fun?.world ?? world} room={room} /></Hold>); }, [world, again, fun, room, bad]);
  useEffect(() => { if (bad && role === 'player' && g.step === 'play') end(true); }, [bad]);       // nobody waits for this phone
  useEffect(() => () => back(null), []);

  // --- the others ---
  const lines = inOrder(S.players.filter(p => !g.sit.includes(p.id)).map(p => { const q = g.p[p.id], own = p.id === me && k.n > (q?.n ?? 0), sc = g.sum?.[p.id] ?? (own ? course.add(k.list, g.cfg) : q?.sc ?? 0); const n = own ? k.n : q?.n ?? 0, so = g.sum || !n ? null : course.so?.(sc, n, q?.done && !q.cut ? true : own && course.place ? course.place(k.list, g.cfg) : q?.at, g); return { p, sc, show: so?.show ?? show(sc), worth: so?.worth, at: so?.at, n, done: !!q?.done }; }), !!course.lower), total = course.add(k.list, g.cfg);
  const who = S.players.find(p => p.id === g.best?.id), wait = playing && (over || up && !world.busy), watch = !playing, rest = wait && !held || watch, list = rest && !fun && (!again || bad), W = fun?.world ?? world, shots = fun?.play.list ?? k.list, sheet = fun ? { ...g, seed: fun.play.seed, sit: [], p: { [me]: { sc: 0, n: 0 } } } as typeof g : g, room1 = fun ? { ...S, players: S.players.filter(p => p.id === me) } as typeof S : S, score = fun ? course.add(shots, g.cfg) : total;
  const measure = () => mid.current?.measureInWindow((x: number, y: number, w: number, h: number) => setRoom(r => r && r.x === x && r.y === y && r.w === w && r.h === h ? r : w && h ? { x, y, w, h } : r)); useEffect(measure, [width, height]);

  // --- the finger ---
  const gentle = (k: string) => props.words.en[k] ? say(k) : t(k as 'easy'), ease = gentle('easy');
  const pt = (e: GestureResponderEvent) => { const { x, y } = where(e); return [x, y, e.nativeEvent.timestamp || Date.now()] as const; }, can = g.step === 'play' && (fun ? !fun.play.done : playing && !over && !up);
  const line = bad ? <Now over state="watch" hush>{t('now.cant')}</Now> : g.step === 'best' ? <Now over state="tell" hush>{gentle(props.tell?.(g, g.best?.id === me) ?? (g.best?.id === me ? 'now.best.me' : 'now.best'))}</Now> : fun ? <Now over state={said.idle ? 'watch' : 'do'} hush>{fun.play.done ? t('now.more') : say(said.now ?? 'now.play', said.args)}</Now> : held && props.linger ? <Now over state="tell" hush>{say(props.linger.now)}</Now> : watch ? <Now over state="watch">{t('now.watch')}</Now> : wait ? <Now over state="wait">{t(over ? 'now.done' : 'now.up')}</Now> : lead > 0 ? <Now over state="wait">{t('now.soon')}</Now> : <Now over state={hud.idle ? 'watch' : 'do'} hush={hud.idle || k.n > 0}>{say(hud.now ?? 'now.play', hud.args)}</Now>;
  return (
    <>
      {line}
      {!list && !again && <LiveScores of={lines} me={me} />}
      {fun && !again && <Say kind="meta" tone="mut" center>{t('fun.b')}</Say>}
      {!list && !again && props.Over && <props.Over hud={said} list={shots} g={sheet} total={score} S={room1} me={me} />}
      <View style={{ flex: 1, minHeight: 0 }}>
        <View ref={mid} onLayout={measure} testID="scene" accessible accessibilityRole="image" accessibilityLabel={say('name')} accessibilityHint={say('how1')} style={[{ position: 'absolute', top: 0, bottom: 0, left: -space.near, right: -space.near }, web && { touchAction: 'none', userSelect: 'none', cursor: can ? 'crosshair' : undefined } as object]}
          onStartShouldSetResponder={() => can} onMoveShouldSetResponder={() => can} onResponderTerminationRequest={() => false} onResponderStart={() => W.tap()} onResponderGrant={e => W.down(...pt(e))} onResponderMove={e => W.move(...pt(e))} onResponderRelease={e => { W.move(...pt(e)); W.up(pt(e)[2]); }} onResponderTerminate={() => W.cancel()} />
        {list && <Standings of={lines} me={playing ? me : undefined} shots={course.shots} />}
        {lead > 0 && can && <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}><Keys again={lead} frames={[{ scale: 1.6, opacity: 0 }, { at: .25, scale: 1 }, { at: .8 }, { opacity: 0, scale: .8 }]} ms={1000}><Big high={150}>{String(Math.min(3, lead))}</Big></Keys></View>}
      </View>
      {again && who && !bad ? <Keys frames={[{ y: 20, opacity: 0 }, {}]} ms={400} style={{ alignSelf: 'center', maxWidth: '100%' }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, backgroundColor: c.surf + 'F0', borderRadius: 40, borderWidth: 1, borderColor: c.ring, paddingVertical: 8, paddingStart: 8, paddingEnd: 22 }}><Face p={who} size={52} /><View style={{ flexShrink: 1 }}><Say kind="h3" lines={1}>{who.name}</Say><Say tone="mut" num>{props.best ? props.best(g.best.v, say, g) : show(g.best.v)}</Say></View></View></Keys>
        : list && g.step === 'play' && !bad && !up ? <Btn kind="quiet" icon="play" onPress={() => setGo(n => n + 1)}>{t(playing ? 'fun' : 'fun.w')}</Btn>
        : !list && g.step === 'play' && <View style={{ gap: space.small }}>
          <View style={{ flexDirection: 'row', justifyContent: fun ? 'space-between' : 'flex-end' }}>{fun && <Press label={t('fun.end')} onPress={() => setGo(0)} look={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: size.tap, paddingHorizontal: 14, borderRadius: size.tap / 2, backgroundColor: c.surf + 'D9', borderWidth: 1, borderColor: c.line }}><Icon name="back" size={16} /><Say kind="meta" bold most={1.2}>{t('fun.end')}</Say></Press>}<Press label={ease} role="switch" state={{ checked: easy }} onPress={() => { const on = !easy; setEasy(on); store.set('easy', on); toast(gentle(on ? 'easy.on' : 'easy.off')); }} look={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: size.tap, paddingHorizontal: 14, borderRadius: size.tap / 2, backgroundColor: c.surf + 'D9', borderWidth: 1, borderColor: easy ? c.ring : c.line }}>{easy && <Icon name="tick" size={16} tone="acc" />}<Say kind="meta" bold most={1.2}>{ease}</Say></Press></View>
          {props.Under && <props.Under hud={said} list={shots} g={sheet} total={score} S={room1} me={me} />}
        </View>}
    </>
  );
}
/** A sport, for the shelf: `load: sport(course, m => m.Range, { words, Under })`. Nothing here may import the drawing engine, or what's in `all.ts`: what two late parts share lands in the first download. */
export const sport = (course: Course, pick: (m: All) => new (p: Play) => World, rest: Pick<Props, 'words' | 'Under' | 'Over' | 'sounds' | 'best' | 'tell' | 'linger'>) => () => import('./all').then(kit => ({ default: (p: GameProps) => <Sport {...p} {...rest} course={course} kit={kit} World={pick(kit)} /> }));
