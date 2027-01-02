import { useState } from 'react';
import { View } from 'react-native';
import { gameName } from '../../games/names';
import type { Saved } from '../../net/cloud';
import type { Group } from '../../net/groups';
import { useVault, type Safe } from '../../net/vault';
import { Card, Face, grouped, Icon, Link, Row, Say, space, toast, type IconName } from '../../ui';
import { useT } from '../../words';
import type { Look } from './Charts';
import type { Evening } from './sums';
import * as words from './words';

/** A day, as people say it: "Friday 12 December". */
export const dayOf = (L: string) => (t: number) => new Date(t).toLocaleDateString(L === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const and = (L: string, l: string[]) => l.join(L === 'ar' ? '، ' : ', ');

/** Every evening so far, the newest first. Tap one to see its games. */
export function Past({ of, face, from, open }: { of: Evening[]; face: Look; /** Whose it was, where that isn't clear. */ from?(e: Evening): string | undefined; open(e: Evening): void }) {
  const { t, L } = useT(words), [all, setAll] = useState(false), list = [...of].reverse(), shown = list.slice(0, all ? 60 : 5), day = dayOf(L);
  return (
    <View style={{ gap: space.gap }}><Say kind="h2">{t('past')}</Say>
      <Card rows>{shown.map(e => { const w = e.won[0], alone = e.of.length < 2; return <Row key={e.id} start={w && !alone ? <Face p={face(w.n, w.av)} size={40} badge="crown" /> : <View style={{ width: 40, alignItems: 'center' }}><Icon name="moon" tone="acc" /></View>} title={day(e.t)} sub={[from?.(e), alone ? t('n.pts', { n: e.pts }) : !w ? t('fun') : e.won.length > 1 ? t('tie', { names: and(L, e.won.map(l => l.n)) }) : t('won', { name: w.n }), from ? '' : t('n.games', { n: e.games.length })].filter(Boolean).join(' · ')} more onPress={() => open(e)} />; })}</Card>
      {list.length > shown.length && !all && <Link center onPress={() => setAll(true)}>{t('more')}</Link>}
    </View>
  );
}
/** One evening: its first three, and who won each game. */
export function Night({ e, face }: { e: Evening; face: Look }) {
  const { t, L } = useT(words), three = e.of.filter(l => l.pts > 0).slice(0, e.of.length > 3 ? 3 : Math.max(1, e.of.length - 1)), won = (g: Saved) => g.p.filter(p => p.w).map(p => p.n);
  return (
    <View style={{ gap: space.group }}>
      {three.length > 0 && e.of.length > 1 && <View style={{ gap: space.gap }}>
        <Card rows>{three.map(l => <Row key={l.k} start={<Face p={face(l.n, l.av)} size={40} badge={l.pts === e.of[0].pts ? 'crown' : undefined} />} title={l.n} sub={l.wins ? t('n.wins', { n: l.wins }) : undefined} end={<Say kind="h3" num>{grouped(l.pts)}</Say>} />)}</Card></View>}
      <View style={{ gap: space.gap }}><Say kind="h3">{t('games')}</Say>
        <Card rows>{[...e.games].sort((a, b) => a.t - b.t).map(g => { const w = won(g); return <Row key={g.id} title={gameName(g.game, L)} sub={w.length > 1 ? t('tie', { names: and(L, w) }) : w.length ? t('g.won', { name: w[0] }) : g.cap ? t('no.won') : t('fun')} end={w.length ? <Face p={face(w[0], g.p.find(p => p.n === w[0])?.av)} size={32} /> : undefined} />; })}</Card></View>
    </View>
  );
}

const SIGNS: Record<Safe, IconName> = { safe: 'tick', wait: 'clock', sign: 'lock', pin: 'lock', phones: 'people' };
/** Whether any of this could get lost, in a few words, and what to do about it. */
export function Kept({ g, sign }: { g?: Group | null; sign(): void }) {
  const { t } = useT(words), v = useVault(), [busy, setBusy] = useState(false), at = v.state(g), act = at === 'sign' || at === 'pin';
  const look = async () => { setBusy(true); await v.sync(true); setBusy(false); toast(t(v.off ? 'nolook' : 'looked'), v.off ? 'warn' : 'tick'); };
  return (
    <View style={{ gap: space.small }}>
      <Card rows><Row start={<Icon name={SIGNS[at]} tone="acc" />} title={t(at)} sub={t(`${at}.b`)} more={act} onPress={act ? sign : undefined} /></Card>
      {v.off && <Say kind="meta" tone="mut" center>{t('nolook')}</Say>}
      {at !== 'phones' || g ? <Link center tone="mut" icon="again" onPress={busy ? undefined : look}>{t('look')}</Link> : null}
    </View>
  );
}
