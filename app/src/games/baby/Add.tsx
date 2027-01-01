import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { useSession } from '../../net';
import { pickPhoto, shrinkPhoto } from '../../net/photo';
import { pics } from '../../net/pics';
import { Btn, Card, feel, Icon, Link, Row, Say, space } from '../../ui';
import { useT } from '../../words';
import { PRINT } from './look';
import * as words from './words';

/** Putting in a photo of yourself as a baby, before the game. Only its owner ever sees it here. `bare`: without a card round it, on the game's own page. */
export function Add({ bare }: { bare?: boolean }) {
  const s = useSession(), S = s.S!, { t } = useT(words), my = s.baby(), n = S.baby?.pics.length ?? 0, [busy, set] = useState(false), [note, setNote] = useState<'bad' | 'denied' | null>(null), [, heard] = useState(0), [wide, open] = useState(!!bare), u = my ? pics.show(my.p, my.pk) : undefined, here = S.players.some(p => p.id === s.me);
  useEffect(() => pics.hear(() => heard(n => n + 1)), []);
  const pick = async (from: 'photos' | 'back') => { setNote(null); const r = await pickPhoto(from); if (!r) return; if (r === 'bad' || r === 'no') return setNote(r === 'no' ? 'denied' : 'bad'); set(true); try { const x = pics.add(await shrinkPhoto(r), true); if (x?.pk) { s.addBaby({ p: x.p, pk: x.pk }); feel('good'); } else setNote('bad'); } catch { setNote('bad'); } finally { set(false); } };
  const inside = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}>
        {u ? <View style={{ padding: 3, backgroundColor: PRINT.edge, borderRadius: 3, transform: [{ rotate: '-3deg' }] }}><Image source={{ uri: u }} style={{ width: 52, height: 52, borderRadius: 2 }} /></View> : <Icon name="photo" tone="acc" />}
        <View style={{ flex: 1, gap: 2 }}><Say kind="h3">{t(my ? 'have' : 'add')}</Say><Say kind="meta" tone="mut">{[my ? '' : t('add.b'), n ? t('n', { n }) : ''].filter(Boolean).join(' ')}</Say></View>
      </View>
      {busy ? <Say tone="mut" center>{t('busy')}</Say> : my ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.group }}><Link icon="photo" onPress={() => pick('photos')}>{t('change')}</Link><Link tone="mut" onPress={() => s.addBaby(null)}>{t('remove')}</Link></View>
        : <View style={{ gap: space.small }}><Btn kind="quiet" icon="photo" onPress={() => pick('photos')}>{t('photos')}</Btn><Link center icon="camera" onPress={() => pick('back')}>{t('print')}</Link></View>}
      {note && <Say tone="bad" bold accessibilityLiveRegion="polite">{t(note)}</Say>}
    </>
  );
  if (here && !my && !wide && !busy) return <Card rows><Row start={<Icon name="photo" tone="acc" />} title={t('add')} sub={[t('for'), n ? t('n', { n }) : ''].filter(Boolean).join('. ')} more onPress={() => open(true)} /></Card>;
  return !here ? null : bare ? <View style={{ gap: space.gap }}>{inside}</View> : <Card>{inside}</Card>;
}
