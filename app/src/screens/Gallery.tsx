import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Board, BottomBar, Btn, Card, CardBack, CardFront, Chip, Chips, Empty, Face, Faces, Field, Icon, Mark, Name, Now, Peek, RoomPicture, Round, Row, Say, Screen, Seg, Sheet, Sign, space, toast, Toggle, TopBar, useLounge, useTheme, type Person } from '../ui';
import { closesFirst } from '../ui/back';
import { ICONS } from '../ui/Icon';
import { justParts, type Light, type Lounge } from '../ui/prefs';
import { Look } from '../ui/theme';
import { LOUNGES } from '../ui/theme/colours.js';
import { setLang, useT, type Lang } from '../words';
import * as words from './gallery.words';
import { GalleryMoves } from './GalleryMoves';
import { useScreen } from './useScreen';

const GalleryInk = lazy(() => import('./Inside').then(m => ({ default: m.GalleryInk })));
const TryLane = lazy(() => import('./TryLane'));       // a try of the drawing engine, until task 19
const four = (['layali', 'classic', 'desert', 'smoke'] as const).map(k => ({ k, parts: justParts(LOUNGES.find(l => l.k === k) as unknown as Lounge) }));
/** Made-up people. One has a name as long as names may be, one writes in Arabic, and two have no picture. */
const PEOPLE: (Person & { id: string })[] = [
  { id: 'a', name: 'Yara', av: 201 }, { id: 'b', name: 'Karim', av: 203 }, { id: 'c', name: 'سلمى', av: 204 }, { id: 'd', name: 'Abdulrahman Aziz', av: 200 },
  { id: 'e', name: 'Farah', av: 202 }, { id: 'f', name: 'Omar' }, { id: 'g', name: 'Noor', av: 205 }, { id: 'h', name: 'زياد' },
];

/** Every shared piece in every state. Look here before making anything new, and add to it when you do. */
export default function Gallery() {
  const { back } = useScreen(), { t, L } = useT(words), { light, name, set, setLight } = useLounge(), [lane, show] = useState(false);
  useEffect(() => lane ? closesFirst(() => show(false)) : undefined, [lane]);
  if (lane) return <Suspense fallback={null}><TryLane back={() => show(false)} /></Suspense>;
  return (
    <Screen title={t('title')} onBack={back} glow>
      <Card>
        <Say tone="mut">{t('about')}</Say>
        <Seg<Lang> label={t('lang')} at={L} onPick={setLang} of={[{ k: 'en', label: t('lang.en') }, { k: 'ar', label: t('lang.ar') }]} />
        <Seg<Light> label={t('light')} at={light} onPick={setLight} of={(['auto', 'dark', 'light'] as const).map(k => ({ k, label: t(`light.${k}`) }))} />
        <Say kind="h3">{t('lounges')}</Say>
        <Chips>{four.map(l => <Chip key={l.k} on={name === l.k} onPress={() => set(l.parts)}>{t(`ready.${l.k}`)}</Chip>)}</Chips>
      </Card>
      <Words /><Nows /><Buttons /><Lists /><Writing /><People /><Extras /><Drawings /><Suspense fallback={null}><GalleryInk /></Suspense><GalleryMoves />
      <Btn kind="quiet" onPress={() => show(true)}>Roll a ball</Btn>
    </Screen>
  );
}
const Part = ({ title, children }: { title: string; children: ReactNode }) => <View style={{ gap: space.gap }}><Say kind="h2">{title}</Say>{children}</View>;

function Words() {
  const { t, both } = useT(words);
  return (
    <Part title={t('text')}>
      <Say kind="hero">{t('hero')}</Say><Say kind="ask">{t('ask')}</Say><Say kind="h1">{t('h1')}</Say><Say kind="h2">{t('h2')}</Say><Say kind="h3">{t('h3')}</Say><Say>{t('body')}</Say><Say tone="mut">{t('body')}</Say><Say kind="meta" tone="mut">{t('meta')}</Say>
      <Say kind="code" num>482 915</Say>
      <Card><Say kind="meta" tone="mut">{t('peekt')}</Say><Peek kind="h1" {...both('pq')} /></Card>
    </Part>
  );
}

