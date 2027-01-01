import { useEffect, useState, type ReactNode } from 'react';
import { Image, Platform, useWindowDimensions, View } from 'react-native';
import { pics } from '../../net/pics';
import { useT } from '../../words';
import { Ease } from '../Ease';
import { Icon } from '../Icon';
import { Keys } from '../moves/Keys';
import { Peek } from '../Peek';
import { Press } from '../Press';
import { Say } from '../Say';
import { radius, space, useTheme } from '../theme';
import { useTight } from './Page';
import * as words from './words';

export type Words = { en: string; ar: string };
/** A short screen: a small phone, or a browser with its bars showing. Everything is a little smaller, so that all the answers can be seen at once. */
export const useLow = () => useWindowDimensions().height < 720;
/** A question, large, with what it's about above it and its picture below. In its other language too, if it has one. `alone`: it stands in the middle of the space, for reading, and goes to the top when the answers come. */
export function Question({ q, tag, double, alone, room = 0, small, children }: { q: Words; tag?: string; double?: string; alone?: boolean; /** How high the space is. */ room?: number; small?: boolean; children?: ReactNode }) {
  const low = useLow(), tight = useTight(), [tall, setTall] = useState(0), long = Math.max(q.en.length, q.ar.length), from = small || long > (low ? 50 : 90) ? 2 : low || long > 60 ? 1 : 0, kind = (['ask', 'h1', 'h2', 'h3'] as const)[Math.min(3, from + (tight > 2 ? 2 : tight ? 1 : 0))], most = tight > 2 ? 1.15 : tight > 1 ? 1.3 : undefined, y = alone && tall && room ? Math.max(0, (room - tall) * .4) : 0, ready = !alone || tall > 0 && room > 0, { color: c } = useTheme();
  return (
    <Ease to={{ y, opacity: ready ? 1 : 0 }} ms={420}>
      <View onLayout={e => setTall(e.nativeEvent.layout.height)} style={{ gap: tight ? space.small : space.gap }}>
        {(tag && tight < 3 || double) && <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.small }}>{tag && tight < 3 ? <Say kind="meta" bold tone="acc">{tag}</Say> : null}{double ? <View style={{ backgroundColor: c.cta, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 4 }}><Say kind="meta" bold tone="ctai">{double}</Say></View> : null}</View>}
        {q.en === q.ar ? <Say kind={kind} most={most}>{q.en}</Say> : <Peek kind={kind} most={most} {...q} />}
        {children}
      </View>
    </Ease>
  );
}

/** A question's picture. `blur`: it clears slowly, from 1 to 0 over the time there is (`left`, from 1 to 0, right now). A tap makes it bigger. */
export function Picture({ p, pk, blur, left }: { p: string; pk?: string; /** Still blurred. */ blur?: boolean; left?(): number }) {
  const { color: c } = useTheme(), { t } = useT(words), [, heard] = useState(0), [ratio, setRatio] = useState(1.5), [big, setBig] = useState(false), [fog, setFog] = useState(blur ? 1 : 0), [wide, setWide] = useState(0), u = pics.show(p, pk);
  useEffect(() => pics.hear(() => heard(n => n + 1)), []);
  useEffect(() => { let on = true; if (u) Image.getSize(u, (w, h) => on && w && h && setRatio(w / h), () => {}); return () => { on = false; }; }, [u]);
  useEffect(() => { if (!blur) { setFog(0); return; } const look = () => setFog(left ? Math.max(0, Math.min(1, left())) : 1); look(); const w = setInterval(look, 300); return () => clearInterval(w); }, [blur, !!left]);
  const low = useLow(), tight = useTight(), most = big ? 460 : tight > 1 ? 84 : low || tight ? 128 : 190, h = wide ? Math.min(most, wide / ratio) : most, w = wide ? Math.min(wide, h * ratio) : undefined;
  return (
    <View onLayout={e => setWide(e.nativeEvent.layout.width)} style={{ alignItems: 'center' }}>
      {u ? <Press again off={blur} role="imagebutton" label={t(big ? 'smaller' : 'bigger')} onPress={() => setBig(!big)} look={{ width: w, height: h, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: c.surf2 }}>
        <Image source={{ uri: u }} blurRadius={fog ? fog * (Platform.OS === 'web' ? 22 : 26) : 0} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      </Press> : <View style={{ width: '100%', height: 150, borderRadius: radius.panel, backgroundColor: c.surf2, alignItems: 'center', justifyContent: 'center', gap: space.small }}><Icon name="camera" tone="mut" size={26} /><Say kind="meta" tone="mut">{t('picture')}</Say></View>}
    </View>
  );
}

/** What's told afterwards: the story, or what a saying means. */
export function Story({ children }: { children: Words }) {
  const { color: c } = useTheme();
  return <Keys frames={[{ y: 14, opacity: 0 }, {}]} ms={380} delay={900}><View style={{ padding: space.mid, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>{children.en === children.ar ? <Say kind="h3">{children.en}</Say> : <Peek kind="h3" {...children} />}</View></Keys>;
}
