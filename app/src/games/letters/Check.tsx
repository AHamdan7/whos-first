import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { norm } from '../../rules/util.js';
import { Btn, Chip, Chips, Face, Faces, Icon, Now, Press, Say, Seg, shortName, space, useTheme } from '../../ui';
import { Arrive } from '../../ui/moves';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { lettersOf, Tiles, type Letter } from './Tiles';
import * as words from './words';
import { box } from './words';

type Row = { id: string; t: string; p: number; d: string[]; bad: boolean; short: boolean; fx?: 1 };
/** One box at a time, everyone's answers in it. The same word twice lies on one card. */
export function Check({ g, S, me, role, act, boss }: GameProps) {
  const { t, L } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), cats = g.cats as string[], of = lettersOf(g.L as Letter, L), by = new Map<string, Row[]>(), [open, setOpen] = useState<string | null>(null), [mine, setMine] = useState<Record<string, boolean>>({});
  for (const r of g.rows as Row[]) { const k = norm(r.t); by.set(k, [...by.get(k) ?? [], r]); }
  const piles = [...by].sort(([a], [b]) => a.localeCompare(b)), next = cats[g.ci + 1], ls = of.length > 1 ? of.slice(1).reduce((a, b) => t('or', { a, b }), of[0]) : of[0];
  const doubt = (k: string, r: Row, on: boolean) => { setMine({ ...mine, [k]: on }); act({ doubt: r.id, on: on ? 1 : 0 }, 'doubt' + k); };
  return (
    <>
      {role === 'player' ? <Now state="do" hush={g.ci > 0}>{t(boss ? 'now.lead' : 'now.check')}</Now> : <Now state={boss ? 'do' : 'watch'}>{t(boss ? 'now.lead' : 'now.see')}</Now>}
      <View style={{ gap: space.small }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><View style={{ flex: 1 }}><Say kind="h1" most={1.15}>{t(box(g.cat))}</Say></View><Tiles of={of} d={38} /></View>
        <View accessible accessibilityRole="image" accessibilityLabel={t('at', { n: g.ci + 1, of: cats.length })} style={{ flexDirection: 'row', gap: 4 }}>{cats.map((k, i) => <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= g.ci ? c.acc : c.surf2 }} />)}</View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: space.small, paddingBottom: space.gap }}>
        {piles.length ? <Arrive gap={60}>{piles.map(([k, rows]) => {
          const r = rows[0], own = rows.some(x => x.id === me), was = r.d.includes(me), on = mine[k] ?? was, n = r.d.length + (on === was ? 0 : on ? 1 : -1), need = g.need - n, wrong = r.bad || r.short, out = r.p === 0, can = role === 'player' && !own && !wrong, live = boss || can, show = open === k && boss, alone = own && rows.length < 2, people = rows.map(x => who(x.id)).filter(p => !!p);
          const why = r.fx ? null : r.bad ? t('notl', { l: ls }) : r.short ? t('short') : n >= g.need ? t('out') : n > 0 ? t('more', { n: need }) : null;
          const inside = (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}>
              {people.length > 1 ? <Faces of={people} size={30} most={3} on="surf" /> : people[0] ? <Face p={people[0]} size={38} /> : null}
              <View style={{ flex: 1, gap: 1 }}>
                <Say kind={[...r.t].length > 14 ? 'h3' : 'h2'} tone={out ? 'mut' : 'ink'} style={out ? { textDecorationLine: 'line-through' } : undefined}>{r.t.trim()}</Say>
                <Say kind="meta" tone="mut" lines={2}>{people.map(p => `\u2068${people.length > 1 ? shortName(p.name, S.players) : p.name}\u2069`).join(L === 'ar' ? '، ' : ', ')}</Say>
                {why ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Icon name={out ? 'x' : 'help'} size={14} tone={out ? 'bad' : 'acc'} /><Say kind="meta" bold tone={out ? 'bad' : 'acc'} num style={{ flex: 1 }}>{why}</Say></View> : null}
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}><View style={{ minWidth: 44, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 14, backgroundColor: r.p === 10 ? c.cta : c.surf2, alignItems: 'center' }}><Say kind="h3" num tone={r.p === 10 ? 'ctai' : out ? 'mut' : 'ink'} most={1.2}>{out ? '0' : `\u2066+${r.p}\u2069`}</Say></View>{can && !on && !boss && <Say kind="meta" tone="mut" most={1.1}>{t('sure')}</Say>}</View>
            </View>);
          const look = { borderRadius: 20, paddingHorizontal: space.near, paddingVertical: 11, backgroundColor: c.surf, borderWidth: on || show ? 2 : 1, borderColor: on || show ? c.ring : c.line, gap: space.small } as const;
          return <View key={k}>{live && !show
            ? <Press again label={`${r.t.trim()}. ${people.map(p => p.name).join(', ')}. ${why ?? ''}`} hint={boss ? t('tapme') : t('sure')} state={boss ? undefined : { selected: on }} onPress={() => boss ? setOpen(k) : doubt(k, r, !on)} look={look}>{inside}</Press>
            : <View style={look}>{show ? <Press again still label={r.t.trim()} onPress={() => setOpen(null)}>{inside}</Press> : inside}
              {show && <><Seg<'yes' | 'vote' | 'no'> label={r.t.trim()} of={[...(alone ? [] : [{ k: 'yes' as const, label: t('yes') }]), { k: 'vote', label: t('vote') }, { k: 'no', label: t('no') }]} at={r.fx ? r.p ? 'yes' : 'no' : 'vote'} onPick={x => act({ fix: r.id, p: x === 'vote' ? null : x === 'no' ? 0 : rows.length > 1 ? 5 : 10 }, 'fix' + k)} />
                {can && <Chips><Chip many on={on} onPress={() => doubt(k, r, !on)}>{t('mine')}</Chip></Chips>}</>}</View>}</View>;
        })}</Arrive> : <Say kind="h3" tone="mut" center style={{ marginTop: space.big }}>{t('nobody')}</Say>}
        {boss && piles.length > 0 && open === null && <Say kind="meta" tone="mut" center>{t('tapme')}</Say>}
      </ScrollView>
      {boss ? <Btn big onPress={() => act({ ok: 1 })}>{next ? t('move', { c: t(box(next)) }) : t('sum')}</Btn> : <Say kind="meta" tone="mut" center>{t('wait', { name: name(S.host) })}</Say>}
    </>
  );
}
