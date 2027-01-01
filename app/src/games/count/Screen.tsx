import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { digits } from '../../rules/util.js';
import { Btn, Face, feel, Field, grouped, Link, Now, Peek, Say, space } from '../../ui';
import { Arrive, Count, Keys } from '../../ui/moves';
import { useT } from '../../words';
import { both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import * as words from './words';

const num = (s: string) => digits(s).replace(/\D/g, '').slice(0, 5);
export function CountUs(p: GameProps) {
  const { g } = p; return g.step === 'reveal' ? <Total {...p} /> : <Ask {...p} />;
}

function Ask({ g, S, me, role, act }: GameProps) {
  const { t } = useT(words), { waiting, line } = useWho(S, me), [n, setN] = useState(''), [shy, setShy] = useState(false), [guess, setGuess] = useState(''), done = g.got.includes(me), play = role === 'player' && !done, ok = guess !== '' && (shy || n !== '');
  const send = () => { feel('good'); act({ n: shy ? null : Math.min(+n, g.max), g: +guess }); };
  return (
    <>
      {play ? <Now state="do">{t('now.ask')}</Now> : role === 'watcher' ? <Now state="watch">{t('now.watch')}</Now> : <Now state="wait" who={waiting}>{line}</Now>}
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: space.group, paddingTop: space.small, paddingBottom: space.mid }}>
        <Peek kind="ask" {...both(g.q)} />
        {play && <>
          <View style={{ gap: 2 }}>{!!g.home && !shy && <Say kind="meta" tone="mut">{t('home')}</Say>}{!shy && <Field code label={t('yours')} value={n} onChangeText={x => setN(num(x))} maxLength={5} placeholder="0" />}<Link onPress={() => setShy(!shy)}>{t(shy ? 'unskip' : 'skip')}</Link></View>
          <Field code label={t('all')} value={guess} onChangeText={x => setGuess(num(x))} maxLength={6} placeholder="?" onSubmitEditing={() => ok && send()} />
        </>}
        {done && guess !== '' && <Say kind="h2" tone="mut">{t('sent', { n: grouped(+guess) })}</Say>}
      </ScrollView>
      {play && <Btn big off={!ok} onPress={send}>{t('send')}</Btn>}
    </>
  );
}

function Total({ g, S, me }: GameProps) {
  const { t } = useT(words), who = (id: string) => S.players.find(p => p.id === id), best = (g.best as { id: string; g: number }[]).filter(b => who(b.id)), mine = best.some(b => b.id === me), ms = 500 + g.nums.length * 130;
  return (
    <>
      {mine ? <Now state="do">{t('now.best')}</Now> : <Now state="wait">{best.length === 1 ? t('now.they', { name: who(best[0].id)!.name }) : t(best.length ? 'now.tie' : 'now.none')}</Now>}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: space.group, paddingTop: space.small, paddingBottom: space.mid }}>
        <Peek kind="h2" {...both(g.q)} />
        <View style={{ alignItems: 'center', gap: space.small }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.gap }}><Arrive gap={90}>{g.nums.map((x: number, i: number) => <Say key={i} kind="h3" num tone="mut">{grouped(x)}</Say>)}</Arrive></View>
          <Say kind="meta" tone="mut">{t('total')}</Say><Count kind="hero" n={g.total} from={0} ms={ms} />
        </View>
        {best.length ? <Keys frames={[{ y: 18, opacity: 0 }, {}]} ms={400} delay={ms + 200}><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.group }}>
          {best.slice(0, 4).map(b => <View key={b.id} style={{ alignItems: 'center', gap: space.small, maxWidth: 140 }}><Face p={who(b.id)!} size={best.length > 2 ? 60 : 84} ring="ring" /><Say kind="h3" center lines={1}>{who(b.id)!.name}</Say><Say tone="mut" num center>{t('guess', { n: grouped(b.g) })}</Say></View>)}
        </View></Keys> : <Say center tone="mut">{t('nobody')}</Say>}
      </ScrollView>
    </>
  );
}
