import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { pics } from '../../net/pics';
import { Icon, Say } from '../../ui';
import { TurnOver } from '../../ui/moves';
import { useT } from '../../words';
import { PRINT } from './look';
import * as words from './words';

/** A printed photo with a white edge, as large as fits. It arrives face down and turns over, unless it's `still`. */
export function Print({ p, pk, still }: { p: string; pk: string; still?: boolean }) {
  const { t } = useT(words), [, heard] = useState(0), [ratio, setRatio] = useState<number | null>(null), [box, set] = useState({ w: 0, h: 0 }), u = pics.show(p, pk);
  useEffect(() => pics.hear(() => heard(n => n + 1)), []);
  useEffect(() => { let on = true; if (u) Image.getSize(u, (w, h) => on && setRatio(w && h ? Math.max(.6, Math.min(1.7, w / h)) : 1), () => on && setRatio(1)); return () => { on = false; }; }, [u]);
  const edge = Math.max(7, Math.min(box.w, box.h) * .035), r = ratio ?? 1, h = Math.min(box.h - edge * 5 - 8, (box.w - edge * 2 - 34) / r), w = h * r, look = { width: w + edge * 2, height: h + edge * 4.5, backgroundColor: PRINT.edge, borderRadius: 4, borderWidth: 1, borderColor: PRINT.line, padding: edge } as const;
  const front = <View accessible accessibilityRole="image" accessibilityLabel={t('photo')} style={look}>{u && <Image source={{ uri: u }} style={{ width: w - 2, height: h - 2, borderRadius: 2 }} resizeMode="cover" />}</View>, back = <View style={[look, { alignItems: 'center', justifyContent: 'center' }]}><Say kind="hero" most={1} style={{ color: PRINT.pencil }}>؟ ?</Say></View>;
  return (
    <View onLayout={e => { const l = e.nativeEvent.layout; if (Math.abs(l.width - box.w) > 1 || Math.abs(l.height - box.h) > 1) set({ w: l.width, h: l.height }); }} style={{ flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' }}>
      {box.h < 60 ? null : !u || ratio === null ? <View style={{ alignItems: 'center', gap: 8 }}><Icon name="camera" tone="mut" size={28} /><Say tone="mut">{t('coming')}</Say></View> : <View style={{ transform: [{ rotate: '-1.6deg' }] }}>{still ? front : <TurnOver front={front} back={back} ms={700} delay={450} />}</View>}
    </View>
  );
}
