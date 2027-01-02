import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { before } from '../net/before';
import { choose, current, groups, useGroups, type Group } from '../net/groups';
import { useMe } from '../net/me';
import { welcome } from '../net/moved';
import { BottomBar, Btn, Card, Chip, Chips, Face, Icon, Link, Mark, Name, Press, RoomPicture, Row, Say, Screen, space, toast, useTheme } from '../ui';
import { useTextSize } from '../ui/textSize';
import { useT } from '../words';
import { GuidePage } from './guide/Guide';
import { useGuided } from './guide/seen';
import * as words from './home.words';
import { Speak } from './HomeBits';
import { useMine } from './street/Mine';
import { useScreen } from './useScreen';

export { Lost, Speak, useAhead } from './HomeBits';

/** The first screen. Before it, once, the guide. Nothing heavy may be imported here (see App.tsx). */
export function Home() { useGroups(); const g = current(); if (!useGuided()) return <GuidePage />; return g ? <Mine key={g.key} g={g} /> : <First />; }

const hello = (hour: number) => hour < 5 || hour >= 17 ? 'hi.eve' : hour < 12 ? 'hi.am' : 'hi.pm', bar = (go: ReturnType<typeof useScreen>['go']) => <BottomBar at="play" go={k => go(k === 'me' ? 'profile' : 'rankings')} />;
/** The name, the other language, and me. */
function Top({ small }: { small?: boolean }) {
  const { t, L } = useT(words), { color: c } = useTheme(), { go } = useScreen(), my = useMe();
  useEffect(() => { const old = welcome(); if (old) toast(t(old.scores ? 'moved' : 'moved.name'), 'tick'); }, []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flexShrink: 0 }}><Mark size={30} c={c} /></View><View style={{ flexShrink: 0 }}><Name height={small ? 16 : 20} c={c} /></View><View style={{ flex: 1 }} /><Speak to={L === 'en' ? 'ar' : 'en'} />
      {my.name ? <Press label={t('you')} onPress={() => go('profile')} look={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Face p={my} size={40} /></Press> : null}
    </View>
  );
}
/** The room this phone was in not long ago, if it isn't this group's. */
function Back({ not }: { not?: string }) {
  const { t } = useT(words), { go } = useScreen(), last = before(); if (!last || last.key === not) return null;
  return <Card rows><Row start={<Icon name="again" tone="acc" />} title={last.host ? t('back.mine') : last.by ? t('back', { name: last.by }) : t('back.any')} sub={t('back.code', { code: `\u2066${last.code.slice(0, 3)}\u00A0${last.code.slice(3)}\u2069` })} more onPress={() => go('inside', { how: 'back' })} /></Card>;
}

/** No group yet: join, or host. */
function First() {
  const { t } = useT(words), { height } = useWindowDimensions(), { go } = useScreen(), my = useMe(), [hour] = useState(() => new Date().getHours()), low = height < 700, times = useTextSize('h1'), large = low && times > 1.05, hi = t(hello(hour));
  return (
    <Screen behind={<View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: large ? height * .32 : low ? height * .4 : Math.min(470, height * .54) }}><RoomPicture what="room" /></View>} bar={bar(go)}>
      <Top small={large} />
      <View style={{ flex: 1, minHeight: large ? 44 : low ? 90 : 190 }} />
      <View style={{ gap: space.gap }}>
        <View style={{ gap: 2, paddingBottom: 4 }}><Say tone="mut">{my.name ? t('hi.name', { hi, name: my.name }) : hi}</Say><Say kind={large ? 'h1' : 'hero'}>{t(hour >= 16 || hour < 5 ? 'ask.eve' : 'ask.day')}</Say></View>
        <Back />
        <Btn icon="key" onPress={() => go('inside', { how: 'code' })}>{t('join')}</Btn>
        <Btn kind="quiet" icon="plus" onPress={() => go('inside', { how: 'make' })}>{t('host')}</Btn>
        <Link center onPress={() => go('inside', { how: 'alone' })}>{t('alone')}</Link>
      </View>
    </Screen>
  );
}

/** My groups: each has its street, with a light on for everyone who's in tonight, and one thing to do. */
function Mine({ g }: { g: Group }) {
  const { t } = useT(words), { go } = useScreen(), my = useMe(), [hour] = useState(() => new Date().getHours()), all = groups(), { card, act, street } = useMine(g), hi = t(hello(hour)), large = useTextSize('h1') > 1.05 && useWindowDimensions().width < 360;
  return (
    <Screen glow bar={bar(go)}>
      <Top small={large} />
      <View style={{ gap: 2 }}><Say tone="mut">{my.name ? t('hi.name', { hi, name: my.name }) : hi}</Say><Say kind="h1">{t(hour >= 16 || hour < 5 ? 'ask.eve' : 'ask.day')}</Say></View>
      <Back not={g.key} />
      <View style={{ gap: space.gap }}>
        {all.length > 1 && <Chips slide at={all.indexOf(g)}>{all.map(x => <Chip key={x.key} on={x.key === g.key} onPress={() => choose(x.key)}>{x.name}</Chip>)}</Chips>}
        {card}{act}
      </View>
      {street}
      <Card rows>
        <Row start={<Icon name="key" tone="acc" />} title={t('join')} sub={t('join.b')} more onPress={() => go('inside', { how: 'code' })} />
        <Row start={<Icon name="moon" tone="acc" />} title={t('once')} sub={t('once.b')} more onPress={() => go('inside', { how: 'start' })} />
        <Row start={<Icon name="people" tone="acc" />} title={t('new')} sub={t('new.b')} more onPress={() => go('inside', { how: 'make' })} />
        <Row start={<Icon name="me" tone="acc" />} title={t('alone')} sub={t('alone.b')} more onPress={() => go('inside', { how: 'alone' })} />
      </Card>
    </Screen>
  );
}
