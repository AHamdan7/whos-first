import { useState } from 'react';
import { View } from 'react-native';
import { cleanHouses, HOUSE_MOST, HOUSES_MOST, same, type Kind } from '../../net/groups';
import { Btn, Chip, Chips, Face, Field, Link, portraits, Press, Say, space } from '../../ui';
import { useT } from '../../words';
import * as words from './words';

/** Which houses are on the street: tap the usual ones, or type another. */
export function Houses({ kind, houses, set }: { kind: Kind; houses: string[]; set(l: string[]): void }) {
  const { t } = useT(words), [own, setOwn] = useState<string | null>(null), usual = words.list(t(kind === 'family' ? 'h.family' : 'h.friends')), full = houses.length >= HOUSES_MOST;
  const all = [...usual, ...houses.filter(h => !usual.some(u => same(u, h)))], on = (h: string) => houses.some(x => same(x, h)), add = () => { if (!own?.trim()) return setOwn(null); set(cleanHouses([...houses, own])); setOwn(null); };
  return (
    <View style={{ gap: space.gap }}>
      <Chips>{all.map(h => <Chip key={h} on={on(h)} onPress={() => on(h) ? set(houses.filter(x => !same(x, h))) : !full && set(cleanHouses([...houses, h]))}>{h}</Chip>)}</Chips>
      {full ? <Say kind="meta" tone="mut">{t('h.full')}</Say> : own === null ? <Link icon="plus" onPress={() => setOwn('')}>{t('h.own')}</Link>
        : <><Field label={t('h.own')} placeholder={t('h.ph')} value={own} autoFocus onChangeText={x => setOwn([...x].slice(0, HOUSE_MOST).join(''))} returnKeyType="done" onSubmitEditing={add} /><Btn kind="quiet" icon="plus" onPress={add}>{t('h.add')}</Btn></>}
    </View>
  );
}

/** A picture for the group. */
export function Badges({ at, pick }: { at: number; pick(n: number): void }) {
  const { t, L } = useT(words);
  return (
    <View style={{ gap: space.small }}><Say bold>{t('n.pic')}</Say>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('n.pic')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.small }}>{words.BADGES.map(n => <Press key={n} again role="radio" label={portraits.find(p => p.n === n)?.[L] ?? ''} state={{ checked: n === at }} onPress={() => pick(n)} look={{ padding: 4 }}><Face p={{ name: '', av: n }} size={48} ring={n === at ? 'ring' : undefined} badge={n === at ? 'tick' : undefined} /></Press>)}</View>
    </View>
  );
}
