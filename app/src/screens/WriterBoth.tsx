import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { View } from 'react-native';
import { asLines, fromLines, otherOf, texts, twice } from '../net/quizbox';
import { Btn, Card, Field, Link, Say, space, toast, Toggle } from '../ui';
import { useT } from '../words';
import * as words from './writer.words';
import type { Work } from './WriterDraft';

/** How many letters came in at once. */
const added = (was: string, v: string) => { let i = 0, j = 0; while (i < was.length && was[i] === v[i]) i++; while (j < was.length - i && was[was.length - 1 - j] === v[v.length - 1 - j]) j++; return v.length - i - j; };
/** The same quiz in the other language, if they want: the open question piece by piece, or everything at once with somebody's help. Nothing is sent anywhere by itself. */
export function Both({ w }: { w: Work }) {
  const { t, L } = useT(words), { d, at } = w, tr = d.tr ?? {}, all = texts(d.list) as string[], left = all.filter(x => !tr[x]?.trim()), to = otherOf(d.list, L) as 'en' | 'ar', here = texts([d.list[at]]) as string[], [box, setBox] = useState<string | null>(null), [bad, setBad] = useState('');
  const copy = () => { const out = left.length ? left : all; Clipboard.setStringAsync(`${t(`two.ask.${to}`)}\n\n${asLines(out, w.give(out))}`).then(() => toast(t('two.copied'), 'tick')); };
  const gave = d.gave?.length ? d.gave : all, read = (v: string) => fromLines(d.out?.length ? d.out : all, v, gave, to) as { tr: Record<string, string>; got: number; why?: 'count' | 'same'; lines: number };
  const use = (r: ReturnType<typeof read>) => { if (r.why) { const m = r.why === 'same' ? t('two.same') : t('two.count', { n: r.lines, all: gave.length }); setBad(m); return toast(m); } const miss = gave.filter(x => !r.tr[x] && !tr[x]).length; w.same(r.tr); setBox(null); toast(miss ? t('two.some', { n: gave.length - miss, all: gave.length }) : t('two.done'), 'tick'); };
  // Pasted all at once and nothing missing: there's nothing left to ask. Typed, or only some of it: they say when.
  const came = (v: string) => { const whole = added(box ?? '', v) > 11; setBox(v); setBad(''); if (!whole || !v.trim()) return; const r = read(v); if (r.why || r.got >= gave.length) use(r); };
  return (
    <Card rows>
      <Toggle title={t('two')} sub={t('two.b')} on={!!d.two} onChange={w.both} />
      {d.two ? <View style={{ padding: 18, gap: space.mid }}>
        {here.length > 0 && <View style={{ gap: space.gap }}><Say kind="h3">{t(`two.this.${to}`)}</Say>{here.map(x => <Field key={x} label={x} value={tr[x] ?? ''} placeholder={t(`two.in.${to}`)} bad={twice(d.list[at], tr, x) ? t('two.twice') : undefined} maxLength={x === d.list[at].q.trim() ? 160 : x === d.list[at].note?.trim() ? 200 : 70} multiline={x.length > 30} submitBehavior="submit" onChangeText={v => w.same({ [x]: v.replace(/\n/g, ' ') })} />)}</View>}
        <View style={{ gap: space.small }}>
          <Say kind="h3">{left.length ? t('two.all') : t('two.done')}</Say>
          <Say tone="mut">{left.length ? t('two.n', { n: all.length - left.length, all: all.length }) + ' ' + t('two.rest') : t('two.ok')}</Say>
          <Btn kind="quiet" icon="copy" off={!all.length} onPress={copy}>{t('two.copy')}</Btn><Say kind="meta" tone="mut">{t('two.copyb')}</Say>
          {box === null ? <Link icon="file" onPress={() => { setBox(''); setBad(''); }}>{t('two.paste')}</Link> : <><Field label={t('two.box')} hint={t('two.boxb')} bad={bad || undefined} value={box} onChangeText={came} multiline autoFocus style={{ minHeight: 120, maxHeight: 170, textAlignVertical: 'top', paddingTop: 12 }} />{box.trim() ? <Btn kind="quiet" icon="tick" onPress={() => use(read(box))}>{t('two.use')}</Btn> : null}</>}
        </View>
      </View> : null}
    </Card>
  );
}