function Nows() {
  const { t } = useT(words), [clock, set] = useState(() => ({ end: Date.now() + 14000, dur: 20000 })), names = PEOPLE.map(p => p.name);
  useEffect(() => { const w = setInterval(() => set({ end: Date.now() + 14000, dur: 20000 }), 16000); return () => clearInterval(w); }, []);
  return (
    <Part title={t('now')}>
      <Now state="do">{t('now.card')}</Now>
      <Now state="wait" who={[PEOPLE[1]]}>{t('now.wait', { name: names[1] })}</Now>
      <Now state="wait" who={[PEOPLE[3]]}>{t('now.long', { name: names[3] })}</Now>
      <Now state="wait" who={PEOPLE.slice(1, 6)}>{t('now.waitN', { n: 5 })}</Now>
      <Now state="watch">{t('now.watchNext')}</Now>
      <Say kind="h3">{t('bar')}</Say>
      <TopBar game={t('g2')} round={4} of={10} clock={clock} onLeave={() => {}} onMenu={() => {}} />
      <TopBar game={t('g1')} round={2} of={3} clock={{ end: 0, dur: 20000, paused: true, left: 13000 }} onMenu={() => {}} />
    </Part>
  );
}

function Buttons() {
  const { t } = useT(words);
  return (
    <Part title={t('btn')}>
      <Btn icon="plus">{t('main')}</Btn><Btn kind="quiet">{t('quiet')}</Btn><Btn kind="danger" icon="leave">{t('danger')}</Btn><Btn big>{t('big')}</Btn>
      <Btn onPress={() => new Promise(r => setTimeout(r, 2000))}>{t('slow')}</Btn><Btn off why={t('why')}>{t('off')}</Btn><Btn fit kind="quiet" icon="share">{t('small')}</Btn>
      <View style={{ flexDirection: 'row', gap: space.gap }}><Round icon="x" label={t('close')} /><Round icon="more" label={t('menu')} /><Round icon="back" label={t('back')} /><Round plain icon="share" label={t('share')} /><Round icon="plus" off label={t('off')} /></View>
    </Part>
  );
}

function Lists() {
  const { t } = useT(words), [on, setOn] = useState(true), [big, setBig] = useState(false), [len, setLen] = useState('b'), [kind, setKind] = useState('c1'), [many, setMany] = useState(['c2', 'c3']);
  const keys = ['c1', 'c2', 'c3', 'c4', 'c5'] as const;
  return (<>
    <Part title={t('rows')}>
      <Card rows><Row title={t('row1')} end={<Say tone="mut">{t('lang.en')}</Say>} more onPress={() => {}} /><Toggle title={t('row2')} sub={t('row2s')} on={on} onChange={setOn} /><Toggle title={t('row3')} on={big} onChange={setBig} /><Row start={<Face p={PEOPLE[6]} size={38} />} title={PEOPLE[6].name} sub={t('city1')} end={<Icon name="tick" tone="ok" />} /></Card>
    </Part>
    <Part title={t('pick')}>
      <Seg at={len} onPick={setLen} of={[{ k: 'a', label: t('seg1') }, { k: 'b', label: t('seg2') }, { k: 'c', label: t('seg3') }]} />
      <Chips slide>{keys.map(k => <Chip key={k} on={kind === k} onPress={() => setKind(k)}>{t(k)}</Chip>)}</Chips>
      <Chips>{keys.map(k => <Chip key={k} many on={many.includes(k)} onPress={() => setMany(m => m.includes(k) ? m.filter(x => x !== k) : [...m, k])}>{t(k)}</Chip>)}</Chips>
    </Part>
  </>);
}

function Writing() {
  const { t } = useT(words), [name, setName] = useState('Yara'), [city, setCity] = useState(''), [code, setCode] = useState('482');
  return (
    <Part title={t('field')}>
      <Field label={t('name')} hint={t('nameh')} value={name} onChangeText={setName} maxLength={16} />
      <Field label={t('badl')} placeholder={t('ph')} bad={city.length < 2 ? t('bad') : undefined} value={city} onChangeText={setCity} />
      <Field code label={t('code')} value={code} onChangeText={x => setCode(x.replace(/\D/g, ''))} maxLength={6} />
    </Part>
  );
}

