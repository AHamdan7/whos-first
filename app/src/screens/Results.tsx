import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { factsOf, gameOf, SHELF, suggest } from '../games';
import { one } from '../games/say';
import type { Game } from '../games/types';
import { useSession } from '../net';
import type { Player } from '../net/types';
import { Board, Btn, Face, feel, Link, Now, Round, Say, Screen, Seg, size, space } from '../ui';
import { HousesTonight } from './GroupBits';
import { Burst, Keys } from '../ui/moves';
import { useT } from '../words';
import * as words from './play.words';
import { Floating, ReactBtn } from './Reactions';
import { RoomLine } from './RoomLine';
import type { Open } from './RoomSheets';
import { kept, One, Tile } from './Shelf';

/** After a game: who won, in five seconds or less. Then the night so far, and for the master what to play next. */
export function Results({ open, shelf, back }: { open(at: Open): void; shelf(): void; /** I was only trying out my own quiz. */ back?(): void }) {
  const s = useSession(), S = s.S!, L0 = S.last, { t, L } = useT(words), { width } = useWindowDimensions(), [tab, setTab] = useState<'this' | 'night'>('this'), [pick, setPick] = useState<Game | null>(null), [show, setShow] = useState(false), host = s.master?.name ?? '';
  const win = S.players.filter(p => L0?.win.includes(p.id)), mine = !!L0?.win.includes(s.me), gain = (L0?.gain ?? {}) as Record<string, number>, any = Object.keys(gain).length > 0, nights = S.night.length > 1 && S.players.some(p => p.pts > 0), here = S.players.filter(p => p.on).length, solo = SHELF.length < 2, next = s.isMaster && !back && !solo ? suggest(S) : [], wide = (Math.min(width, size.page) - 2 * space.side - 2 * space.gap) / 3;
  const last = gameOf(L0?.id), { t: n } = useT(last?.words), fun = !!last && !factsOf(last.id).cap;
  useEffect(() => { if (mine) feel('win'); }, [S.night.length]);
  useEffect(() => setTab('this'), [S.night.length]);      // the list under "Yara wins!" is always that game, until someone asks for the night
  const at = nights ? tab : 'this', title = mine && win.length === 1 ? t('won.you') : L0?.side?.length === 1 ? t('won.side', { name: one(L0.side[0], L) }) : win.length === 1 ? t('won', { name: win[0].name }) : win.length ? t('won.many') : L0?.pc ? t('won.pc') : t(fun ? 'won.fun' : 'won.none');
  const list = at === 'this' ? S.players.filter(p => L0?.in?.includes(p.id) || gain[p.id]).map(p => ({ p, pts: gain[p.id] ?? 0 })) : S.players.map(p => ({ p, pts: p.pts }));
  return (
    <>
      <Screen glow foot={back ? <Btn onPress={back}>{t('try.back')}</Btn> : s.isMaster ? <><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.small }}>{last && here >= factsOf(last.id).min && !last.not?.(S) && last.id !== 'family' && last.id !== 'votes' && <View style={{ flexGrow: 1 }}><Btn kind={solo ? 'main' : 'quiet'} onPress={() => s.room.ask(last.id, kept(last))}>{t('replay')}</Btn></View>}{!solo && <View style={{ flexGrow: 1 }}><Btn onPress={shelf}>{t('more.g')}</Btn></View>}</View><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}><Link tone="mut" onPress={() => s.room.lobby()}>{t('lobby')}</Link><Link tone="mut" onPress={() => open('finish')}>{t('finish')}</Link></View></> : solo ? undefined : <Btn kind="quiet" icon="heart" onPress={shelf}>{S.wish[s.me] && gameOf(S.wish[s.me]) ? t('wished', { name: word(S.wish[s.me], L) }) : t('wish')}</Btn>}>
        <View style={{ gap: space.gap }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small, zIndex: 10 }}><Say kind="h3" tone="mut" style={{ flex: 1 }} lines={1} most={1.1}>{last ? n('name' as never) : ''}</Say>{S.players.length > 1 && <ReactBtn />}<Round icon="more" label={t('menu')} onPress={() => open('menu')} /></View>
          <RoomLine />{back ? <Now state="do">{t('now.tried')}</Now> : s.isMaster ? <Now state="do">{t(solo ? 'now.solo' : 'now.choose')}</Now> : <Now state="wait">{t(solo ? 'now.solow' : 'now.pick', { name: host })}</Now>}
        </View>
        <Winners of={win} title={title} cheer={mine} all={any ? undefined : S.players.filter(p => L0?.in?.includes(p.id))} />
        {any && <View style={{ gap: space.gap }}>{nights && <Seg label={t('night')} of={[{ k: 'this', label: t('this') }, { k: 'night', label: t('night') }]} at={at} onPick={k => setTab(k)} />}<Board key={at} of={list} me={s.me} climb={at === 'this'} plus={at === 'this'} />{at === 'this' && win.length > 0 && <Say kind="meta" tone="mut" center>{t('worth', { n: Math.max(...Object.values(gain)) })}</Say>}</View>}
        <HousesTonight />
        {last?.Lobby && !any && <last.Lobby />}
        {last?.After && <last.After />}
        {next.length > 0 && <View style={{ gap: space.gap }}><Say kind="h2">{t('next.t')}</Say><View style={{ flexDirection: 'row', gap: space.gap }}>{next.map(g => <Tile key={g.id} small g={g} wide={wide} here={here} onPress={() => { setPick(g); setShow(true); }} />)}</View></View>}
        {pick && <One g={pick} open={show} here={here} shut={() => setShow(false)} />}
      </Screen>
      <Floating />
    </>
  );
}
const word = (id: string, L: 'en' | 'ar') => String(gameOf(id)!.words[L].name);

/** The faces that won, larger the fewer they are. */
function Winners({ of, title, all, cheer }: { of: Player[]; title: string; /** I'm one of them: more of a party. */ cheer: boolean; /** No points for anyone: everyone who played, and it has the page to itself. */ all?: Player[] }) {
  const { width } = useWindowDimensions(), d = of.length > 4 ? 48 : of.length > 2 ? 60 : of.length > 1 ? 76 : 88;
  return (
    <View style={{ alignItems: 'center', gap: space.gap, ...all && { flexGrow: 1, justifyContent: 'center' } }}>
      {!of.length && all && all.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.gap, maxWidth: 320 }}>{all.slice(0, 12).map(p => <Face key={p.id} p={p} size={52} />)}</View>}
      {of.length > 0 && <Keys frames={[{ scale: .7, opacity: 0 }, { at: .6, scale: 1.05 }, {}]} ms={520} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.gap, alignItems: 'center' }}>{of.slice(0, 8).map(p => <Face key={p.id} p={p} size={d} ring="ring" badge={of.length === 1 ? 'crown' : undefined} />)}<View style={{ position: 'absolute', left: '50%', top: '50%' }}><Burst far={Math.min(width / 2 - 28, cheer ? 230 : 150)} n={cheer ? 44 : 24} ms={cheer ? 2600 : 1600} /></View></Keys>}
      <Say kind="h1" center accessibilityLiveRegion="polite">{title}</Say>
    </View>
  );
}
