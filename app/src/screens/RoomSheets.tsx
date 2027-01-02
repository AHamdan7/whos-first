import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { gameOf, nameOf, wayOf } from '../games';
import { useSession } from '../net';
import type { RoomState } from '../net/types';
import { me, setMe } from '../net/me';
import { teamList } from '../rules/teams.js';
import { Btn, Card, Chip, Chips, Face, Field, Hear, Icon, LoungePicker, Row, Say, Seg, Sheet, space, Stepper, toast, Toggle } from '../ui';
import { setLang, useT } from '../words';
import { useGuide } from './guide/Guide';
import * as guide from './guide/words';
import { Invite } from './LobbyInvite';
import { LobbyTeams } from './LobbyTeams';
import { MeForm } from './MeForm';
import { SignIn } from './SignIn';
import * as play from './play.words';
import * as words from './room.words';
import { How } from './Shelf';

/** What's open over the room: one at a time. `{ who }` is about one person. */
export type Open = 'menu' | 'invite' | 'teams' | 'people' | 'me' | 'lounge' | 'leave' | 'how' | 'stop' | 'finish' | 'fresh' | 'save' | 'guide' | { who: string } | null;
type Props = { at: Open; open(at: Open): void; /** Out of the room, and home. */ out(): void };

/** A group has houses in place of teams. */
const names = (S: RoomState) => S.grp ? ['teams.h', 'p.teamh'] as const : ['teams', 'p.team'] as const;
type Pace = 'calm' | 'normal' | 'quick';
export function RoomSheets({ at, open, out }: Props) {
  const { t } = useT(words), { t: p } = useT(play), s = useSession(), [last, setLast] = useState<Open>(at), now = at ?? last, shut = () => open(null), S = s.S!, game = gameOf(nameOf(S)), who = typeof now === 'object' && now ? S.players.find(p => p.id === now.who) : null;
  useEffect(() => { if (at) setLast(at); }, [at]);          // what was there stays while it slides away
  useEffect(() => { if (S.phase === 'game' && at === 'guide') shut(); }, [S.phase]);       // a game asks "are you in?" underneath
  const was = useRef(S.host); useEffect(() => { if (was.current !== S.host && S.host !== s.me && s.master) toast(t('crowned', { name: s.master.name }), 'crown'); was.current = S.host; }, [S.host]);
  const mine = S.players.find(p => p.id === s.me), as = mine?.named && s.mode === 'guest' ? mine.name : ''; useEffect(() => { if (!as) return; if (as !== me().name) toast(t('renamed', { name: as }), 'edit'); setMe({ name: as }); s.update(me()); }, [as]);       // the host put my name right
  const tour = useGuide(at === 'guide', shut), title = now === 'guide' ? tour.title : now === 'menu' ? t('menu.t') : now === 'invite' ? t('inv.t') : now === 'teams' ? t(names(S)[0]) : now === 'people' ? t('people') : now === 'me' ? t('me.t') : now === 'lounge' ? t('lounge') : now === 'leave' ? t('lv.t') : now === 'how' ? p('how') : now === 'stop' ? p('stop.t') : now === 'finish' ? p('finish.t') : now === 'fresh' ? p('fresh') : now === 'save' ? t('save.t') : who?.name ?? t('people');
  return (
    <Sheet open={!!at} onClose={shut} title={title} foot={now === 'guide' ? tour.foot : undefined}>
      {now === 'guide' ? tour.body : now === 'menu' ? <Menu open={open} /> : now === 'invite' ? <Invite code={s.code} link={s.link} /> : now === 'teams' ? <LobbyTeams done={shut} /> : now === 'people' ? <People open={open} /> : now === 'lounge' ? <LoungePicker />
        : now === 'me' ? <MeForm act={t('save')} here={S.players} onDone={() => { s.update(me()); shut(); }} /> : now === 'leave' ? <Leave shut={shut} out={out} /> : now === 'save' ? <SignIn onDone={look => look ? open('me') : shut()} /> : now === 'how' ? game && <How g={game} way={S.g?.way ?? wayOf(game.id, S.g?.cfg)} /> : now === 'stop' ? <Sure text={p('stop.b')} yes={p('stop')} no={p('stop.no')} shut={shut} go={() => s.room?.finishGame()} /> : now === 'finish' ? <Sure calm text={p('finish.b')} yes={p('finish.go')} no={p('not')} shut={shut} go={() => s.room?.finish()} /> : now === 'fresh' ? <Sure text={p('fresh.b')} yes={p('fresh')} no={p('not')} shut={shut} go={() => s.room?.again()} /> : who ? <One id={who.id} open={open} /> : null}
    </Sheet>
  );
}

