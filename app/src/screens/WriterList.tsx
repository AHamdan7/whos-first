import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { begun, lacks, type Q } from '../net/quizbox';
import { Card, Icon, Link, Press, Round, Say, size, space, useTheme } from '../ui';
import { useT } from '../words';
import * as words from './writer.words';
import type { Work } from './WriterDraft';

const state = (q: Q) => !begun(q) ? 'new' : lacks(q) ? 'half' : 'ok';
const AT = size.tap + 6;
/** The questions as numbers along the top: where I am, and which are ready. */
export function Strip({ w, all }: { w: Work; /** Opens the whole list. */ all?(): void }) {
  const { t, rtl } = useT(words), { color: c } = useTheme(), { d, at } = w, box = useRef<ScrollViewInstance>(null), [wide, setWide] = useState(0), many = d.list.length;
  useEffect(() => { if (!wide) return; const x = Math.max(0, at * AT - wide / 2 + AT / 2); box.current?.scrollTo({ x: !rtl ? x : Platform.OS === 'web' ? -x : Math.max(0, many * AT + AT - wide - x), animated: true }); }, [at, many, wide]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}>
      {all && <Round icon="list" label={t('all')} onPress={all} />}
      <ScrollView ref={box} horizontal showsHorizontalScrollIndicator={false} onLayout={e => setWide(e.nativeEvent.layout.width)} contentContainerStyle={{ gap: 6, paddingVertical: 4, alignItems: 'center' }}>
        {d.list.map((q, i) => { const s = state(q), on = i === at; return (
          <Press key={q.i} again label={t(`item.${s}` as 'item.ok', { n: i + 1 })} state={{ selected: on }} onPress={() => w.go(i)} look={{ width: size.tap, height: size.tap, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.cta : s === 'new' ? undefined : c.surf2, borderWidth: on ? 2 : 1, borderColor: on ? c.ring : c.line }}>
            <Say kind="h3" num tone={on ? 'ctai' : s === 'new' ? 'mut' : 'ink'} most={1.2}>{i + 1}</Say>
            {s !== 'new' && <View style={{ position: 'absolute', top: -5, end: -5, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Icon name={s === 'ok' ? 'tick' : 'more'} size={11} tone={s === 'ok' ? 'ok' : 'bad'} /></View>}
          </Press>); })}
        <Round icon="plus" again label={t('add')} off={w.full} onPress={w.add} />
      </ScrollView>
    </View>
  );
}

/** Every question with its first words, and what can be done with the open one: move it, or delete it. */
export function All({ w, onPick }: { w: Work; onPick?(): void }) {
  const { t } = useT(words), { color: c } = useTheme(), { d, at } = w;
  return (
    <View style={{ gap: space.gap }}>
      <Card rows>{d.list.map((q, i) => { const on = i === at, s = state(q); return (
        <Press key={q.i} again still label={`${t(`item.${s}` as 'item.ok', { n: i + 1 })}: ${q.q}`} state={{ selected: on }} onPress={() => { w.go(i); onPick?.(); }}>
          <View style={{ minHeight: size.btn, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.mid, paddingVertical: space.small, backgroundColor: on ? c.surf2 : undefined }}>
            <View style={{ minWidth: 24 }}><Say kind="h3" num tone={on ? 'ink' : 'mut'}>{i + 1}</Say></View>
            <View style={{ flex: 1 }}><Say bold={on} tone={q.q.trim() ? 'ink' : 'mut'} lines={2}>{q.q.trim() || t('empty')}</Say><Say kind="meta" tone="mut">{t(`k.${q.k ?? 'mc'}`)}</Say></View>
            {s !== 'new' && <Icon name={s === 'ok' ? 'tick' : 'more'} size={18} tone={s === 'ok' ? 'ok' : 'bad'} />}
          </View>
        </Press>); })}</Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.small }}>
        <Round icon="up" again label={t('up')} off={at === 0} onPress={() => w.move(at, -1)} /><Round icon="down" again label={t('down')} off={at >= d.list.length - 1} onPress={() => w.move(at, 1)} /><Round icon="trash" label={t('del')} onPress={() => w.remove(at)} />
        <Link icon="plus" onPress={() => { w.add(); onPick?.(); }}>{t('add')}</Link>
      </View>
      {w.full && <Say kind="meta" tone="mut">{t('full')}</Say>}
    </View>
  );
}

/** What was just deleted, and the way back. */
export function Gone({ w }: { w: Work }) {
  const { t } = useT(words), { color: c } = useTheme(); if (!w.gone) return null;
  return <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingStart: space.mid, paddingEnd: space.small, borderRadius: 22, backgroundColor: c.surf2 }}><Say style={{ flex: 1 }}>{t('gone', { n: w.gone.i + 1 })}</Say><Press onPress={w.undo} look={{ minHeight: size.tap, minWidth: size.tap, paddingHorizontal: space.gap, alignItems: 'center', justifyContent: 'center' }}><Say bold tone="acc">{t('undo')}</Say></Press></View>;
}
