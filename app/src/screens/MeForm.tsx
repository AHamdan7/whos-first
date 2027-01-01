import { useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { me, setMe } from '../net/me';
import { Btn, Face, Field, Link, portraits, Press, Say, space } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

type Taken = { name: string; av?: number; id: string };
const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
/** A name and a picture: what everyone sees. Saves, then calls `onDone`, and waits for it if it's a promise. `here`: who is in the room, so that two people aren't the same. */
export function MeForm({ act, onDone, here = [] }: { act: string; onDone(): unknown; here?: Taken[] }) {
  const { t, L } = useT(words), [mine] = useState(me), [name, setName] = useState(mine.name), [av, setAv] = useState(mine.av), [bad, setBad] = useState(false), [all, setAll] = useState(false), box = useRef<TextInputInstance>(null), { width } = useWindowDimensions();
  const others = here.filter(p => p.id !== mine.id), taken = new Set(others.map(p => p.av)), clash = others.find(p => same(p.name, name)), pick = taken.has(av) ? portraits.find(p => !taken.has(p.n))?.n ?? av : av;
  // Three to choose from: the one they have, and two nobody has yet.
  const three = useMemo(() => { const from = portraits.filter(p => p.n !== mine.av && !taken.has(p.n)).sort((a, b) => (a.n * 7919 + mine.id.charCodeAt(0)) % 41 - (b.n * 7919 + mine.id.charCodeAt(0)) % 41); return [portraits.find(p => p.n === pick), ...from.filter(p => p.n !== pick)].filter(p => !!p).slice(0, 3); }, [here.length]);
  const done = () => { const n = name.replace(/\s+/g, ' ').trim(); if (!n) { setBad(true); box.current?.focus(); return; } setMe({ name: n, av: pick }); return onDone(); };
  const shown = all ? portraits : three.some(p => p.n === pick) ? three : [...three.slice(0, 2), portraits.find(p => p.n === pick)!], d = all ? Math.min(64, (Math.min(width, 480) - 48 - 36) / 4) : Math.min(76, (width - 48 - 32) / 3);
  return (
    <View style={{ gap: space.group }}>
      <Field ref={box} label={t('name')} value={name} onChangeText={s => { setName([...s].slice(0, 16).join('')); setBad(false); }} placeholder={t('name.ph')} returnKeyType="done" autoComplete="given-name" autoCapitalize="words" onSubmitEditing={done}
        bad={bad ? t('name.bad') : undefined} hint={clash ? t('name.taken', { name: clash.name, other: `${name.trim().slice(0, 13)} 2` }) : undefined} />
      <View style={{ gap: space.gap }}>
        <Say bold>{t('pic')}</Say>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('pic')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: all ? space.gap : space.mid }}>
          {shown.map(p => <Press key={p.n} again role="radio" off={taken.has(p.n)} label={taken.has(p.n) ? t('pic.taken', { what: p[L] }) : p[L]} state={{ checked: p.n === pick }} onPress={() => setAv(p.n)} look={{ padding: 5 }}>
            <Face p={{ name: name || '?', av: p.n }} size={d - 10} ring={p.n === pick ? 'ring' : undefined} away={taken.has(p.n)} badge={p.n === pick ? 'tick' : undefined} /></Press>)}
        </View>
        {!all && portraits.length > 3 && <Link icon="more" onPress={() => setAll(true)}>{t('pic.more')}</Link>}
      </View>
      <Btn onPress={done}>{act}</Btn>
    </View>
  );
}
