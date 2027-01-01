import { useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSession } from '../../net';
import { useT } from '../../words';
import { Btn, Link } from '../Btn';
import { Peek } from '../Peek';
import { Press } from '../Press';
import { Say } from '../Say';
import { Sheet as Panel } from '../Sheet';
import { space } from '../theme';
import { toast } from '../Toast';
import { album, type Drawn } from './album';
import { Ink } from './Ink';
import { GHOST, INK, PAPER } from './look';
import { Paper, Sheet } from './Paper';
import { shareDrawings } from './picture';
import * as words from './words';

/** The night's drawings in a row, to look at again and to share. Nothing if there are none. */
export function Drawings() {
  const s = useSession(), S = s.S!, { t, L } = useT(words), list = useMemo(() => album.of(S.nightId), [S.nightId, S.phase, S.night.length]), [at, setAt] = useState<Drawn | null>(null), [open, show] = useState(false), [again, go] = useState(0), one = useRef<any>(null), all = useRef<any>(null);
  if (!list.length) return null;
  const share = (l: Drawn[], ref: any) => shareDrawings(l, ref, t('album'), name => t('by', { name }), L).then(r => { if (r !== 'sent') toast(t(r), r === 'saved' ? 'tick' : undefined); });
  return (
    <View style={{ gap: space.gap }}>
      <Say kind="h2">{t('album')}</Say>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.side }} contentContainerStyle={{ gap: space.gap, paddingHorizontal: space.side }}>{list.map(d => <Press key={d.k} label={`${d[L]}. ${t('by', { name: d.name })}`} onPress={() => { setAt(d); show(true); }} look={{ width: 132, gap: 4 }}><Sheet side={132}><Ink small lines={d.lines} /></Sheet><Say kind="meta" bold lines={2} most={1.2}>{d[L]}</Say><Say kind="meta" tone="mut" lines={1} most={1.2}>{d.name}</Say></Press>)}</ScrollView>
      <Link icon="share" onPress={() => share(list, all.current)}>{t('share.all')}</Link>
      <Panel open={open} onClose={() => show(false)} title={t('album')} foot={<><Btn icon="share" onPress={() => at && share([at], one.current)}>{t('share')}</Btn><Link center onPress={() => go(n => n + 1)}>{t('again')}</Link></>}>
        {at && <View style={{ gap: space.gap }}><View style={{ height: 300 }}><Paper key={at.k + again} lines={at.lines} how={Math.min(3200, 900 + at.lines.length * 120)} label={at[L]} /></View><Peek kind="h2" en={at.en} ar={at.ar} /><Say tone="mut">{t('by', { name: at.name })}</Say></View>}
      </Panel>
      {Platform.OS !== 'web' && <View style={{ position: 'absolute', left: -3000, top: 0 }}>{at && <View ref={one} collapsable={false}><Poster list={[at]} /></View>}<View ref={all} collapsable={false}><Poster list={list} title={t('album')} /></View></View>}
    </View>
  );
}
/** The same picture as picture.web.ts, for the app to photograph. */
function Poster({ list, title }: { list: Drawn[]; title?: string }) {
  const { L } = useT(), cols = list.length === 1 ? 1 : list.length > 6 ? 3 : 2, side = (360 - 26 - (cols - 1) * 9) / cols;
  return <View style={{ width: 360, padding: 13, gap: 10, backgroundColor: PAPER }}>{title ? <Say kind="h2" center most={1} style={{ color: INK[0] }}>{title}</Say> : null}<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>{list.map(d => <View key={d.k} style={{ width: side, alignItems: 'center' }}><Sheet side={side}><Ink small lines={d.lines} /></Sheet><Say kind={cols === 1 ? 'h2' : 'body'} bold center lines={1} most={1} style={{ color: INK[0] }}>{d[L]}</Say><Say kind="meta" center lines={1} most={1} style={{ color: GHOST }}>{d.name}</Say></View>)}</View></View>;
}
