import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { FadeOut } from '../Glow';
import { Icon } from '../Icon';
import { Press } from '../Press';
import { through } from '../through';
import { space, useTheme } from '../theme';
import { useT } from '../../words';
import * as words from './words';

const Tight = createContext(0);
/** How tightly this page has to be set so that everything can be seen at once: 0 when there's room, up to 3 on a small phone with large letters. */
export const useTight = () => useContext(Tight);

/** What lies between the line that says what to do and the bottom of the screen. `fit`: what it's about; for as long as that's the same, whatever doesn't fit is set more tightly, step by step. What still doesn't slides, and an arrow says there's more. Call the function it gives with the end of what must be seen. */
export function Page({ children, onRoom, fit, arrow = true }: { /** False: what's further down can wait. */ arrow?: boolean; children(show: (top: number, end: number) => void): ReactNode; onRoom?(height: number): void; fit?: string | number }) {
  const { t } = useT(words), { color: c } = useTheme(), at = useRef<ScrollViewInstance>(null), [room, setRoom] = useState(0), [need, setNeed] = useState(0), [y, setY] = useState(0), [tight, setTight] = useState(0), last = useRef(0);
  const show = (top: number, end: number) => { const by = top + end + space.mid + 12 - room; if (room && by > 0) at.current?.scrollTo({ y: by, animated: true }); };
  useEffect(() => { setTight(0); setNeed(0); setY(0); at.current?.scrollTo({ y: 0, animated: false }); }, [fit]);
  const over = room > 0 && need - space.group + 8 > room, more = arrow && over && y + room < need - space.group - 24 && (fit === undefined || tight === 3);
  useEffect(() => { if (over && fit !== undefined && tight < 3) { setTight(tight + 1); setNeed(0); } }, [over, need]);
  useEffect(() => { const w = setTimeout(() => setNeed(n => n || last.current), 90); return () => clearTimeout(w); }, [tight, fit]);       // a step that changed nothing isn't measured again by itself
  return (
    <View style={{ flex: 1, marginHorizontal: -space.small }}>
      <ScrollView ref={at} style={{ flex: 1 }} onLayout={e => { const h = e.nativeEvent.layout.height; setRoom(h); onRoom?.(h); }} onContentSizeChange={(_, h) => { last.current = h; setNeed(h); }} onScroll={e => setY(e.nativeEvent.contentOffset.y)} scrollEventThrottle={60} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: tight ? space.gap : space.mid, paddingHorizontal: space.small, paddingTop: space.small, paddingBottom: space.group }}>
        <Tight.Provider value={tight}>{children(show)}</Tight.Provider></ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 22, pointerEvents: 'none' }}><FadeOut from={0} to={1} /></View>
      {more && <View style={[{ position: 'absolute', left: 0, right: 0, bottom: -4, alignItems: 'flex-end' }, through]}><Press label={t('below')} onPress={() => at.current?.scrollTo({ y: y + room * .7, animated: true })} look={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cta, borderWidth: 2, borderColor: c.bg }}><Icon name="down" tone="ctai" size={22} /></Press></View>}
    </View>
  );
}