function Menu({ open }: { open(at: Open): void }) {
  const { t, L } = useT(words), s = useSession(), S = s.S!, [TEAMS, TEAM] = names(S), room = s.room, mine = S.players.find(p => p.id === s.me), teams = S.teams ? S.teams.map(p => p.c).join(', ') : t('off'), set = (f: () => void) => { f(); room?.touch(); }, demo = s.mode === 'demo';
  const g = S.g, going = g && g.step !== 'who' && g.step !== 'intro', { t: p } = useT(play), { t: h } = useT(guide), act = (f: () => void) => () => { f(); open(null); };
  return (
    <>
      {g && <Card rows>
        <Row start={<Icon name="eye" />} title={p('how')} more onPress={() => open('how')} />
        {room && going && <Row start={<Icon name={g.paused ? 'play' : 'pause'} />} title={p(g.paused ? 'resume' : 'pause')} onPress={act(() => room.pause())} />}
        {room && going && g.timed && <Row start={<Icon name="clock" />} title={p('more')} onPress={act(() => room.more())} />}
        {room && going && <Row start={<Icon name="ahead" />} title={p('skip')} onPress={act(() => room.skip())} />}
        {room && (going ? <Row start={<Icon name="x" />} title={p('stop')} more onPress={() => open('stop')} /> : <Row start={<Icon name="x" />} title={p('stop')} onPress={act(() => room.cancel())} />)}
      </Card>}
      <Card rows>
        {mine && <Row start={<Face p={mine} size={40} />} title={t('me.t')} sub={mine.name} more onPress={() => open('me')} />}
        {s.code ? <Row start={<Icon name="share" />} title={t('inv.t')} more onPress={() => open('invite')} /> : null}
        {room && !demo && <Row start={<Icon name="people" />} title={t('people')} sub={t('here', { n: S.players.filter(p => p.on).length })} more onPress={() => open('people')} />}
        {room && !demo && <Row start={<Icon name="flag" />} title={t(TEAMS)} sub={teams} more onPress={() => open('teams')} />}
        {!room && S.teams ? <Row start={<Icon name="flag" />} title={t(TEAM)} sub={teamList(S.teams).find((x: any) => x.id === mine?.team)?.name} more onPress={() => open({ who: s.me })} /> : null}
        {!room && S.owner === s.me && <Row start={<Icon name="crown" />} title={t('takeback')} sub={t('takeback.s', { name: s.master?.name ?? '' })} onPress={() => { s.askCrown(); open(null); }} />}
      </Card>
      {room && <View style={{ gap: space.small }}><Say bold>{t('pace')}</Say><Seg<Pace> label={t('pace')} of={(['calm', 'normal', 'quick'] as const).map(k => ({ k, label: t(`pace.${k}`) }))} at={room.pace as Pace} onPick={k => set(() => { room.pace = k; })} /></View>}
      {room && !demo && <Card rows>
        <Toggle title={t('lock')} sub={t('lock.s')} on={room.lock} onChange={v => set(() => { room.lock = v; })} />
        <Toggle title={t('test')} sub={t('test.s')} on={room.test} onChange={v => set(() => { room.test = room.trying = v; })} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.small, paddingStart: 18, paddingEnd: 10, paddingVertical: 10 }}><View style={{ flexGrow: 1, flexBasis: 130 }}><Say kind="h3">{t('bots')}</Say><Say kind="meta" tone="mut">{t('bots.s')}</Say></View><Stepper n={s.bots.length} max={Math.min(9, 15 - S.players.length + s.bots.length)} less={`${t('fewer')}, ${t('bots')}`} plus={`${t('another')}, ${t('bots')}`} onChange={n => s.pretend(n)} /></View>
      </Card>}
      <Hear />
      <Card rows><Row start={<Icon name="moon" />} title={t('lounge')} sub={t('lounge.s')} more onPress={() => open('lounge')} />{g ? null : <Row start={<Icon name="eye" />} title={h('title')} more onPress={() => open('guide')} />}{demo ? null : <Row start={<Icon name={s.status === 'on' ? 'link' : 'warn'} />} title={t(`net.${s.status}`)} sub={s.lines.up ? t('net.b', { ...s.lines, s: (Math.max(10, s.lines.ms) / 1000).toFixed(2) }) : undefined} />}</Card>
      <Seg label={t('lang')} of={[{ k: 'en', label: t('lang.en') }, { k: 'ar', label: t('lang.ar') }]} at={L} onPick={setLang} />
      <Btn kind="danger" icon="leave" onPress={() => open('leave')}>{t(room && !demo ? 'end' : 'lv.go')}</Btn>
    </>
  );
}

/** "Are you sure?", with the safe answer first. `calm`: it isn't a loss, so it's the other way round. */
function Sure({ text, yes, no, go, shut, calm }: { text: string; yes: string; no: string; go(): void; shut(): void; calm?: boolean }) {
  const a = <Btn key="a" kind={calm ? 'quiet' : 'main'} onPress={shut}>{no}</Btn>, b = <Btn key="b" kind={calm ? 'main' : 'danger'} onPress={() => { shut(); go(); }}>{yes}</Btn>;
  return <><Say tone="mut">{text}</Say>{calm ? [b, a] : [a, b]}</>;
}

