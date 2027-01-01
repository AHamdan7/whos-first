import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { me, useMe } from '../net/me';
import { useSession } from '../net';
import { Btn, Face, Faces, Link, Say, Screen, space } from '../ui';
import { useT } from '../words';
import { Speak } from './Home';
import { MeForm } from './MeForm';
import * as words from './room.words';

/** The door of a room, from a link or a code: whose night it is, who's there, and Join. One tap for someone who has been here before. */
export function JoinDoor({ onBack }: { onBack(): void }) {
  const { t, L } = useT(words), s = useSession(), my = useMe(), [late, setLate] = useState(false), [edit, setEdit] = useState(!my.name);
  useEffect(() => { if (s.S) return setLate(false); const w = setTimeout(() => setLate(true), 8000); return () => clearTimeout(w); }, [!s.S]);
  const host = s.master?.name ?? s.before?.by, there = s.S?.players.filter(p => p.on) ?? [];
  const go = () => { s.sit(me()); return new Promise<void>(r => { const stop = s.hear(() => { if (s.joined || s.trouble || !s.mode) { stop(); r(); } }); }); };
  // Join and the other language are always in sight, whoever's phone it is.
  const page = (body: ReactNode, foot: ReactNode) => (
    <Screen glow onBack={onBack} corner={<Speak to={L === 'en' ? 'ar' : 'en'} />} foot={foot}>
      <View style={{ gap: space.gap }}>
        <Say kind="hero">{host ? t('join.to', { name: host }) : t('join.any')}</Say>
        <View accessibilityLiveRegion="polite" style={{ minHeight: 40, justifyContent: 'center' }}>
          {s.S ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><Faces of={there} size={34} most={5} /><Say tone="mut" style={{ flex: 1 }}>{t('here', { n: there.length })}</Say></View>
            : <Say tone="mut">{!late ? t('finding') : s.status === 'off' ? t('offline') : host ? t('asleep', { name: host }) : t('asleep.any')}</Say>}
        </View>
      </View>
      {body}
    </Screen>
  );
  return edit ? <MeForm act={t('join')} onDone={go} here={s.S?.players} page={page} />
    : page(<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}><Face p={my} size={112} ring /><Say kind="h1" center>{my.name}</Say></View>, <><Btn onPress={go}>{t('join')}</Btn><Link center onPress={() => setEdit(true)}>{t('me.t')}</Link></>);
}
