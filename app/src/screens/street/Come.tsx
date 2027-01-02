import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSession } from '../../net';
import { cleanCard, cleanHouses, choose, groupOf, HOUSE_MOST, meet, readCard, same } from '../../net/groups';
import { known, me } from '../../net/me';
import { Btn, Face, Field, Link, Say, Screen, Sheet, space, useTheme } from '../../ui';
import { closesFirst } from '../../ui/back';
import { useT } from '../../words';
import { Speak } from '../HomeBits';
import { MeForm } from '../MeForm';
import * as rw from '../room.words';
import { atWindows } from './people';
import { Street } from './Street';
import * as words from './words';

/** Coming into a group by its link or its six digits: which house, who you are, in. If nobody has started yet, the group is kept and its street is on the first screen (`later`). */
export function Come({ address, onBack, later }: { address?: string; onBack(): void; later(): void }) {
  const { t, L } = useT(words), { t: r } = useT(rw), { color: c } = useTheme(), s = useSession(), card = (s.S?.grp && cleanCard({ ...s.S.grp, code: s.code, key: s.key })) || (address ? readCard(address) : null), had = groupOf(card?.key ?? s.key);
  const [house, setHouse] = useState(had?.mine), [who, setWho] = useState(false), [own, setOwn] = useState<string | null>(null), [late, setLate] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { if (s.S) return setLate(false); const w = setTimeout(() => setLate(true), 9000); return () => clearTimeout(w); }, [!s.S]);
  useEffect(() => who && card?.houses.length ? closesFirst(() => setWho(false)) : undefined, [who]);
  const corner = <Speak to={L === 'en' ? 'ar' : 'en'} />;

  // Only the digits or the square, and nobody there to say whose street it is.
  if (!card) return <Screen glow onBack={onBack} corner={corner}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid, paddingBottom: 60 }}><Say tone="mut" center accessibilityLiveRegion="polite">{late ? s.status === 'off' ? r('offline') : r('asleep.any') : t('j.finding')}</Say><ActivityIndicator color={c.acc} /></View></Screen>;

  const go = async (h = house) => {
    const list = card.houses, mine = list.find(x => same(x, h)) ?? h; setBusy(true);
    meet(card, { ...(mine ? { mine, fresh: list.some(x => same(x, mine)) ? undefined : 1 } : {}), at: Date.now() }); choose(card.key);
    for (let n = 0; !s.S && n < 16; n++) await new Promise(ok => setTimeout(ok, 250));
    if (s.S) s.sit(me()); else later();
  };
  const tap = (h: string) => { setHouse(h); setOwn(null); known() ? void go(h) : setWho(true); };
  const by = card.by ? t('by', { name: card.by }) : '', name = card.kind === 'tonight' ? t('n.tonight') : card.name, houses = card.houses, all = house && !houses.some(x => same(x, house)) ? cleanHouses([...houses, house]) : houses;
  const lit = atWindows(had ?? { ...card, people: [], at: 0 }, s.S?.players, all), head = <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><Face p={{ name, av: card.badge }} size={52} /><View style={{ flex: 1 }}><Say kind="h1">{name}</Say>{by ? <Say tone="mut">{by}</Say> : null}</View></View>;
  const busyNow = busy && <View style={{ alignItems: 'center', gap: space.small }}><ActivityIndicator color={c.acc} /><Say tone="mut" center>{t('j.finding')}</Say></View>;

  if (houses.length && !who) return (
    <Screen glow onBack={onBack} corner={corner}>
      {head}
      <View style={{ gap: 4 }}><Say kind="hero">{t('j.which')}</Say><Say tone="mut">{t('j.in')}</Say></View>
      <Street name={name} houses={houses} of={lit} pick={busy ? undefined : tap} mine={house} />
      {busyNow || <Link center icon="plus" onPress={() => setOwn('')}>{t('j.none')}</Link>}
      <Sheet open={own !== null} onClose={() => setOwn(null)} title={t('j.new')} foot={<Btn onPress={() => { if (own?.trim()) tap(own.trim()); }}>{t('next')}</Btn>}><Field label={t('h.own')} placeholder={t('h.ph')} value={own ?? ''} onChangeText={x => setOwn([...x].slice(0, HOUSE_MOST).join(''))} returnKeyType="next" onSubmitEditing={() => { if (own?.trim()) tap(own.trim()); }} /></Sheet>
    </Screen>
  );
  const top = <View style={{ gap: 4 }}><Say kind="hero">{t('j.who')}</Say>{house && houses.length ? <Say tone="mut">{t('j.at', { house })}</Say> : null}</View>;
  if (known()) return <Screen glow onBack={onBack} corner={corner} foot={<Btn onPress={() => go()}>{t('come')}</Btn>}>{head}<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}><Face p={me()} size={112} ring /><Say kind="h1" center>{me().name}</Say></View></Screen>;
  return <MeForm act={t('come')} onDone={() => go()} here={s.S?.players} page={(form, button) => <Screen glow onBack={who && houses.length ? () => setWho(false) : onBack} corner={corner} foot={busyNow || button}>{head}{top}{form}</Screen>} />;
}
