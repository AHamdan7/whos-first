import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Btn, Face, feel, Icon, Link, Now, Say, space, useTheme } from '../../ui';
import { Answered, Answers, Letter, Page, Question, quizWords, Won, Gather } from '../../ui/quiz';
import { useT } from '../../words';
import { both, type Both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import * as words from './words';

/** Two picks on one list: my own answer, then what most people will say. Only the second one scores. */
export function Forecast({ g, S, me, mine, role, act, now, boss }: GameProps) {
  const { t, L } = useT(words), { t: q } = useT(quizWords), { color: c } = useTheme(), { line, who } = useWho(S, me), [my, setMy] = useState<number | null>(null), [them, setThem] = useState<number | null>(null), [part, setPart] = useState<0 | 1>(0), from = useRef<number>(null);
  const play = role === 'player', self = who(me), ask = g.step === 'ask', over = !ask, a = my ?? mine?.me ?? null, b = them ?? mine?.them ?? null, done = a !== null && b !== null, right = over && g.right.includes(me), many = S.players.filter(p => p.on && !g.sit.includes(p.id)).length; if (ask) from.current ??= g.end ? g.end - g.dur : now();
  useEffect(() => { if (over) feel(!play ? 'flip' : right ? 'good' : 'bad'); }, [over]);
  const pick = (i: number) => { const x = part ? a : i, y = part ? i : b; part ? setThem(i) : setMy(i); if (x === null) setPart(0); else if (y === null) setTimeout(() => setPart(1), 380); else act({ me: x, them: y, ms: Math.round(Math.max(0, now() - (from.current ?? now()))) }, 'pick'); };
  const list = ((g.o ?? []) as string[][]).map(([, ...o], i) => ({ label: both(o as Both)[L], lead: <Letter i={i} />, end: play && (a === i || b === i) ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>{a === i && self && <Face p={self} size={26} />}{b === i && <Icon name="people" size={22} tone={ask && (part ? b : a) === i ? 'ctai' : 'ink'} />}</View> : undefined })), here = (ids: string[]) => ids.map(who).filter(p => !!p);
  return (
    <>
      {over ? <Now hush state="tell">{t(!g.top.length ? 'now.none' : right ? 'now.right' : play && done ? 'now.wrong' : 'now.seen')}</Now> : !play ? <Now state="watch">{t('now.watch')}</Now> : done ? <Now state="wait" sub={t('change')}>{line}</Now> : <Now state="do">{t(part ? 'now.them' : 'now.me')}</Now>}
      <Page fit={`${g.round}${over ? 'o' : part}`} arrow={!over}>{() => <>
        <Question q={both(g.q as Both)} />
        {ask && play && <View style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.gap }}>
          {part ? <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Icon name="people" size={21} tone="ctai" /></View> : self ? <Face p={self} size={34} /> : null}
          <Say kind="h3" most={1.3} style={{ flex: 1 }}>{t(part ? 'for.them' : 'for.me')}</Say>{(part || b !== null) && <Link onPress={() => setPart(part ? 0 : 1)}>{t(part ? 'to.me' : 'to.them')}</Link>}</View>}
        <Answers key={ask ? 'a' + part : 'b'} fresh={ask} of={list} at={ask ? part ? b : a : null} onPick={play && ask ? pick : undefined} label={q('answers')} right={over ? g.top : undefined} n={over ? g.n : undefined} bars={over} />
        {over && g.right.length > 0 && <View style={{ gap: space.small, alignItems: 'center' }}><Say bold center>{t('read')}</Say><Gather of={here(g.right)} on="bg" d={40} most={6} delay={1000} /></View>}
      </>}</Page>
      {ask && <Answered of={here(g.got)} all={many} />}
      {over && play && (right || g.pts?.[me]) ? <Won plus={right ? 10 : 0} total={g.pts?.[me] ?? 0} me={self} /> : null}
      {over && boss ? <Btn onPress={() => act({ next: 1 })}>{q(g.round < g.of ? 'next' : 'last')}</Btn> : null}
    </>
  );
}
