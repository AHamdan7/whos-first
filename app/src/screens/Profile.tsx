import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { useEffect, useMemo, useState } from 'react';
import { Linking, View } from 'react-native';
import { SITE } from '../net/session';
import { useCloud } from '../net/cloud';
import { tally } from '../net/tally';
import { useHistories } from '../net/history';
import { titles } from '../net/titles';
import { useMe } from '../net/me';
import { draft, ready } from '../net/quizbox';
import { BottomBar, Btn, Card, Chip, Chips, Face, Hear, Icon, Link, LoungePicker, Press, Row, Say, Screen, Seg, Sheet, space, toast } from '../ui';
import { one } from '../games/say';
import { setLang, useT } from '../words';
import { useGuide } from './guide/Guide';
import * as guide from './guide/words';
import { MeForm } from './MeForm';
import { Numbers } from './Numbers';
import * as words from './profile.words';
import { SignIn } from './SignIn';
import { lines } from './standings';
import { useScreen } from './useScreen';

const copy = (Constants.expoConfig?.extra ?? {}) as { commit?: string; date?: string };
export const tabs = (go: ReturnType<typeof useScreen>) => (k: 'rankings' | 'play' | 'me') => k === 'play' ? go.home() : go.go(k === 'me' ? 'profile' : 'rankings');
type Open = 'guide' | 'me' | 'in' | 'look' | 'lounge' | 'send' | 'out' | null;

