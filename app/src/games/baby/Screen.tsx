import { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { Player } from '../../net/types';
import { Face, Faces, feel, Now, Say, space } from '../../ui';
import { Burst, Keys } from '../../ui/moves';
import { Answered, People, Won } from '../../ui/quiz';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Print } from './Print';
import * as words from './words';

/** A photo turns over, and everyone picks who it is. Its owner plays along. */
export function Baby(props: GameProps) {
  const { g, S, me, mine, role, act } = props, { t } = useT(words), { waiting, line, who } = useWho(S, me), [at, setAt] = useState<number | null>(null), play = role === 'player', own = !!mine?.own, said = g.got.includes(me), of = (g.o as string[]).map(id => who(id) ?? { id, name: '…' }) as Player[];
  if (g.step === 'reveal') return <Was {...props} />;
  return (
    <>
      {!play ? <Now state="watch" sub={line}>{t('now.look')}</Now> : said || at !== null ? <Now state="wait" who={waiting.filter(p => p.id !== me)}>{line}</Now> : <Now state="do">{t(own ? 'now.own' : 'now.ask')}</Now>}
      <Print p={g.p} pk={g.pk} />
      {own && <View style={{ gap: 2 }}><Say kind="h3" center>{t('own')}</Say><Say tone="mut" center>{t('own.b')}</Say></View>}
      <People of={of} at={at} label={t('q')} onPick={play && at === null && !said ? i => { setAt(i); act({ c: i }, 'c'); feel('pick'); } : undefined} />
      <Answered of={S.players.filter(p => g.got.includes(p.id))} all={S.players.filter(p => p.on && !g.sit.includes(p.id)).length} />
    </>
  );
}
function Was({ g, S, me, role }: GameProps) {
  const { t } = useT(words), { who } = useWho(S, me), p = who(g.own), right = g.right as string[], mine = right.includes(me);
  useEffect(() => { feel(mine ? 'good' : 'flip'); }, []);
  return (
    <>
      <Now state="watch">{t('now.was')}</Now>
      <Print still p={g.p} pk={g.pk} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{p && <Keys frames={[{ scale: .5, opacity: 0 }, { at: .6, scale: 1.1 }, {}]} ms={460} delay={250}><Face p={p} size={76} ring="ring" /><View style={{ position: 'absolute', left: '50%', top: '50%' }}><Burst far={110} /></View></Keys>}<Say kind="h1" style={{ flexShrink: 1 }}>{g.own === me ? t('you') : t('it', { name: p?.name ?? '…' })}</Say></View>
      <View style={{ minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{right.length > 0 && <Faces of={right.map(who).filter(Boolean) as Player[]} size={34} most={6} />}<Say tone="mut">{right.length ? t('got', { n: right.length }) : t('none')}</Say></View>
      {role === 'player' && (g.plus[me] || g.pts?.[me]) ? <Won plus={g.plus[me] ?? 0} total={g.pts?.[me] ?? 0} me={who(me)} /> : null}
    </>
  );
}
