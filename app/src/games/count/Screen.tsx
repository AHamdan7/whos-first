import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { digits } from '../../rules/util.js';
import { Btn, Face, feel, Field, grouped, Link, Now, Peek, Say, space } from '../../ui';
import { Arrive, Count, Keys } from '../../ui/moves';
import { Answered, Page, Question } from '../../ui/quiz';
import { useT } from '../../words';
import { both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import * as words from './words';

const num = (s: string) => digits(s).replace(/\D/g, '').slice(0, 5);
export function CountUs(p: GameProps) {
  const { g } = p; return g.step === 'reveal' ? <Total {...p} /> : <Ask {...p} />;
}

function Ask({ g, S, me, role, act, mine }: GameProps) {
  const { t } = useT(words), { line, who } = useWho(S, me), sent = mine as { n: number | null; g: number | null } | null, many = S.players.filter(p => p.on && !g.sit.includes(p.id)).length, [n, setN] = useState(''), [shy, setShy] = useState(false), [guess, setGuess] = useState(''), [at, setAt] = useState<0 | 1>(0), done = g.got.includes(me), play = role === 'player' && !done, ok = guess !== '' && (shy || n !== ''), over = n !== '' && +n > g.max, go = () => { feel('tap'); setAt(1); };
  const send = () => { feel('good'); act({ n: shy ? null : Math.min(+n, g.max), g: +guess }); };
  return (
    <>
      {play ? <Now state="do">{t(at ? 'now.all' : 'now.ask')}</Now> : role === 'watcher' ? <Now state="watch">{t('now.watch')}</Now> : <Now state="wait">{line}</Now>}
      <Page fit={`${g.round}${done ? 'd' : at}`}>{() => <>
        <Question q={both(g.q)} />
        {play && <>
          {at === 0 && <View style={{ gap: 2 }}><Field key="n" code label={t('yours')} value={n} onChangeText={x => setN(num(x))} maxLength={5} placeholder="0" autoFocus={!!n} bad={over ? t('most', { n: grouped(g.max) }) : undefined} onSubmitEditing={() => n !== '' && !over && go()} />{!!g.home && <Say kind="meta" tone="mut">{t('home')}</Say>}<Link onPress={() => { setShy(true); setN(''); go(); }}>{t('skip')}</Link></View>}
          {at === 1 && <View style={{ gap: 2 }}><Field key="g" code label={t('all')} value={guess} onChangeText={x => setGuess(num(x))} maxLength={6} placeholder="?" autoFocus onSubmitEditing={() => ok && send()} /><View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.gap }}>{!shy && <Say tone="mut" num>{t('mine', { n: grouped(+n) })}</Say>}<Link onPress={() => { setShy(false); setAt(0); }}>{t(shy ? 'unskip' : 'change')}</Link></View></View>}
        </>}
        {done && sent && <View style={{ gap: space.mid }}>{sent.n !== null && <Sent label={t('yours')} n={sent.n} />}{sent.g !== null && <Sent label={t('all')} n={sent.g} />}</View>}
      </>}</Page>
      {play ? at ? <Btn key="send" big off={!ok} onPress={send}>{t('send')}</Btn> : <Btn key="next" big off={n === '' || over} onPress={go}>{t('then')}</Btn> : <Answered of={(g.got as string[]).map(who).filter(p => !!p)} all={many} />}
    </>
  );
}
/** What I said, still there to look at while the others think. */
const Sent = ({ label, n }: { label: string; n: number }) => <View style={{ gap: 2 }}><Say bold tone="mut">{label}</Say><Say kind="hero" num>{grouped(n)}</Say></View>;

function Total({ g, S, me }: GameProps) {
  const { t } = useT(words), who = (id: string) => S.players.find(p => p.id === id), best = (g.best as { id: string; g: number }[]).filter(b => who(b.id)), mine = best.some(b => b.id === me), ms = 500 + g.nums.length * 130;
  return (
    <>
      {mine ? <Now state="tell">{t('now.best')}</Now> : <Now state="tell">{best.length === 1 ? t('now.they', { name: who(best[0].id)!.name }) : t(best.length ? 'now.tie' : 'now.none')}</Now>}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: space.group, paddingTop: space.small, paddingBottom: space.mid }}>
        <Peek kind="h2" {...both(g.q)} />
        <View style={{ alignItems: 'center', gap: space.small }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.gap }}><Arrive gap={90}>{g.nums.map((x: number, i: number) => <Say key={i} kind="h2" num>{grouped(x)}</Say>)}</Arrive></View>
          <Say kind="meta" tone="mut">{t('total')}</Say><Count kind="hero" n={g.total} from={0} ms={ms} />
        </View>
        {best.length ? <Keys frames={[{ y: 18, opacity: 0 }, {}]} ms={400} delay={ms + 200}><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.group }}>
          {best.slice(0, 4).map(b => <View key={b.id} style={{ alignItems: 'center', gap: space.small, maxWidth: 140 }}><Face p={who(b.id)!} size={best.length > 2 ? 60 : 84} ring="ring" /><Say kind="h3" center lines={1}>{who(b.id)!.name}</Say><Say tone="mut" num center>{t('guess', { n: grouped(b.g) })}</Say></View>)}
        </View></Keys> : <Say center tone="mut">{t('nobody')}</Say>}
      </ScrollView>
    </>
  );
}
