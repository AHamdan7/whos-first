import { useEffect, useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useT } from '../words';
import { Round } from './Btn';
import { Ease } from './Ease';
import { Say } from './Say';
import { size, space, useTheme } from './theme';

/** When this step ends on the room's clock, and how long it was. `left` is what remained when the master paused. */
export type Clock = { end: number; dur: number; paused?: boolean; left?: number };
const LAST = 10;       // seconds: from here it's a number

/** Game, round, time left and the menu. The room draws it above every game; a game never does. */
export function TopBar({ game, round, of, clock, still, now = Date.now, onMenu, onLeave, extra }: { game: string; round?: number; of?: number; clock?: Clock | null; /** Only the line, without the last seconds as a number. */ still?: boolean; now?: () => number; onMenu?(): void; onLeave?(): void; /** Another button, before the menu. */ extra?: ReactNode }) {
  const { color: c } = useTheme(), { t } = useT(), { width } = useWindowDimensions(), secs = useSecs(still ? null : clock, now), line = clock?.paused ? t('now.paused') : round && of && of > 1 ? t('round', { n: round, of }) : '';
  return (
    <View style={{ gap: space.small }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small, zIndex: 2 }}>
        {onLeave && <Round icon="x" label={t('leave')} onPress={onLeave} />}
        <View style={{ flex: 1, paddingHorizontal: onLeave ? 0 : 4 }}>
          <Say kind={width < 360 && game.length > 14 ? 'body' : 'h3'} bold lines={1} most={width < 360 ? 1 : 1.3}>{game}</Say>
          {line ? <Say kind="meta" tone="mut" lines={1} num most={secs !== null && secs <= LAST ? 1 : 1.3}>{line}</Say> : null}
        </View>
        {secs !== null && secs <= LAST && (
          <View accessible accessibilityRole="timer" accessibilityLabel={t('secs', { n: secs })} style={{ minWidth: size.tap, height: size.tap, paddingHorizontal: 8, borderRadius: size.tap / 2, borderWidth: 2, borderColor: c.ring, backgroundColor: c.surf, alignItems: 'center', justifyContent: 'center' }}>
            <Say kind="h2" num>{secs}</Say>
          </View>)}
        {extra}
        {onMenu && <Round icon="more" label={t('menu')} onPress={onMenu} />}
      </View>
      {clock ? <Bar clock={clock} now={now} /> : <View style={{ height: 4 }} />}
    </View>
  );
}

function Bar({ clock: { end, dur, paused, left }, now }: { clock: Clock; now: () => number }) {
  const { color: c } = useTheme(), { rtl } = useT(), [wide, setWide] = useState(0), rest = Math.max(0, Math.min(dur, paused ? left ?? 0 : end - now())), way = rtl ? 1 : -1, x = way * wide * (1 - rest / Math.max(1, dur));
  return (
    <View aria-hidden onLayout={e => setWide(e.nativeEvent.layout.width)} style={{ height: 4, borderRadius: 2, backgroundColor: c.surf2, overflow: 'hidden' }}>
      {wide > 0 && <Ease key={`${end} ${paused} ${wide} ${rtl}`} steady from={{ x }} to={{ x: paused ? x : way * wide }} ms={paused ? 0 : rest} style={{ height: 4, width: wide, borderRadius: 2, backgroundColor: c.ring }} />}
    </View>
  );
}

/** Whole seconds left, changing only when they do. */
function useSecs(clock: Clock | null | undefined, now: () => number) {
  const read = () => !clock || !clock.dur ? null : Math.max(0, Math.ceil((clock.paused ? clock.left ?? 0 : clock.end - now()) / 1000 - .02)), [secs, set] = useState(read);
  useEffect(() => {
    let w: ReturnType<typeof setTimeout>;
    const turn = () => { const s = read(); set(s); if (!clock || clock.paused || !s) return; const ms = clock.end - now(); w = setTimeout(turn, s > LAST + 1 ? ms - (LAST + 1) * 1000 : Math.max(30, ms - (s - 1) * 1000)); };
    turn(); return () => clearTimeout(w);
  }, [clock?.end, clock?.dur, clock?.paused, clock?.left]);
  return secs;
}
