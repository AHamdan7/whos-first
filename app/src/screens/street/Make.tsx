import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { cleanHouses, NAME_MOST, same, type Group, type Kind } from '../../net/groups';
import { known, me } from '../../net/me';
import { newRoom } from '../../net/session';
import { Btn, Card, Chip, Chips, Face, Field, Icon, Row, Say, Screen, space, Toggle, useTheme } from '../../ui';
import { closesFirst } from '../../ui/back';
import { useT } from '../../words';
import { MeForm } from '../MeForm';
import { Badges, Houses } from './Houses';
import { Street } from './Street';
import * as words from './words';

type Page = 'kind' | 'name' | 'houses' | 'you';
/** Starting a group, one question at a time: who it's for, what it's called, which houses, and you. Only for tonight? Then only who you are.
 *  `once`: an evening with no group at all, where there is such a thing. `scores`: this phone has the family's, and they can come along. */
export function Make({ tonight, family, once, scores, onBack, onDone }: { tonight?: boolean; /** Who it's for is clear already. */ family?: boolean; once?(): void; scores?: boolean; onBack(): void; onDone(g: Group, scores: boolean): void }) {
  const { t, L } = useT(words), [was] = useState(known), [kind, setKind] = useState<Kind>(tonight ? 'tonight' : 'family'), [n, setN] = useState(family ? 1 : 0), [bring, setBring] = useState(true), [name, setName] = useState(''), [bad, setBad] = useState(false), [badge, setBadge] = useState(words.BADGES[2]), [houses, setHouses] = useState<string[]>([]), [mine, setMine] = useState<string>();
  const pages: Page[] = kind === 'tonight' ? tonight ? ['you'] : ['kind', 'you'] : ['kind', 'name', 'houses', ...(was && !houses.length ? [] : ['you' as const])], page = pages[Math.min(n, pages.length - 1)], home = houses.find(h => same(h, mine)) ?? houses[0];
  useEffect(() => n > (family ? 1 : 0) ? closesFirst(() => setN(n - 1)) : undefined, [n]);       // the browser's own "back" goes to the question before
  const done = (k = kind) => onDone({ ...newRoom(), name: k === 'tonight' ? '' : name.trim(), kind: k, badge, houses: k === 'tonight' ? [] : cleanHouses(houses), by: me().name, t: Date.now(), ...(houses.length && k !== 'tonight' ? { mine: home } : {}), own: 1, people: [], at: Date.now() }, !!scores && bring && k === 'family');
  const next = () => { if (page === 'name' && !name.trim()) return setBad(true); n + 1 < pages.length ? setN(n + 1) : done(); }, back = () => n > (family ? 1 : 0) ? setN(n - 1) : onBack();
  const pick = (k: Kind) => { if (k === 'tonight' && once) return once(); setKind(k); if (k === 'tonight' && was) return done(k); setN(1); };
  const shell = (title: string, body: ReactNode, foot?: ReactNode) => <Screen glow onBack={back} foot={foot}><View style={{ gap: 4 }}>{kind !== 'tonight' && <><Steps n={n} of={4} /><Say kind="meta" tone="mut">{t('step', { n: n + 1, of: 4 })}</Say></>}<Say kind="h1">{title}</Say></View>{body}</Screen>;
  const go = <Btn onPress={next}>{t('next')}</Btn>;

  if (page === 'kind') return shell(t('k.t'), <Card rows>{([['family', 'people'], ['friends', 'smile'], ['tonight', 'moon']] as const).map(([k, icon]) => <Row key={k} start={<Icon name={icon} tone="acc" />} title={t(`k.${k}`)} sub={t(k === 'tonight' && once ? 'k.once.b' : `k.${k}.b`)} more onPress={() => pick(k)} />)}</Card>);
  if (page === 'name') return shell(t('n.t'), <>
    <Chips>{words.list(t(kind === 'family' ? 'n.family' : 'n.friends')).map(x => <Chip key={x} on={x === name} onPress={() => { setName(x); setBad(false); }}>{x}</Chip>)}</Chips>
    <Field label={t('n.own')} value={name} onChangeText={x => { setName([...x].slice(0, NAME_MOST).join('')); setBad(false); }} bad={bad ? t('n.bad') : undefined} returnKeyType="next" onSubmitEditing={next} />
    {scores && kind === 'family' && <Card rows><Toggle title={t('n.scores')} sub={t('n.scores.b')} on={bring} onChange={setBring} /></Card>}
    <Badges at={badge} pick={setBadge} />
  </>, go);
  if (page === 'houses') return shell(t('h.t'), <><Say tone="mut">{t('h.b')}</Say><Houses kind={kind} houses={houses} set={setHouses} />{houses.length > 0 && <Street name={name} houses={houses} of={[]} />}</>, go);

  const where = houses.length > 0 && kind !== 'tonight' && <View style={{ gap: space.small }}><Say bold>{t('y.house')}</Say><Chips>{houses.map(h => <Chip key={h} on={h === home} onPress={() => setMine(h)}>{h}</Chip>)}</Chips></View>, title = t(kind === 'tonight' ? 'y.just' : 'y.t');
  if (was) return shell(title, <><View style={{ alignItems: 'center', gap: space.small }}><Face p={me()} size={96} ring /><Say kind="h2" center>{me().name}</Say></View>{where}</>, <Btn onPress={() => done()}>{t('y.go')}</Btn>);
  return <MeForm act={t('y.go')} onDone={() => done()} page={(form, button) => shell(title, <>{kind === 'tonight' && <Say tone="mut">{t('y.justb')}</Say>}{form}{where}</>, button)} />;
}

/** How far along: one line for each question. */
function Steps({ n, of }: { n: number; of: number }) {
  const { color: c } = useTheme();
  return <View aria-hidden style={{ flexDirection: 'row', gap: 6, paddingBottom: space.small }}>{Array.from({ length: of }, (_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= n ? c.acc : c.surf2 }} />)}</View>;
}
