import { useState } from 'react';
import { View } from 'react-native';
import { cleanHouses, NAME_MOST, type Group, type GroupCard } from '../../net/groups';
import { Btn, Field, Say, space } from '../../ui';
import { useT } from '../../words';
import { Badges, Houses } from './Houses';
import * as words from './words';

/** The group's name, picture and houses. Anyone in it may change them, and everyone gets the newest. */
export function Edit({ g, save }: { g: Group | GroupCard; save(part: Partial<GroupCard>): void }) {
  const { t } = useT(words), [name, setName] = useState(g.name), [badge, setBadge] = useState(g.badge), [houses, setHouses] = useState(g.houses), [bad, setBad] = useState(false), some = g.kind !== 'tonight';
  return (
    <View style={{ gap: space.group }}>
      {some && <><Field label={t('n.l')} value={name} onChangeText={x => { setName([...x].slice(0, NAME_MOST).join('')); setBad(false); }} bad={bad ? t('n.bad') : undefined} returnKeyType="done" /><Badges at={badge} pick={setBadge} /></>}
      <View style={{ gap: space.small }}><Say bold>{t('e.houses')}</Say><Houses kind={g.kind} houses={houses} set={setHouses} /></View>
      <Btn onPress={() => { if (some && !name.trim()) return setBad(true); save({ name: name.trim(), badge, houses: cleanHouses(houses) }); }}>{t('e.save')}</Btn>
    </View>
  );
}