/** Who I am, my games in numbers, signing in, and how the app looks and sounds on my phone. */
export default function Profile() {
  const { t, L } = useT(words), { t: h } = useT(guide), nav = useScreen(), my = useMe(), c = useCloud(), [at, open] = useState<Open>(null), [last, setLast] = useState<Open>(null), now = at ?? last, shut = () => open(null);
  useEffect(() => { if (at) setLast(at); }, [at]);
  useEffect(() => { if (c.fam) c.read().catch(() => {}); }, [c.fam]);
  // Here by the family link: keep the key, then straight to signing in.
  useEffect(() => { const a = nav.ask; if (a?.how !== 'family') return; if (!c.adopt(a.key)) return toast(t('key.bad')); toast(t('key.ok'), 'tick'); if (!c.user) open('in'); }, [nav.ask]);
  const date = copy.date ? new Date(copy.date).toLocaleDateString(L === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }) : '', v = useHistories(), mine = useMemo(() => { const x = tally('all'); return lines(x.games).find(l => l.k === x.me); }, [v, c.version(), c.user, my.name]);
  const won = Object.values(titles().reduce((m, x) => { const k = x.title[0]; m[k] = { title: x.title, n: (m[k]?.n ?? 0) + 1 }; return m; }, {} as Record<string, { title: [string, string]; n: number }>)).reverse();
  const wrote = (fun: boolean) => { const d = draft(fun), n = ready(fun)?.list.length ?? 0; return d?.played ? t('w.played') : n ? t('w.n', { n }) : t(fun ? 'w.vb' : 'w.qb'); };
  const tour = useGuide(at === 'guide', shut), title = now === 'guide' ? tour.title : now === 'me' ? t('edit') : now === 'in' ? t('in.t') : now === 'look' ? t('look.t') : now === 'lounge' ? t('lounge') : now === 'send' ? t('send') : t('out');
  return (
    <Screen glow title={t('you')} bar={<BottomBar at="me" go={tabs(nav)} />}>
      {my.name
        ? <View style={{ alignItems: 'center', gap: space.gap }}><Press label={t('edit')} onPress={() => open('me')}><Face p={my} size={104} ring badge="edit" /></Press><View style={{ alignItems: 'center' }}><Say kind="h1" center>{my.name}</Say><Link center onPress={() => open('me')}>{t('edit')}</Link></View></View>
        : <View style={{ gap: space.gap }}><Say kind="h2">{t('who')}</Say><Say tone="mut">{t('who.b')}</Say><MeForm act={t('save')} onDone={() => {}} /></View>}
      {my.name ? mine ? <Numbers l={mine} /> : <Say tone="mut" center>{t('n.none')}</Say> : null}
      {won.length > 0 && <View style={{ gap: space.small }}><Say kind="h2">{t('titles')}</Say><Chips>{won.map(w => <Chip key={w.title[0]}>{one(w.title, L) + (w.n > 1 ? ` \u2066×${w.n}\u2069` : '')}</Chip>)}</Chips></View>}
      {c.user
        ? <Card rows><Row start={<Icon name="tick" tone="acc" />} title={t('in.as', { name: c.user.name })} sub={c.waiting ? t('in.wait', { n: c.waiting }) : t('in.ok')} /><Row start={<Icon name="share" />} title={t('send')} sub={t('send.b')} more onPress={() => open('send')} /><Row start={<Icon name="leave" />} title={t('out')} more onPress={() => open('out')} /></Card>
        : <Card><Say kind="h2">{t('in.t')}</Say><Say tone="mut">{t('in.b')}</Say><Btn onPress={() => open('in')}>{t('in.go')}</Btn></Card>}
      <View style={{ gap: space.gap }}>
        <Say kind="h2">{t('w.t')}</Say>
        <Card rows>{([false, true] as const).map(fun => <Row key={String(fun)} start={<Icon name={fun ? 'smile' : 'edit'} />} title={t(fun ? 'w.v' : 'w.q')} sub={wrote(fun)} more onPress={() => nav.go('writer', { how: 'write', fun })} />)}</Card>
      </View>
      <View style={{ gap: space.gap }}>
        <Say kind="h2">{t('settings')}</Say>
        <Card rows><Row start={<Icon name="moon" />} title={t('lounge')} sub={t('lounge.s')} more onPress={() => open('lounge')} /><Row start={<Icon name="eye" />} title={h('title')} more onPress={() => open('guide')} /></Card>
        <View style={{ gap: space.small }}><Say bold>{t('lang')}</Say><Seg label={t('lang')} of={[{ k: 'en', label: t('lang.en') }, { k: 'ar', label: t('lang.ar') }]} at={L} onPick={setLang} /></View>
        <Hear />
      </View>
      <Say kind="meta" tone="mut" center>{t('copy', { v: '2.0', date: [date, copy.commit].filter(Boolean).join(' · ') })}</Say>
      <Sheet open={!!at} onClose={shut} title={title} foot={now === 'guide' ? tour.foot : undefined}>
        {now === 'guide' ? tour.body : now === 'me' ? <MeForm act={t('save')} onDone={shut} /> : now === 'in' ? <SignIn onDone={look => look ? open('look') : shut()} /> : now === 'look' ? <><Say tone="mut">{t('look.b')}</Say><MeForm look act={t('save')} onDone={shut} /></> : now === 'lounge' ? <LoungePicker />
          : now === 'send' ? <Send /> : <><Say tone="mut">{t('out.b')}</Say><Btn onPress={shut}>{t('goback')}</Btn><Btn kind="danger" onPress={() => { c.signOut(); shut(); toast(t('outed')); }}>{t('out')}</Btn></>}
      </Sheet>
    </Screen>
  );
}

/** The family's key as a link, for a phone that doesn't have it. */
function Send() {
  const { t } = useT(words), c = useCloud(), text = t('send.msg', { link: `${SITE}#family-${c.fam}` }), copy = () => Clipboard.setStringAsync(text).then(() => toast(t('send.copied'), 'tick'));
  return <><Say tone="mut">{t('send.b')}</Say><Btn icon="chat" onPress={() => Linking.openURL('https://wa.me/?text=' + encodeURIComponent(text)).catch(copy)}>{t('send.wa')}</Btn><Btn kind="quiet" icon="copy" onPress={copy}>{t('send.copy')}</Btn></>;
}
