import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PanResponder, useWindowDimensions, View } from 'react-native';
import { FRIENDS } from '../../edition';
import { Btn, Card, Chip, Chips, Ease, Face, feel, Icon, Link, Mark, Name, Now, radius, Row, Say, Screen, size, space, useTheme } from '../../ui';
import { closesFirst } from '../../ui/back';
import { useTextSize } from '../../ui/textSize';
import { useT } from '../../words';
import { Speak } from '../HomeBits';
import { FriendsOne } from './one';
import { setGuided, useGuided } from './seen';
import * as words from './words';

// Layali in four steps, for whoever is new. It's in the first download, so nothing heavy may be imported here.
const OF = 4, KEYS = FRIENDS ? ['f.a', 'f.b', 'c', 'f.d'] as const : ['a', 'b', 'c', 'd'] as const;

/** By itself, the first time Layali is opened. Always with a way past it. */
export function GuidePage() {
  const { t, L } = useT(words), { color: c } = useTheme(), [{ n, way }, go] = usePages(), last = n === OF - 1;
  useEffect(() => n > 0 ? closesFirst(() => go(n - 1)) : undefined, [n]);       // the phone's or browser's own "back" goes one step back
  return (       // a new page for each step, so that it begins at the top
    <Screen key={n} glow foot={<><Btn key={n} onPress={() => last ? setGuided() : go(n + 1)}>{t(last ? 'start' : 'next')}</Btn><Link center tone="mut" onPress={() => last ? go(0) : setGuided()}>{t(last ? 'over' : 'skip')}</Link></>}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flexShrink: 0 }}><Mark size={30} c={c} /></View><View style={{ flexShrink: 0 }}><Name height={20} c={c} /></View><View style={{ flex: 1 }} /><Speak to={L === 'en' ? 'ar' : 'en'} /></View>
      <Steps n={n} way={way} go={go} page />
    </Screen>
  );
}

/** The same for a sheet, for anyone who wants it again: what's in it, and the button that stays at its bottom. */
export function useGuide(open: boolean, done: () => void) {
  const { t } = useT(words), [{ n, way }, go] = usePages(), last = n === OF - 1;
  useEffect(() => { if (open) go(0); }, [open]);
  return { title: t('title'), body: <Steps key={n} n={n} way={way} go={go} />, foot: <Btn key={n} onPress={() => { if (!last) return go(n + 1); setGuided(); done(); }}>{t(last ? 'done' : 'next')}</Btn> };
}

/** Which step, and whether it was reached going on or going back. */
function usePages() { const [at, set] = useState({ n: 0, way: 1 }), go = (n: number) => set(was => ({ n, way: n < was.n ? -1 : 1 })); return [at, go] as const; }

/** While somebody new waits in a room for the others: they came by a link, and haven't had it. It goes by itself with their first game. */
export function GuideOffer({ open }: { open(): void }) {
  const { t } = useT(words), had = useGuided();
  return had ? null : <Card rows><Row start={<Icon name="eye" tone="acc" />} title={t('new')} sub={t('new.b')} more onPress={open} /></Card>;
}

/** The words come first where there's little room, so that they're never under the button. */
function Steps({ n, way, go, page }: { n: number; way: number; go(n: number): void; page?: boolean }) {
  const { height } = useWindowDimensions(), times = useTextSize('body'), low = height < 700 || times > 1.2;
  const { t, rtl } = useT(words), { color: c } = useTheme(), k = KEYS[n], at = useRef({ n, go, rtl }); at.current = { n, go, rtl };
  const swipe = useRef(PanResponder.create({ onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > 2 * Math.abs(g.dy), onPanResponderRelease: (_, g) => { const a = at.current; if (Math.abs(g.dx) < 40) return; const to = a.n + (g.dx < 0 === !a.rtl ? 1 : -1); if (to >= 0 && to < OF) a.go(to); } })).current;
  return (
    <View {...swipe.panHandlers} style={{ gap: space.mid }}>
      <View style={{ gap: space.small }}><View aria-hidden style={{ flexDirection: 'row', gap: 6 }}>{KEYS.map((x, i) => <View key={x} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= n ? c.acc : c.line }} />)}</View><Say kind="meta" tone="mut">{t('step', { n: n + 1, of: OF })}</Say></View>
      <Ease key={k} from={{ opacity: 0, x: 28 * way * (rtl ? -1 : 1) }} to={{}} style={{ flexDirection: low ? 'column-reverse' : 'column', gap: space.mid }}>
        <View style={{ minHeight: page && !low ? Math.min(330, height * .39) : 228, justifyContent: 'center' }}>{k === 'a' ? <Phones /> : k === 'f.a' ? <FriendsOne /> : k === 'b' || k === 'f.b' ? <Invite /> : k === 'c' ? <Try /> : <Scores />}</View>
        <View accessibilityLiveRegion="polite" style={{ gap: space.small }}><Say kind="h1">{t(`${k}.t`)}</Say><Say tone="mut">{t(`${k}.b`)}</Say></View>
      </Ease>
    </View>
  );
}

