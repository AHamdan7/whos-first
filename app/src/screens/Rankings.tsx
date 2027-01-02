import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useCloud } from '../net/cloud';
import { groups, idOf, useGroups } from '../net/groups';
import { useHistories } from '../net/history';
import { useMe } from '../net/me';
import { faceIn, familyGroup, leaveGroup, tally, type Scope } from '../net/tally';
import { vault } from '../net/vault';
import { BottomBar, Card, Chip, Chips, Face, Icon, Row, Screen, Seg, Sheet, space } from '../ui';
import { closesFirst } from '../ui/back';
import { useT } from '../words';
import { Numbers } from './Numbers';
import { tabs } from './Profile';
import * as old from './profile.words';
import { Everything } from './scores/Everything';
import { dayOf, Kept, Night } from './scores/parts';
import type { Evening } from './scores/sums';
import { Theirs } from './scores/Theirs';
import * as words from './scores/words';
import { SignIn } from './SignIn';
import type { Line, When } from './standings';
import { About } from './street/About';
import { useScreen } from './useScreen';

type Over = { night: Evening } | { who: Line } | 'sign';
/** Every score in one place: everything of mine, and each of my groups. */
export default function Rankings() {
  const v = `${useGroups()}.${useHistories()}`, { t, L } = useT(words), { t: o } = useT(old), nav = useScreen(), c = useCloud(), my = useMe(), list = groups().filter(g => g.kind !== 'tonight'), ask = nav.ask?.how === 'group' ? nav.ask.key : null;
  const fam = !familyGroup() && c.games.length > 0, [pick, set] = useState<Scope>(() => ask ? idOf({ key: ask }) : !tally('all').games.length && fam ? 'family' : 'all'), g = list.find(x => idOf(x) === pick) ?? null, at: Scope = g || pick === 'family' && fam ? pick : 'all';
  const [when, setWhen] = useState<When>('all'), [tab, setTab] = useState<'scores' | 'group'>('scores'), [over, setOver] = useState<Over | null>(null), [last, setLast] = useState<Over | null>(null), now = over ?? last, open = (x: Over) => { setLast(x); setOver(x); }, shut = () => setOver(null);
  const of = useMemo(() => tally(at), [at, v, c.version(), c.user, my.name]);
  useEffect(() => { void vault.peek(); }, []);
  useEffect(() => tab === 'group' ? closesFirst(() => setTab('scores')) : undefined, [tab]);       // the phone's own "back" too
  const go = (k: Scope) => { set(k); setTab('scores'); }, title = now === 'sign' ? o('in.t') : !now ? '' : 'who' in now ? now.who.n : dayOf(L)(now.night.t), face = (n: string, av?: number) => faceIn(g, n, av);
  if (g && tab === 'group') return <Screen key="group" glow title={g.name} onBack={() => setTab('scores')} bar={<BottomBar at="rankings" go={tabs(nav)} />}><About g={g} gone={() => { go('all'); setTimeout(() => leaveGroup(g.key), 250); }} /></Screen>;
  return (
    <Screen key={at} glow title={o('rank')} bar={<BottomBar at="rankings" go={tabs(nav)} />}>
      <View style={{ gap: space.small }}>
        {(list.length > 0 || fam) && <Chips slide at={at === 'all' ? 0 : at === 'family' ? 1 : list.indexOf(g!) + (fam ? 2 : 1)}>{[<Chip key="all" icon="me" on={at === 'all'} onPress={() => go('all')}>{t('every')}</Chip>, ...(fam ? [<Chip key="family" icon="people" on={at === 'family'} onPress={() => go('family')}>{t('family')}</Chip>] : []), ...list.map(x => <Chip key={x.key} on={x === g} onPress={() => go(idOf(x))}>{x.name}</Chip>)]}</Chips>}
        {g && <View style={{ paddingVertical: 4 }}><Card rows><Row start={<Face p={{ name: g.name, av: g.badge }} size={40} />} title={g.name} sub={t('group.b')} more onPress={() => setTab('group')} /></Card></View>}
        {of.games.length > 0 && <Seg<When> label={o('all')} of={(['month', 'all'] as const).map(k => ({ k, label: o(k) }))} at={when} onPick={setWhen} />}
      </View>
      {at === 'all' ? <Everything of={of} when={when} v={v} go={go} open={night => open({ night })} />
        : <Theirs key={at} of={of} g={g} when={when} open={night => open({ night })} about={who => open({ who })} />}
      {at === 'family' && <Card rows><Row start={<Icon name="people" tone="acc" />} title={t('one.t')} sub={t('one.b')} more onPress={() => nav.go('inside', { how: 'make', family: true })} /></Card>}
      {(list.length > 0 || of.games.length > 0) && <Kept g={g} sign={() => open('sign')} />}
      <Sheet open={!!over} onClose={shut} title={title}>
        {now === 'sign' ? <SignIn onDone={look => { shut(); if (look) nav.go('profile'); }} /> : !now ? null : 'who' in now ? <><View style={{ alignItems: 'center' }}><Face p={face(now.who.n, now.who.av)} size={88} ring /></View><Numbers l={now.who} /></> : <Night e={now.night} face={face} />}
      </Sheet>
    </Screen>
  );
}
