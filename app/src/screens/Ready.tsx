import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Game } from '../games/types';
import { useSession } from '../net';
import type { Player } from '../net/types';
import { Btn, Chip, Chips, Ease, Face, feel, Link, Now, nameWide, Press, Say, Screen, shortName, size, space, TopBar } from '../ui';
import { useT } from '../words';
import * as words from './play.words';
import { RoomLine } from './RoomLine';
import { How, said } from './Shelf';

/** Before every game, for everyone: how it goes in three pictures, and are you playing? It starts by itself once all have answered. */
export function Ready({ game, menu, extra }: { game: Game; menu(): void; extra?: React.ReactNode }) {
  const s = useSession(), S = s.S!, g = S.g!, { t } = useT(words), { t: n } = useT(game.words), yes = g.yes as string[], no = g.no as string[], here = S.players.filter(p => p.on || yes.includes(p.id)), inn = yes.includes(s.me), out = no.includes(s.me), asked = !inn && !out, wrote = game.id === 'family' && out && !!S.quiz && (S.quiz.by === s.me), left = here.filter(p => !yes.includes(p.id) && !no.includes(p.id)), need = g.min - yes.length, [how, setHow] = useState(!g.again);
  const say = (v: 0 | 1) => { feel(v ? 'good' : 'pick'); s.act({ in: v }, 'in'); }, soon = !left.length && need <= 0;
  const now = asked ? <Now state="do">{t('now.in')}</Now> : soon ? <Now state="wait">{t('now.start')}</Now> : need > 0 && (!g.timed || !left.length) ? <Now state="wait">{t('now.few', { n: need })}</Now> : inn ? <Now state="wait" who={left}>{t('now.inY', { n: left.length })}</Now> : <Now state="watch">{t(wrote ? 'now.wrote' : 'now.out')}</Now>;
  const change = wrote ? null : <Link center tone="mut" onPress={() => say(inn ? 0 : 1)}>{t(inn ? 'out.after' : 'in.after')}</Link>;
  return (
    <Screen glow foot={asked ? <><Btn big onPress={() => say(1)}>{t('in')}</Btn><Btn kind="quiet" icon="eye" onPress={() => say(0)}>{t('out')}</Btn></> : s.isMaster ? <><Btn off={need > 0} onPress={() => s.room.begin()}>{t('start')}</Btn><View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: space.group }}>{change}<Link tone="mut" onPress={() => s.room.cancel()}>{t('not')}</Link></View></> : change ?? undefined}>
      <View style={{ gap: space.gap }}><TopBar game={n('name')} clock={g.timed ? { end: g.end, dur: g.dur, paused: g.paused, left: g.left } : null} now={s.now} onMenu={menu} extra={extra} /><RoomLine />{now}</View>
      {how ? <How g={game} way={g.way} /> : <View style={{ gap: space.small }}><Say kind="h3">{n(said(game, 'line', g.way))}</Say><Chips><Chip icon="play" onPress={() => setHow(true)}>{t('how')}</Chip></Chips></View>}
      <View style={{ gap: space.mid }}>
        <Group title={t('w.in')} of={here.filter(p => yes.includes(p.id))} max={g.max} k="put" /><Group title={t('w.out')} of={here.filter(p => no.includes(p.id))} k="puto" /><Group title={t('w.ask')} of={left} k="puta" />
        {g.note && <Say bold>{n(g.note)}</Say>}
        {s.isMaster && here.length > 1 && <Say kind="meta" tone="mut">{t('w.tap')}</Say>}
      </View>
    </Screen>
  );
}

function Group({ title, of, k, max = 99 }: { title: string; of: Player[]; k: 'put' | 'puto' | 'puta'; max?: number }) {
  const s = useSession(), { t } = useT(words), { width } = useWindowDimensions(), d = of.length > 8 || width < 350 ? 38 : 44; if (!of.length) return null;
  return (
    <View style={{ gap: space.small }}>
      <Say bold tone="mut">{`${title} \u2066${of.length}\u2069`}</Say>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.small }}>
        {of.map((p, i) => { const name = shortName(p.name, s.S!.players), face = <Ease from={{ scale: .6, opacity: 0 }} to={{ opacity: i >= max ? .5 : 1 }} style={{ width: nameWide(name, size.hurry + 8), alignItems: 'center', gap: 3, paddingVertical: 2 }}><Face p={p} size={d} away={!p.on} ring={p.id === s.me ? 'ring' : undefined} /><Say kind="meta" center lines={1} most={1.1}>{name}</Say></Ease>;
          return s.isMaster ? <Press key={p.id} again label={t(k, { name: p.name })} onPress={() => s.act({ who: p.id, in: k === 'put' ? 0 : 1 })}>{face}</Press> : <View key={p.id}>{face}</View>; })}
      </View>
    </View>
  );
}
