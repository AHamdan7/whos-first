import { useState } from 'react';
import { View } from 'react-native';
import { useSession } from '../net';
import { placeKey, teamList } from '../rules/teams.js';
import { Btn, Card, Chip, Chips, Face, Field, Link, Row, Say, shortName, space, Stepper, Toggle } from '../ui';
import { useT } from '../words';
import * as words from './room.words';
import { HouseEdit } from './street/HouseEdit';

type Place = { c: string; k: number };
/** A group has its houses. An evening with a code only has teams. */
export const LobbyTeams = (p: { /** Saved: it can close. */ done?(): void }) => useSession().S?.grp ? <HouseEdit {...p} /> : <Teams />;
/** Teams: one for each city or house, each split as needed. Everyone taps their own in the lobby; the master can do it for them here. */
function Teams() {
  const { t, L } = useT(words), s = useSession(), S = s.S!, room = s.room, [text, setText] = useState(''), [who, setWho] = useState<string | null>(null);
  if (!room) return null;
  const places: Place[] = room.places, all = teamList(places) as { id: string; name: string }[], on = room.teamsOn && places.length > 0, set = (l: Place[]) => room.setTeams(true, l), add = () => { if (!placeKey(text)) return; set([...places, { c: text, k: 1 }]); setText(''); };
  const left = S.players.filter(p => !p.team), at = who ?? left[0]?.id ?? null;
  return (
    <View style={{ gap: space.mid }}>
      <Say tone="mut">{t('tm.h')}</Say>
      {places.length > 0 && <Card rows>
        <Toggle title={t('tm.on')} on={on} onChange={v => room.setTeams(v)} />
        {places.map((p, i) => <View key={p.c} style={{ paddingVertical: 6, paddingStart: 18, paddingEnd: 10 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.small }}><View style={{ flexGrow: 1, flexBasis: 90 }}><Say kind="h3">{p.c}</Say><Say kind="meta" tone="mut">{t('tm.n', { n: p.k })}</Say></View>
            <Stepper n={p.k} min={1} max={all.length > 14 ? p.k : 8} less={`${t('fewer')}, ${p.c}`} plus={`${t('another')}, ${p.c}`} onChange={k => set(places.map((x, n) => n === i ? { ...x, k } : x))} /></View>
          <Link tone="mut" onPress={() => set(places.filter((_, n) => n !== i))}>{t('tm.rm', { name: p.c })}</Link></View>)}
      </Card>}
      <View style={{ gap: space.gap }}><Field label={t('tm.add')} placeholder={t('tm.ph')} value={text} onChangeText={x => setText(x.slice(0, 14))} onSubmitEditing={add} returnKeyType="done" /><Btn kind="quiet" icon="plus" off={!placeKey(text) || all.length > 14} onPress={add}>{t('tm.addb')}</Btn></View>
      {on && <View style={{ gap: space.gap }}>
        <Say kind="h2">{t('tm.for')}</Say>
        <Chips>{S.players.map(p => <Chip key={p.id} on={p.id === at} onPress={() => setWho(p.id)}>{p.name}</Chip>)}</Chips>
        {at && <Card rows>{all.map(x => { const here = S.players.filter(p => p.team === x.id); return <Row key={x.id} title={x.name} sub={here.map(p => `\u2068${shortName(p.name, S.players)}\u2069`).join(L === 'ar' ? '، ' : ', ') || undefined} start={here[0] ? <Face p={here[0]} size={32} /> : undefined} end={here.some(p => p.id === at) ? <Say tone="ok" bold>✓</Say> : undefined} onPress={() => { room.setTeam(at, x.id); setWho(null); }} />; })}</Card>}
      </View>}
    </View>
  );
}
