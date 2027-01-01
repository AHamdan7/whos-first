import { useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Platform, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import { cutPhoto, type Photo } from '../net/photo';
import { pics } from '../net/pics';
import { Btn, Round, Say, space, toast, useTheme, Way } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

const MOST = 4, clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
/** Moves and zooms a photo inside the circle everyone will see: drag it, pinch it, or use the buttons. Gives back the name it was saved under. */
export function PictureEdit({ photo, onDone, onBack }: { photo: Photo; onDone(id: string): void; onBack(): void }) {
  const { t } = useT(words), { color: c } = useTheme(), { width, height } = useWindowDimensions(), d = Math.min(300, width - 48, height * .42), least = d / Math.min(photo.w, photo.h);
  // Where the circle is on the photo: its middle as a part of the photo, and how far in.
  const [at, setAt] = useState({ x: .5, y: photo.h > photo.w ? .42 : .5, z: 1 }), now = useRef(at), from = useRef({ x: 0, y: 0, far: 0, x0: 0, y0: 0, z0: 1 });
  const put = (n: { x: number; y: number; z: number }) => { const z = clamp(n.z, 1, MOST), s = least * z, rx = d / 2 / (photo.w * s), ry = d / 2 / (photo.h * s); now.current = { z, x: clamp(n.x, rx, 1 - rx), y: clamp(n.y, ry, 1 - ry) }; setAt(now.current); };
  const hand = useMemo(() => {
    const look = (e: GestureResponderEvent) => { const l = e.nativeEvent.touches?.length ? e.nativeEvent.touches : [e.nativeEvent], a = l[0], b = l[1]; return b ? { x: (a.pageX + b.pageX) / 2, y: (a.pageY + b.pageY) / 2, far: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) } : { x: a.pageX, y: a.pageY, far: 0 }; };
    const start = (e: GestureResponderEvent) => { from.current = { ...look(e), x0: now.current.x, y0: now.current.y, z0: now.current.z }; };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false, onPanResponderGrant: start,
      onPanResponderMove: e => { const f = from.current, p = look(e); if (!!p.far !== !!f.far) return start(e); const z = f.far ? clamp(f.z0 * p.far / f.far, 1, MOST) : f.z0, s = least * z; put({ z, x: f.x0 - (p.x - f.x) / (photo.w * s), y: f.y0 - (p.y - f.y) / (photo.h * s) }); },
    });
  }, [photo, d]);
  const s = least * at.z, w = photo.w * s, h = photo.h * s, far = (by: number) => put({ ...now.current, z: now.current.z * by });
  const done = async () => { const side = d / s, b = await cutPhoto(photo, { x: at.x * photo.w - side / 2, y: at.y * photo.h - side / 2, side }).catch(() => ''), p = b ? pics.add(b) : null; p ? onDone(p.p) : toast(t('ph.bad')); };
  return (
    <View style={{ gap: space.group }}>
      <Say tone="mut" center>{t('ph.move')}</Say>
      <Way scene style={{ alignItems: 'center' }}>
        <View {...hand.panHandlers} accessible accessibilityRole="image" accessibilityLabel={t('ph.move')} testID="crop" style={[{ width: d, height: d, borderRadius: d / 2, overflow: 'hidden', backgroundColor: c.surf2 }, Platform.OS === 'web' ? { touchAction: 'none', cursor: 'grab', userSelect: 'none' } as object : null]}>
          <Image source={{ uri: photo.uri }} style={{ position: 'absolute', width: w, height: h, left: d / 2 - at.x * w, top: d / 2 - at.y * h, pointerEvents: 'none' }} accessible={false} />
        </View>
        <View style={{ flexDirection: 'row', gap: space.mid, marginTop: space.mid }}><Round again icon="minus" label={t('ph.out')} onPress={() => far(1 / 1.25)} /><Round again icon="plus" label={t('ph.in')} onPress={() => far(1.25)} /></View>
      </Way>
      <View style={{ gap: space.gap }}><Btn onPress={done}>{t('ph.use')}</Btn><Btn kind="quiet" onPress={onBack}>{t('ph.back')}</Btn></View>
    </View>
  );
}