function People({ open }: { open(at: Open): void }) {
  const { t } = useT(words), s = useSession(), S = s.S!, gone = Object.entries((s.room?.gone ?? {}) as Record<string, string>);
  return (
    <>
      <Say tone="mut">{t('p.tap')}</Say>
      <Card rows>{S.players.map(p => <Row key={p.id} start={<Face p={p} size={40} away={!p.on} badge={p.id === S.host ? 'crown' : undefined} />} title={p.name} sub={p.id === S.host ? t('host') : p.on ? undefined : t('away')} more={p.id !== s.me} onPress={p.id === s.me ? undefined : () => open({ who: p.id })} />)}</Card>
      {gone.length > 0 && <View style={{ gap: space.small }}><Say bold>{t('p.gone')}</Say><Card rows>{gone.map(([id, name]) => <Row key={id} title={name} end={<Btn fit kind="quiet" onPress={() => s.room.letBack(id)}>{t('p.back')}</Btn>} />)}</Card></View>}
    </>
  );
}

function One({ id, open }: { id: string; open(at: Open): void }) {
  const { t } = useT(words), s = useSession(), S = s.S!, p = S.players.find(x => x.id === id)!, [, TEAM] = names(S), teams = teamList(S.teams ?? []) as { id: string; name: string }[], boss = s.isMaster && id !== s.me, bot = s.bots.some(b => b.id === id);
  return (
    <>
      <View style={{ alignItems: 'center' }}><Face p={p} size={88} ring away={!p.on} /></View>
      {teams.length > 0 && <View style={{ gap: 4 }}><Say bold>{t(TEAM)}</Say><Chips>{teams.map(x => <Chip key={x.id} on={p.team === x.id} onPress={() => s.room ? s.room.setTeam(id, x.id) : s.act({ team: x.id }, 'team')}>{x.name}</Chip>)}</Chips></View>}
      {boss ? <>{!bot && <Rename key={id} id={id} />}{p.on && !bot && <Card rows><Row start={<Icon name="crown" />} title={t('p.crown', { name: p.name })} sub={t('p.crown.s')} onPress={() => { s.crown(id); open(null); }} /></Card>}
        <Btn kind="danger" onPress={() => { s.kick(id); open(null); }}>{t('p.out', { name: p.name })}</Btn></>
        : <Btn kind="quiet" icon="edit" onPress={() => open('me')}>{t('me.t')}</Btn>}
    </>
  );
}

/** For someone who typed it wrong, or whose name nobody would know. */
function Rename({ id }: { id: string }) {
  const { t } = useT(words), s = useSession(), p = s.S!.players.find(x => x.id === id)!, [name, setName] = useState<string | null>(null), [bad, setBad] = useState<'name.bad' | 'p.clash' | null>(null);
  const save = () => { if (!name?.trim()) return setBad('name.bad'); if (!s.room?.rename(id, name)) return setBad('p.clash'); setName(null); toast(t('p.named', { name: name.trim() }), 'tick'); };
  if (name === null) return <Btn kind="quiet" icon="edit" onPress={() => { setName(p.name); setBad(null); }}>{t('p.name')}</Btn>;
  return <View style={{ gap: space.gap }}><Field label={t('p.name')} hint={t('p.nameb')} bad={bad ? t(bad) : undefined} value={name} onChangeText={v => { setName([...v].slice(0, 16).join('')); setBad(null); }} autoFocus autoCapitalize="words" returnKeyType="done" onSubmitEditing={save} /><Btn onPress={save}>{t('save')}</Btn></View>;
}

function Leave({ shut, out }: { shut(): void; out(): void }) {
  const { t } = useT(words), s = useSession(), room = s.room, go = () => { s.leave(); out(); }, heir = room && s.mode === 'host' ? s.S!.players.find(p => p.id === room.next.find((id: string) => room.on.includes(id))) : null;
  if (!room || s.mode === 'demo') return <><Say tone="mut">{s.mode === 'demo' ? '' : t('lv.b')}</Say><Btn onPress={shut}>{t('stay')}</Btn><Btn kind="danger" onPress={go}>{t('lv.go')}</Btn></>;
  return (
    <>
      <Say tone="mut">{heir ? t('lv.h', { name: heir.name }) : t('lv.solo')}</Say>
      <Btn onPress={shut}>{t('stay')}</Btn>
      {heir && <Btn kind="quiet" onPress={go}>{t('lv.give', { name: heir.name })}</Btn>}
      <Btn kind="danger" onPress={() => { s.end(); s.clear(); out(); }}>{t(heir ? 'lv.end' : 'lv.close')}</Btn>
    </>
  );
}
