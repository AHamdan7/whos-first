import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { before, stillIn } from '../net/before';
import { keepSent, theirs, type Quiz } from '../net/quizbox';
import { playable, unpack } from '../rules/quizfile.js';
import { Btn, Card, Link, Mark, Say, Screen, space, useTheme } from '../ui';
import { useT } from '../words';
import * as words from './writer.words';
import { useScreen } from './useScreen';

/** Someone's quiz, in a link that was sent. It says whose and how long, and never what's in it. */
export function QuizIn() {
  const { ask, home, go } = useScreen(), { t } = useT(words), { color: c } = useTheme(), fun = ask?.how === 'quiz' && ask.fun, data = ask?.how === 'quiz' ? ask.data : '', [z, setZ] = useState<Quiz | 'bad' | null>(null), [kept, keep] = useState(false), host = !!before()?.host && stillIn();
  useEffect(() => { let on = true; setZ(null); keep(false); Promise.resolve().then(() => unpack(data)).then(x => playable(x) as Quiz | null).catch(() => null).then(x => { if (on) setZ(x ?? 'bad'); }); return () => { on = false; }; }, [data]);
  if (!z) return <Screen glow onBack={home}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid }}><Say tone="mut">{t('in.load')}</Say><ActivityIndicator color={c.acc} /></View></Screen>;
  if (z === 'bad') return <Screen glow onBack={home} foot={<Btn onPress={home}>{t('ok')}</Btn>}><Middle><Say kind="h1" center>{t('in.bad')}</Say><Say tone="mut" center>{t('in.badb')}</Say></Middle></Screen>;
  const old = theirs(fun), takes = !kept && old && old.t !== z.t, name = z.name.trim();
  return (
    <Screen glow onBack={home} foot={kept ? <><Btn onPress={() => go('inside', { how: host ? 'back' : 'start' })}>{t(host ? 'in.back' : 'in.host')}</Btn><Link center tone="mut" onPress={home}>{t('in.done')}</Link></> : <Btn icon="tick" onPress={() => { keepSent(z, fun); keep(true); }}>{t('in.keep')}</Btn>}>
      <Middle>
        <Mark size={72} c={c} />
        <Say kind="h1" center accessibilityLiveRegion="polite">{kept ? t('in.ok') : name ? t(fun ? 'in.v' : 'in.q', { name }) : t(fun ? 'in.v0' : 'in.q0')}</Say>
        <Card><Say kind="h2" center>{t('n', { n: z.list.length })}</Say><Say tone="mut" center>{t(kept ? fun ? 'in.okv' : 'in.okq' : 'in.b')}</Say></Card>
        {takes ? <Say tone="mut" center>{old.name.trim() ? t('in.over', { name: old.name }) : t('in.over0')}</Say> : null}
      </Middle>
    </Screen>
  );
}
const Middle = ({ children }: { children: React.ReactNode }) => <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.group, paddingBottom: 40 }}>{children}</View>;
