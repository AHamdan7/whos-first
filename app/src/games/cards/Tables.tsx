import { useEffect, useState } from 'react';
import { ScrollView, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { Btn, Face, feel, Now, Say, Seg, space, useTheme } from '../../ui';
import { Burst, Keys } from '../../ui/moves';
import { useT } from '../../words';
import { one } from '../say';
import type { GameProps } from '../types';
import { Table } from './Screen';
import { myTab, type Tab } from './see';
import * as words from './words';

/** Colour Clash, at one table or two. */
export function Cards(props: GameProps) {
  const { g } = props; if (!g.two) return <Table {...props} />;
  if (g.step === 'mid') return <Finalists {...props} />; return g.tab ? <AtTable {...props} /> : g.step === 'deal' ? <Split {...props} /> : <Done {...props} />;
}
const nameOf = (g: GameProps['g'], i: number, L: 'en' | 'ar') => one(g.seats![i].n, L), all = (p: GameProps) => (p.S.g.seats ?? []), people = (p: GameProps, i: number) => all(p)[i].who.map(id => p.S.players.find(x => x.id === id)).filter(x => !!x);
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function useLeft(end: number | undefined, now: () => number) { const [, draw] = useState(0); useEffect(() => { if (!end) return; const w = setInterval(() => draw(n => n + 1), 500); return () => clearInterval(w); }, [end]); return end ? clock(end - now()) : ''; }
const useLow = () => useWindowDimensions().height < 640;

/** One of the tables, with a word about the other one. Someone who isn't playing any more chooses which to look at. */
function AtTable(props: GameProps) {
  const { g, S, me, act, now, setLook } = props, { t, L } = useT(words), low = useLow(), tab = g.tab as Tab, fin = tab.k > 1, tabs = S.g.tabs as Tab[], o = fin ? null : tabs[1 - tab.k], free = !fin && (g.my < 0 || !!tabs[g.my].done), left = useLeft(fin ? undefined : S.g.limit, now), on = !fin && free && tabs.every(x => !x.done), k = 1 - tab.k;
  const other = () => { if (!o || o.step === 'deal') return undefined; const n = k + 1, c = (o.count ?? []) as number[], i = c.indexOf(Math.min(...c)), name = (s: number) => one(S.g.seats![o.at[s]].n, L); return o.done || o.step === 'over' ? left ? t('limit', { n, time: left }) : t('other.won', { n, name: name(o.won) }) : left ? undefined : t('other', { n, name: name(i), cards: t('cards', { n: c[i] }) }); };
  return <Table {...props} mine={g.seats!.some(s => s.who.includes(me)) ? props.mine : null} act={(a, slot) => act({ ...a, no: tab.no }, slot)} sub={other()} grand={fin} under={t => fin ? t('fin.won') : null}
    head={on && !low ? <Seg label={t('which')} of={[0, 1].map(k => ({ k, label: t('t.n', { n: k + 1 }) }))} at={tab.k} onPick={k => setLook?.(k)} /> : undefined} side={on && low ? <Btn fit kind="quiet" onPress={() => setLook?.(k)}>{t('t.n', { n: k + 1 })}</Btn> : undefined} />;
}

/** Who's at which table. */
function Split(props: GameProps) {
  const { g, me } = props, { t, L } = useT(words), low = useLow(), my = myTab(g, me), tabs = g.tabs as Tab[];
  return <><Now over state={my < 0 ? 'watch' : 'do'}>{my < 0 ? t('now.two') : t('now.split', { n: my + 1 })}</Now><Body>{(my > 0 ? [1, 0] : [0, 1]).map((k, r) => <Panel key={k} lit={k === my} title={t('t.n', { n: k + 1 })} delay={r * 160}><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: low ? 4 : space.small }}>{tabs[k].at.map((i, j) => <In key={i} delay={200 + r * 160 + j * 45} style={{ width: '25%', alignItems: 'center', gap: low ? 1 : 3 }}><Face p={people(props, i)[0] ?? { id: '', name: '', av: 200 }} size={low ? 32 : 46} ring={all(props)[i].who.includes(me) ? 'ring' : undefined} /><Say kind="meta" center lines={1} most={1.1}>{nameOf(g, i, L)}</Say></In>)}</View></Panel>)}{!low && <Say tone="mut" center>{t('two.b')}</Say>}</Body></>;
}
/** Both tables are done: the four who meet in the final. */
function Finalists(props: GameProps) {
  const { g, me } = props, { t, L } = useT(words), low = useLow(), fin = g.fin as number[], inn = fin.some(i => all(props)[i].who.includes(me)), tabs = g.tabs as Tab[], of = (i: number) => tabs.findIndex(x => x.at.includes(i)) + 1, k = myTab(g, me), third = k >= 0 && all(props)[tabs[k].place![2]]?.who.includes(me);
  useEffect(() => { if (inn) feel('win'); }, []);
  return <><Now over state={inn ? 'do' : 'watch'}>{t(inn ? 'now.fin' : 'now.see')}</Now><Body><Panel lit title={t('t.fin')} big>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: low ? space.small : space.mid }}>{fin.map((i, j) => <In key={i} delay={250 + j * 160} style={{ width: '50%', alignItems: 'center', gap: 4 }}><Face p={people(props, i)[0] ?? { id: '', name: '', av: 200 }} size={low ? 62 : 84} ring="ring" /><Say kind="h3" center lines={1} most={1.15}>{nameOf(g, i, L)}</Say><Say kind="meta" tone="mut" center most={1.1}>{t('t.n', { n: of(i) })}</Say></In>)}</View>
    {inn && <View style={{ position: 'absolute', top: '45%', alignSelf: 'center' }}><Burst n={22} far={170} /></View>}
  </Panel><Say tone="mut" center>{inn ? t('fin.b') : third ? t('third') : t('fin.b')}</Say></Body></>;
}
/** My table has finished and the other one hasn't. */
function Done(props: GameProps) {
  const { g, me, now, setLook } = props, { t, L } = useT(words), tabs = g.tabs as Tab[], k = g.n - 1, o = 1 - k, two = tabs[k].place!.slice(0, 2), inn = two.some(i => all(props)[i].who.includes(me)), third = all(props)[tabs[k].place![2]]?.who.includes(me), left = useLeft(g.limit, now);
  return <><Now over state="wait">{t('now.still', { n: o + 1 })}</Now><Body><Panel lit title={t(inn ? 'now.fin' : 'goes')}>
    <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{two.map((i, j) => <In key={i} delay={150 + j * 160} style={{ width: '50%', alignItems: 'center', gap: 4 }}><Face p={people(props, i)[0] ?? { id: '', name: '', av: 200 }} size={76} ring="ring" /><Say kind="h3" center lines={1} most={1.15}>{nameOf(g, i, L)}</Say></In>)}</View>{third && <Say tone="mut" center>{t('third')}</Say>}
  </Panel><Btn icon="eye" onPress={() => setLook?.(o)}>{t('watchT', { n: o + 1 })}</Btn>{left ? <Say tone="mut" center num>{t('left', { time: left })}</Say> : null}</Body></>;
}