function People() {
  const { t } = useT(words), pts = [1240, 980, 980, 760, 610, 540, 300, 120];
  return (<>
    <Part title={t('faces')}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.mid, alignItems: 'center' }}>
        <Face p={PEOPLE[0]} size={96} /><Face p={PEOPLE[1]} size={64} ring /><Face p={PEOPLE[2]} size={56} ring="ring" /><Face p={PEOPLE[3]} size={56} away /><Face p={PEOPLE[6]} size={56} badge="crown" /><Face p={PEOPLE[5]} size={56} ring /><Face p={PEOPLE[7]} size={56} /><Face p={PEOPLE[4]} size={24} />
      </View>
      <Faces of={PEOPLE} /><Faces of={PEOPLE.slice(0, 3)} size={44} />
    </Part>
    <Part title={t('board')}><Board me="e" of={PEOPLE.map((p, i) => ({ p, pts: pts[i] }))} /><Board me="a" of={PEOPLE.slice(0, 3).map((p, i) => ({ p, pts: pts[i * 2] }))} /></Part>
  </>);
}

function Extras() {
  const { t } = useT(words), [open, setOpen] = useState(false), n = useRef(0);
  return (
    <Part title={t('sheet')}>
      <Btn kind="quiet" onPress={() => setOpen(true)}>{t('open')}</Btn>
      <Btn kind="quiet" again onPress={() => n.current++ % 2 ? toast(t('said2', { name: PEOPLE[1].name })) : toast(t('said'), 'tick')}>{t('say')}</Btn>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('sheett')} foot={<><Btn onPress={() => setOpen(false)}>{t('stay')}</Btn><Btn kind="danger" onPress={() => setOpen(false)}>{t('go')}</Btn></>}><Say>{t('sheetb')}</Say></Sheet>
      <Card><Empty icon="trophy" title={t('empty')} act={t('emptya')} onAct={() => {}}>{t('emptyb')}</Empty></Card>
      <Card><Empty icon="warn" title={t('lost')}>{t('lostb')}</Empty></Card>
    </Part>
  );
}

function Drawings() {
  const { t } = useT(words), { color: c } = useTheme(), signs = [0, 1, 2, 3] as const, line = { flexDirection: 'row', flexWrap: 'wrap', gap: space.gap, alignItems: 'center' } as const;
  return (<>
    <Part title={t('cards')}>
      {(['ivory', 'night', 'bold'] as const).map((f, j) => <View key={f} style={line}>{signs.map(n => <CardFront key={n} sign={n} v={[['7', '4', '+2', '0'], ['rev', '9', '1', 'skip'], ['5', 'skip', '8', '+2']][j][n]} width={58} front={f} />)}</View>)}
      <View style={line}>{(['moon', 'seats', 'stars', 'lines'] as const).map(b => <CardBack key={b} width={58} back={b} />)}</View>
      <View style={line}>{signs.map(n => <Sign key={n} n={n} tile size={48} />)}{signs.map(n => <Sign key={n} n={n} size={28} />)}</View>
    </Part>
    <Part title={t('scene')}>
      <View style={{ flexDirection: 'row', gap: space.gap }}>{(['room', 'table'] as const).map(w => <View key={w} style={{ flex: 1, height: 250, borderRadius: 20, overflow: 'hidden' }}><RoomPicture what={w} /></View>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.gap }}>{four.map(l => <Look key={l.k} lounge={l.parts}><View style={{ width: '47%', flexGrow: 1, height: 110, borderRadius: 20, overflow: 'hidden' }}><RoomPicture what="room" fade={false} style={{ bottom: undefined, height: 230, top: -96 }} /></View></Look>)}</View>
    </Part>
    <Part title={t('icons')}><View style={line}>{ICONS.map(k => <Icon key={k} name={k} size={24} />)}</View></Part>
    <Part title={t('logo')}><View style={line}><Mark size={72} c={c} /><Name height={34} c={c} /></View></Part>
    <Part title={t('bottom')}><View style={{ height: 130 }}><BottomBar at="play" go={() => {}} /></View></Part>
  </>);
}
