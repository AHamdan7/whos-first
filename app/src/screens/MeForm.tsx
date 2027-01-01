import { useEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { cloud } from '../net/cloud';
import { tidy } from '../net/derive';
import { me, setMe } from '../net/me';
import { pickPhoto, type Photo } from '../net/photo';
import { pics } from '../net/pics';
import { Btn, Face, Field, Link, portraits, Press, Say, space } from '../ui';
import { useT } from '../words';
import { PictureEdit } from './PictureEdit';
import * as words from './room.words';

type Taken = { name: string; av?: number; id: string };
/** A name and a picture: what everyone sees. Saves, then calls `onDone`, and waits for it if it's a promise. `here`: who is in the room, so that two people aren't the same. `look`: only the picture. */
export function MeForm({ act, onDone, here = [], look }: { act: string; onDone(): unknown; here?: Taken[]; look?: boolean }) {
  const { t, L } = useT(words), [mine] = useState(me), [name, setName] = useState(mine.name), [av, setAv] = useState(mine.av), [bad, setBad] = useState(false), [all, setAll] = useState(!!look), box = useRef<TextInputInstance>(null), { width } = useWindowDimensions();
  const [ph, setPh] = useState(mine.ph), [own, setOwn] = useState(!!mine.ph), [edit, setEdit] = useState<Photo | null>(null), [no, setNo] = useState<'' | 'ph.bad' | 'ph.no'>('');
  const others = here.filter(p => p.id !== mine.id), taken = new Set(others.map(p => p.av)), clash = others.find(p => tidy(p.name) === tidy(name)), pick = taken.has(av) ? portraits.find(p => !taken.has(p.n))?.n ?? av : av, as = cloud.user?.name;
  // A photo that was tried and not kept leaves nothing behind.
  const left = useRef(ph); left.current = ph; useEffect(() => () => { const x = left.current; if (x && x !== me().ph) pics.drop(x); }, []);
  // Three to choose from: the one they have, and two nobody has yet.
  const three = useMemo(() => { const from = portraits.filter(p => p.n !== mine.av && !taken.has(p.n)).sort((a, b) => (a.n * 7919 + mine.id.charCodeAt(0)) % 41 - (b.n * 7919 + mine.id.charCodeAt(0)) % 41); return [portraits.find(p => p.n === pick), ...from.filter(p => p.n !== pick)].filter(p => !!p).slice(0, 3); }, [here.length]);
  const done = () => { const n = name.replace(/\s+/g, ' ').trim(); if (!n) { setBad(true); box.current?.focus(); return; } const old = me().ph, next = own ? ph : undefined; setMe({ name: n, av: pick, ph: next }); if (old && old !== next) pics.drop(old); void cloud.keepPic(n, pick); return onDone(); };
  const photo = (from: 'camera' | 'photos') => { setNo(''); void pickPhoto(from).then(p => p === 'bad' || p === 'no' ? setNo(`ph.${p}`) : p && setEdit(p)); };
  if (edit) return <PictureEdit photo={edit} onBack={() => setEdit(null)} onDone={id => { if (ph && ph !== me().ph) pics.drop(ph); setPh(id); setOwn(true); setEdit(null); }} />;
  const shown = all ? portraits : three.some(p => p.n === pick) ? three : [...three.slice(0, 2), portraits.find(p => p.n === pick)!], n = all ? 4 : ph ? 4 : 3, d = Math.min(all ? 64 : 76, (Math.min(width, 480) - 48 - (n - 1) * (all ? space.gap : space.mid)) / n);
  return (
    <View style={{ gap: space.group }}>
      {!look && <Field ref={box} label={t('name')} value={name} onChangeText={s => { setName([...s].slice(0, 16).join('')); setBad(false); }} placeholder={t('name.ph')} returnKeyType="done" autoComplete="given-name" autoCapitalize="words" onSubmitEditing={done}
        bad={bad ? t('name.bad') : undefined} hint={clash ? t('name.taken', { name: clash.name, other: `${name.trim().slice(0, 13)} 2` }) : as && name.trim() && tidy(as) !== tidy(name) ? t('name.as', { name: as }) : undefined} />}
      <View style={{ gap: space.gap }}>
        {!look && <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}><Say bold>{t('pic')}</Say>{!all && portraits.length > 3 && <Link onPress={() => setAll(true)}>{t('pic.more')}</Link>}</View>}
        <View accessibilityRole="radiogroup" accessibilityLabel={t('pic')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: all ? space.gap : space.mid }}>
          {ph && <Press again role="radio" label={t('ph.mine')} state={{ checked: own }} onPress={() => setOwn(true)} look={{ padding: 5 }}><Face p={{ name: name || '?', av: pick, ph }} size={d - 10} ring={own ? 'ring' : undefined} badge={own ? 'tick' : undefined} /></Press>}
          {shown.map(p => { const on = !own && p.n === pick; return <Press key={p.n} again role="radio" off={taken.has(p.n)} label={taken.has(p.n) ? t('pic.taken', { what: p[L] }) : p[L]} state={{ checked: on }} onPress={() => { setAv(p.n); setOwn(false); }} look={{ padding: 5 }}>
            <Face p={{ name: name || '?', av: p.n }} size={d - 10} ring={on ? 'ring' : undefined} away={taken.has(p.n)} badge={on ? 'tick' : undefined} /></Press>; })}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.mid }}>
          <Link icon="camera" onPress={() => photo('camera')}>{t('ph.cam')}</Link><Link icon="photo" onPress={() => photo('photos')}>{t('ph.pick')}</Link>
        </View>
        {no ? <Say kind="meta" tone="bad" accessibilityLiveRegion="polite">{t(no)}</Say> : <Say kind="meta" tone="mut">{t('ph.only')}</Say>}
      </View>
      <Btn onPress={done}>{act}</Btn>
    </View>
  );
}