const In = ({ delay, style, children }: { delay: number; style: ViewStyle; children: React.ReactNode }) => <Keys frames={[{ opacity: 0, scale: .6 }, { at: .7, scale: 1.06 }, {}]} ms={320} delay={delay} style={style}>{children}</Keys>;
const Body = ({ children }: { children: React.ReactNode }) => <ScrollView style={{ flex: 1, marginHorizontal: -space.small }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: space.gap, paddingHorizontal: space.small, paddingVertical: space.small }} showsVerticalScrollIndicator={false}><Plate>{children}</Plate></ScrollView>;
/** The words stand on a plate of their own, because the table is behind them. */
const Plate = ({ children }: { children: React.ReactNode }) => { const { color: c } = useTheme(), low = useLow(); return <View style={{ gap: low ? space.small : space.gap, padding: low ? space.small : space.gap, borderRadius: 30, backgroundColor: `${c.bg}E6` }}>{children}</View>; };
function Panel({ title, lit, big, delay = 0, children }: { title: string; lit?: boolean; big?: boolean; delay?: number; children: React.ReactNode }) {
  const { color: c } = useTheme(), low = useLow();
  return <Keys frames={[{ opacity: 0, y: 14 }, {}]} ms={300} delay={delay} style={{ gap: low ? 6 : space.gap, paddingVertical: low ? 9 : space.mid, paddingHorizontal: space.small, borderRadius: 24, backgroundColor: c.surf, borderWidth: lit ? 2 : 1, borderColor: lit ? c.ring : c.line }}><Say kind={big ? 'h1' : 'h3'} center>{title}</Say>{children}</Keys>;
}
