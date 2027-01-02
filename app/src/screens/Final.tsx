import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import { one } from '../games/say';
import { FRIENDS } from '../edition';
import { useSession } from '../net';
import { useCloud } from '../net/cloud';
import { Board, Btn, Card, Face, feel, Icon, Link, Now, Round, Row, Say, Screen, space, toast, useTheme } from '../ui';
import { Burst, Keys } from '../ui/moves';
import { Drawings } from '../ui/draw/Drawings';
import { useT } from '../words';
import * as words from './play.words';
import * as rw from './room.words';
import { HousesTonight, Saved } from './GroupBits';
import { Floating } from './Reactions';
import type { Open } from './RoomSheets';
import { shareNight, type Night } from './share';
import { Poster } from './SharePoster';

/** The end: a title for everybody, the night's top three, and a picture to send round. */
export function Final({ open }: { open(at: Open): void }) {
  const s = useSession(), S = s.S!, { t, L } = useT(words), { color: c } = useTheme(), me = S.players.find(p => p.id === s.me), mine = S.titles?.[s.me], poster = useRef<any>(null), cloud = useCloud(), { t: r } = useT(rw), real = s.mode !== 'demo' && S.night.some((g: any) => !g.x), any = S.players.some(p => p.pts > 0);
  useEffect(() => { feel('win'); }, []);
  const night: Night = { title: S.grp?.name || t(FRIENDS || S.grp ? 'card.any' : 'card'), sub: `${new Date(S.started).toLocaleDateString(L === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · ${t('games', { n: Object.values(S.played as Record<string, number> ?? {}).reduce((a, b) => a + b, 0) })}`, people: [...S.players].sort((a, b) => b.pts - a.pts).map(p => { const place = 1 + S.players.filter(q => q.pts > p.pts).length; return { p, title: one(S.titles?.[p.id] ?? ['', ''], L), place: any && place < 4 && p.pts > 0 ? place : 0 }; }), rtl: L === 'ar' };
  const share = () => shareNight(night, c, poster.current).then(r => { if (r === 'no') toast(t('share.no')); else if (r === 'saved') toast(t('saved'), 'tick'); });
  return (
    <>
      <Screen glow foot={<><Btn icon="share" onPress={share}>{t('share')}</Btn>{s.isMaster && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}><Link tone="mut" onPress={() => s.room.lobby()}>{t('again')}</Link><Link tone="mut" onPress={() => open('fresh')}>{t('fresh')}</Link></View>}</>}>
        <View style={{ gap: space.gap }}><View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><Round icon="more" label={t('menu')} onPress={() => open('menu')} /></View><Now state="tell">{t('now.end')}</Now></View>
        {me && mine && <View style={{ alignItems: 'center', gap: space.gap }}><Keys frames={[{ scale: .7, opacity: 0 }, { at: .6, scale: 1.05 }, {}]} ms={520}><Face p={me} size={104} ring="ring" /><View style={{ position: 'absolute', left: '50%', top: '50%' }}><Burst far={150} n={20} ms={1400} /></View></Keys><View style={{ gap: 2 }}><Say tone="mut" center>{t('f.you')}</Say><Say kind="hero" center>{one(mine, L)}</Say></View></View>}
        {any && <Board of={S.players.map(p => ({ p, pts: p.pts }))} me={s.me} />}
        <HousesTonight />
        {any && real && <Saved />}
        {any && real && !FRIENDS && (!S.grp || S.grp.f) && <Card rows>{cloud.user ? <Row start={<Icon name="tick" tone="acc" />} title={r('save.ok')} /> : <Row start={<Icon name="rank" tone="acc" />} title={r('save.go')} sub={r('save.b')} more onPress={() => open('save')} />}</Card>}
        <Drawings />
        <View style={{ gap: space.gap }}><Say kind="h2">{t('f.t')}</Say><Card rows>{S.players.filter(p => p.id !== s.me).map(p => <Row key={p.id} start={<Face p={p} size={40} />} title={one(S.titles?.[p.id] ?? ['', ''], L)} sub={p.name} />)}</Card></View>
      </Screen>
      {Platform.OS !== 'web' && <View style={{ position: 'absolute', left: -2000, top: 0 }}><View ref={poster} collapsable={false}><Poster night={night} /></View></View>}
      <Floating />
    </>
  );
}
