import { useEffect, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSession } from '../net';
import { inBoth, playable } from '../rules/quizfile.js';
import { unready, type Quiz } from '../net/quizbox';
import { Btn, Card, Field, Icon, Link, Press, Say, Screen, Sheet, space, toast, useTheme } from '../ui';
import { closesFirst } from '../ui/back';
import { useT } from '../words';
import * as words from './writer.words';
import { Both } from './WriterBoth';
import { QuestionCard } from './WriterCard';
import { useDraft } from './WriterDraft';
import { All, Gone, Strip } from './WriterList';
import { See } from './WriterSee';
import { Send } from './WriterSend';
import { useScreen } from './useScreen';

type Open = 'all' | 'see' | 'send' | null;
/** The quiz writer as a place of its own: from `#write` or `#votes`, or from somebody's own page. */
export function WriterPage() {
  const { ask, back, go } = useScreen(), fun = ask?.how === 'write' && ask.fun;
  return <Writer key={String(fun)} fun={fun} onBack={back} onTry={() => go('inside', { how: 'try', fun })} />;
}
/** Over the room, for someone who writes or finishes theirs while the others wait. */
export function WriterHere({ fun, close }: { fun: boolean; close(): void }) {
  const s = useSession(), { t } = useT(words), shut = useRef(close); shut.current = close;
  useEffect(() => closesFirst(() => shut.current()), []);
  useEffect(() => { s.writing = true; return () => { s.writing = false; }; }, []);
  return <Writer fun={fun} onBack={close} give={z => { s.giveQuiz(z, fun); toast(t('given'), 'tick'); close(); }} />;
}

/** Writes a quiz, or the family votes: one question at a time, kept with every letter, and shown as it will look. */
function Writer({ fun, onBack, onTry, give }: { fun: boolean; onBack(): void; onTry?(): void; give?(z: Quiz): void }) {
  const w = useDraft(fun), { t } = useT(words), { color: c } = useTheme(), { width, height } = useWindowDimensions(), [at, open] = useState<Open>(null), [last, setLast] = useState<Open>(null), [naming, setNaming] = useState(!w.d.name.trim()), now = at ?? last;
  const two = width >= 860, desk = width >= 1140, q = w.d.list[w.at], z = playable(w.d) as Quiz | null, n = z?.list.length ?? 0, bad = unready(w.d.list) as { i: number; why: 'q' }[], shut = () => open(null);
  useEffect(() => { if (at) setLast(at); }, [at]);
  useEffect(() => { if (w.d.name.trim()) setNaming(false); }, [w.at]);      // not while something is being tapped: the page would move under the finger
  const wrong = bad.length ? t(`p.${bad[0].why}`, { n: bad[0].i + 1 }) : '', say = bad.length > 1 ? t('p.more', { first: wrong, n: bad.length - 1 }) : wrong;
  const see = <See key={q.i} q={w.d.two ? inBoth(q, w.d.tr ?? {}) : q} n={w.at + 1} all={w.d.list.length} />, tries = onTry && <View style={{ gap: 2 }}><Link center icon="play" onPress={n ? () => { shut(); onTry(); } : undefined} tone={n ? 'acc' : 'mut'}>{t(fun ? 'see.tryv' : 'see.try')}</Link><Say kind="meta" tone="mut" center>{t('see.tryb')}</Say></View>;
  const both = n > 0 || w.d.two ? <Both w={w} /> : null;
  const top = (
    <View style={{ gap: space.gap }}>
      {n < 1 && <Say tone="mut">{t(fun ? 'v.in' : 'q.in')}</Say>}
      {naming ? <Field label={t('name')} hint={t('name.h')} value={w.d.name} maxLength={16} autoComplete="name" onChangeText={w.name} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.mid }}>
        {w.safe ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="tick" size={16} tone="ok" /><Say kind="meta">{t('saved')}</Say></View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}><Icon name="warn" size={16} tone="bad" /><Say kind="meta" tone="bad" style={{ flexShrink: 1 }}>{t('unsaved')}</Say></View>}
        {!naming && <Press label={`${t('by', { name: w.d.name.trim() })}. ${t('by.ch')}`} onPress={() => setNaming(true)} look={{ minHeight: 44, minWidth: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Say kind="meta" tone="mut">{t('by', { name: w.d.name.trim() })}</Say><Icon name="edit" size={15} tone="acc" /></Press>}
      </View>
      {w.d.played ? <Card><Say kind="h3">{t('played')}</Say><Say tone="mut">{t('played.b')}</Say><Btn icon="plus" onPress={w.over}>{t('over')}</Btn><Link center onPress={w.carryOn}>{t('keep')}</Link></Card> : w.old ? <Link icon="again" onPress={w.back}>{t('old')}</Link> : null}
      {!desk && <Strip w={w} all={() => open('all')} />}
      <Gone w={w} />
    </View>);
  const tall = !!give && width < 420, foot = (
    <View style={tall ? { gap: space.small } : { flexDirection: 'row', alignItems: 'center', gap: space.gap }}>
      <Press still off={!bad.length} label={`${n ? t('n', { n }) : t('n.0')}. ${say}`} onPress={() => w.go(bad[0].i)} style={tall ? undefined : { flex: 1 }}><View style={{ gap: 2, minHeight: 44, justifyContent: 'center' }}><Say kind="h3">{n ? t('n', { n }) : t('n.0')}</Say>{say ? <Say kind="meta" tone="bad" lines={2}>{say}</Say> : n < 10 && !fun ? <Say kind="meta" tone="mut" lines={2}>{t('n.0b')}</Say> : null}</View></Press>
      <Btn fit={!tall} icon={give ? 'tick' : 'share'} off={!n} onPress={() => give && z && w.d.name.trim() ? give(z) : give ? setNaming(true) : open('send')}>{t(give ? 'give' : 'send')}</Btn>
    </View>);
  const frame = (
    <View style={{ width: 384, gap: space.gap }}>
      <Say kind="h3" center>{t('see.t')}</Say>
      <View style={{ borderRadius: 40, borderWidth: 9, borderColor: c.surf2, backgroundColor: c.bg, overflow: 'hidden', height: Math.max(460, Math.min(720, height - 250)) }}><ScrollView contentContainerStyle={{ padding: space.mid, paddingTop: 22 }}>{see}</ScrollView></View>
      {tries}
    </View>);
  return (
    <Screen glow most={desk ? 1180 : two ? 900 : undefined} title={t(fun ? 'v.t' : 'q.t')} onBack={onBack} foot={foot}>
      {two ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.group }}>{desk && <View style={{ width: 280 }}><All w={w} /></View>}<View style={{ flex: 1, gap: space.mid }}>{top}<QuestionCard w={w} fun={fun} desk />{both}</View>{frame}</View>
        : <>{top}<QuestionCard w={w} fun={fun} desk={false} />{both}<Btn kind="quiet" icon="eye" onPress={() => open('see')}>{t('see')}</Btn></>}
      <Sheet open={!!at} onClose={shut} title={t(now === 'all' ? 'all' : now === 'see' ? 'see.t' : 'send.t')}>{now === 'all' ? <All w={w} onPick={shut} /> : now === 'see' ? <>{see}{tries}</> : z ? <Send w={w} z={z} fun={fun} left={bad.length} /> : null}</Sheet>
    </Screen>
  );
}
