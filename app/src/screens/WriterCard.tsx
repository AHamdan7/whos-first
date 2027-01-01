import { useEffect, useRef, useState } from 'react';
import { Platform, View, type TextInputInstance } from 'react-native';
import { one } from '../games/say';
import { pickPhoto, shrinkPhoto } from '../net/photo';
import { pics } from '../net/pics';
import { store } from '../net/store';
import type { Q } from '../net/quizbox';
import { Btn, Card, Chip, Chips, Field, Icon, Link, Press, Round, Say, Seg, Sheet, size, space } from '../ui';
import { Picture, Tile } from '../ui/quiz';
import { useT } from '../words';
import * as words from './writer.words';
import { note, type Work } from './WriterDraft';
import { QUIZ, VOTES } from './WriterIdeas';

const KINDS = ['mc', 'tf', 'num', 'vote'] as const;
/** One question, as it's written: what it asks, its answers, and whatever else they want with it. */
export function QuestionCard({ w, fun, desk }: { w: Work; fun: boolean; /** At a desk: ready for typing at once. */ desk: boolean }) {
  const { t, L } = useT(words), { d, at } = w, q = d.list[at], kind = q.k ?? 'mc', last = at >= d.list.length - 1, put = (more: Partial<Q>) => w.edit(q.i, more), [busy, setBusy] = useState(false), [bad, setBad] = useState<'pic.bad' | 'pic.full' | 'pic.perm' | null>(null), [ideas, setIdeas] = useState(false);
  const boxes = useRef<(TextInputInstance | null)[]>([]), jump = (n: number) => () => { const b = boxes.current.slice(n).find(Boolean); b ? b.focus() : on(); }, ref = (n: number) => (x: TextInputInstance | null) => { boxes.current[n] = x; };
  const on = () => last ? w.add() : w.go(at + 1);
  useEffect(() => { setBad(null); if (desk) boxes.current[0]?.focus(); }, [q.i]);
  const answer = (n: number, v: string) => put({ o: q.o.map((x, k) => k === n ? v : x) });
  async function picture() {
    const i = q.i, p = await pickPhoto('photos'); if (!p) return; if (typeof p === 'string') return setBad(p === 'no' ? 'pic.perm' : 'pic.bad');
    setBusy(true); setBad(null);
    try { const x = pics.add(await shrinkPhoto(p), true); if (!x) setBad('pic.bad'); else if (!store.safe('pic-' + x.p)) { pics.drop(x.p); setBad('pic.full'); } else { note(x.p); w.edit(i, x); } } catch { setBad('pic.bad'); } finally { setBusy(false); }
  }
  const line = (n: number, label: string, lead: 'tick' | 'x' | null) => <Field key={n} ref={ref(n + 1)} quiet label={label} placeholder={label} lead={lead ? <Tile><Icon name={lead} tone={lead === 'tick' ? 'ok' : 'mut'} /></Tile> : <Tile><Say bold num>{n + 1}</Say></Tile>} maxLength={70} value={q.o[n]} onChangeText={v => answer(n, v)} returnKeyType="next" submitBehavior="submit" onSubmitEditing={jump(n + 2)} />;
  return (
    <Card style={{ gap: space.mid }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: size.tap }}><Say kind="h2" style={{ flex: 1 }}>{t('of', { n: at + 1, all: d.list.length })}</Say>{d.list.length > 1 && <View style={{ marginEnd: -10 }}><Round plain icon="trash" label={t('del')} onPress={() => w.remove(at)} /></View>}</View>
      {!fun && <View style={{ gap: 2 }}><Chips>{KINDS.map(k => <Chip key={k} on={kind === k} onPress={() => put(k === 'mc' ? { k: undefined, a: undefined, who: undefined } : { k, a: undefined, who: undefined })}>{t(`k.${k}`)}</Chip>)}</Chips><Say kind="meta" tone="mut">{t(`kb.${kind}`)}</Say></View>}
      <View style={{ gap: 2 }}>
        <Field ref={ref(0)} label={t('q')} placeholder={t('q.ph')} value={q.q} maxLength={160} multiline onChangeText={v => put({ q: v.replace(/\n/g, ' ') })} submitBehavior="submit" returnKeyType="next" onSubmitEditing={jump(1)} style={{ minHeight: 92, textAlignVertical: 'top', paddingTop: 12 }} />
        {!q.q.trim() && <Link icon="bulb" onPress={() => setIdeas(true)}>{t('idea')}</Link>}
      </View>
      {(q.p || busy || bad) && <View style={{ gap: space.small }}>{q.p && <Picture p={q.p} pk={q.pk} />}{busy && <Say tone="mut" center>{t('pic.busy')}</Say>}{bad && <Say tone="bad" accessibilityLiveRegion="polite">{t(bad)}</Say>}
        {q.p && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}><Link icon="photo" onPress={picture}>{t('pic.ch')}</Link><Link icon="x" tone="mut" onPress={() => put({ p: undefined, pk: undefined, blur: undefined })}>{t('pic.no')}</Link></View>}</View>}
      {kind === 'mc' ? <View style={{ gap: 10 }}>{line(0, t('right'), 'tick')}{line(1, t('wrong'), 'x')}{line(2, t('wrong.more'), 'x')}{line(3, t('wrong.more'), 'x')}</View>
        : kind === 'tf' ? <View accessibilityRole="radiogroup" accessibilityLabel={t('right')} style={{ flexDirection: 'row', gap: 10 }}>{([0, 1] as const).map(v => <Pick key={v} on={q.a === v} icon={v ? 'x' : 'tick'} onPress={() => put({ a: v })}>{t(v ? 'is.false' : 'is.true')}</Pick>)}</View>
        : kind === 'num' ? <Field ref={ref(1)} code label={t('num')} value={String(q.a ?? '')} maxLength={13} keyboardType="decimal-pad" inputMode="decimal" placeholder="1987" onChangeText={v => put({ a: v })} onSubmitEditing={on} />
        : <View style={{ gap: 10 }}><Say bold>{t('who')}</Say><Seg label={t('who')} of={[{ k: 'us', label: t('who.us') }, { k: 'own', label: t('who.own') }]} at={q.who ? 'us' : 'own'} onPick={k => put({ who: k === 'us' ? 1 : undefined })} />{q.who ? <Say kind="meta" tone="mut">{t('who.b')}</Say> : [0, 1, 2, 3].map(n => line(n, t(n > 1 ? 'choice.more' : 'choice', { n: n + 1 }), null))}</View>}
      {q.note !== undefined && <Field ref={ref(6)} label={t('note.l')} placeholder={t('note.ph')} value={q.note} maxLength={200} multiline onChangeText={v => put({ note: v.replace(/\n/g, ' ') })} submitBehavior="submit" style={{ minHeight: 92, textAlignVertical: 'top', paddingTop: 12 }} />}
      <Chips>
        {!q.p && <Chip icon="photo" onPress={picture}>{t('pic')}</Chip>}{q.p ? <Chip many on={!!q.blur} icon="eye" onPress={() => put({ blur: q.blur ? undefined : 1 })}>{t('blur')}</Chip> : null}
        <Chip many on={q.note !== undefined} icon="chat" onPress={() => put({ note: q.note === undefined ? '' : undefined })}>{t('note')}</Chip>
        {kind !== 'vote' && <Chip many on={!!q.x2} icon="bolt" onPress={() => put({ x2: q.x2 ? undefined : 1 })}>{t('x2')}</Chip>}
      </Chips>
      <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Btn again kind="quiet" off={!at} onPress={() => w.go(at - 1)}>{t('prev')}</Btn></View><View style={{ flex: 1 }}><Btn again kind="quiet" off={last && w.full} onPress={on}>{t(last ? 'add' : 'next')}</Btn></View></View>
      <Ideas open={ideas} shut={() => setIdeas(false)} fun={fun} L={L} put={(text, k, who) => { put({ q: text, ...(fun ? { who } : k === kind || !k && kind === 'mc' ? {} : { k, a: undefined, who: undefined }) }); setIdeas(false); if (Platform.OS === 'web') setTimeout(() => boxes.current[0]?.focus(), 350); }} />
    </Card>
  );
}

function Pick({ on, icon, onPress, children }: { on: boolean; icon: 'tick' | 'x'; onPress(): void; children: string }) {
  return <View style={{ flex: 1 }}><Chip on={on} icon={icon} onPress={onPress}>{children}</Chip></View>;
}

/** A few beginnings at a time. */
function Ideas({ open, shut, fun, L, put }: { open: boolean; shut(): void; fun: boolean; L: 'en' | 'ar'; put(text: string, k?: Q['k'], who?: 1): void }) {
  const { t } = useT(words), list = fun ? VOTES : QUIZ;
  return <Sheet open={open} onClose={shut} title={t('idea')}><Card rows>{list.map(x => <Press key={x[0]} still onPress={() => put(one([x[0], x[1]], L), x[2], x[3])}><View style={{ minHeight: size.btn, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10 }}><Say kind="h3">{one([x[0], x[1]], L)}</Say></View></Press>)}</Card></Sheet>;
}