/** Something that comes in a moment after what's before it, once. */
const Soon = ({ i, children }: { i: number; children: ReactNode }) => { const [on, set] = useState(false); useEffect(() => { const w = setTimeout(() => set(true), 250 + i * 260); return () => clearTimeout(w); }, []); return <Ease to={on ? {} : { opacity: 0, scale: .7 }} ms={380}>{children}</Ease>; };

/** Three people far apart, with the same letter on every phone. */
function Phones() {
  const { color: c } = useTheme(), { t } = useT(words);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
      {[201, 200, 206].map((av, i) => <Soon key={av} i={[1, 0, 2][i]}><View style={{ width: i === 1 ? 100 : 76, height: i === 1 ? 196 : 160, borderRadius: 20, borderWidth: 2, borderColor: i === 1 ? c.ring : c.line, backgroundColor: c.surf, alignItems: 'center', justifyContent: 'space-evenly', paddingVertical: 8 }}>
        <Face p={{ name: '', av }} size={i === 1 ? 48 : 40} /><View style={{ width: 52, height: 52, borderRadius: radius.btn, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Say kind="h1" tone="ctai" most={1}>{t('w.1').slice(0, 1)}</Say></View><View style={{ width: 44, height: 6, borderRadius: 3, backgroundColor: c.surf2 }} />
      </View></Soon>)}
    </View>
  );
}

/** The message in the family's chat, and who taps it. */
function Invite() {
  const { color: c } = useTheme(), { t } = useT(words);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ gap: space.mid }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}><Face p={{ name: '', av: 200 }} size={40} />
        <View style={{ flex: 1, maxWidth: 290, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, borderRadius: radius.panel, borderBottomStartRadius: 6, padding: 14, gap: 10 }}><Say bold>{t('b.m')}</Say>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.surf2, borderRadius: radius.btn, padding: 10 }}><Mark size={30} c={c} /><Say kind="h3" num most={1.2}>{'\u2066482\u00A0915\u2069'}</Say><View style={{ flex: 1 }} /><Icon name="link" tone="acc" size={20} /></View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>{[201, 206, 204, 212].map((av, i) => <Soon key={av} i={i + 1}><Face p={{ name: '', av }} size={50} ring /></Soon>)}</View>
    </View>
  );
}

/** The real line from the games, to try. */
function Try() {
  const { t } = useT(words), [got, set] = useState<number | null>(null), yes = got === 1;
  return (
    <Card>
      <Now state={yes ? 'tell' : 'do'} hush>{t(yes ? 'now.yes' : got === null ? 'now.try' : 'now.no')}</Now>
      <Chips>{([0, 1, 2] as const).map(i => <Chip key={i} on={got === i} icon={yes && i === 1 ? 'tick' : undefined} onPress={() => { if (yes) return; feel(i === 1 ? 'good' : 'bad'); set(i); }}>{t(`w.${i}`)}</Chip>)}</Chips>
    </Card>
  );
}

/** How an evening looks at the end: the best three, and nobody last. */
function Scores() {
  const { t } = useT(words), { color: c } = useTheme();
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants"><Card rows>{([[201, 'p.1', 240], [200, 'you', 210], [206, 'p.2', 180]] as const).map(([av, k, pts], i) => <Soon key={k} i={2 - i}><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.mid, paddingVertical: 10 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: i ? c.surf2 : c.cta }}><Say bold num most={1} tone={i ? 'ink' : 'ctai'}>{i + 1}</Say></View><Face p={{ name: '', av }} size={size.tap} ring={i ? true : 'ring'} /><Say kind="h3" style={{ flex: 1 }}>{t(k)}</Say><Say kind="h3" num>{pts}</Say></View></Soon>)}</Card></View>
  );
}
