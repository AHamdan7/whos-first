import { useEffect, useState } from 'react';
import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { Ease } from './Ease';
import { FadeOut } from './Glow';
import { time, useTheme } from './theme';

// See-through where the cloth is, so a plain colour behind it becomes the table. How they're made: docs/look/README.md.
const PICS: Record<string, ImageSourcePropType> = {
  'room-dark-walnut': require('../../assets/rooms/room-dark-walnut.webp'), 'room-dark-oak': require('../../assets/rooms/room-dark-oak.webp'), 'room-dark-black': require('../../assets/rooms/room-dark-black.webp'),
  'room-light-walnut': require('../../assets/rooms/room-light-walnut.webp'), 'room-light-oak': require('../../assets/rooms/room-light-oak.webp'), 'room-light-black': require('../../assets/rooms/room-light-black.webp'),
  'table-dark-walnut': require('../../assets/rooms/table-dark-walnut.webp'), 'table-dark-oak': require('../../assets/rooms/table-dark-oak.webp'), 'table-dark-black': require('../../assets/rooms/table-dark-black.webp'),
  'table-light-walnut': require('../../assets/rooms/table-light-walnut.webp'), 'table-light-oak': require('../../assets/rooms/table-light-oak.webp'), 'table-light-black': require('../../assets/rooms/table-light-black.webp'),
};
/** How wide each picture is for its height. */
export const SHAPE = { room: 390 / 470, table: 390 / 844 } as const;

/** The lounge itself, in this person's table colour, wood and light. `room`: the top of Home, fading into the page. `table`: the card table from above, edge to edge.
 *  It fills whatever it's put in. The colour changes at once, and softly; a new picture shows when it has arrived. */
export function RoomPicture({ what, fade = what === 'room', stretch, style }: { what: 'room' | 'table'; fade?: boolean; /** Fills its place exactly, even if that's another shape. */ stretch?: boolean; style?: StyleProp<ViewStyle> }) {
  const { color: c, dark, lounge } = useTheme(), want = `${what}-${dark ? 'dark' : 'light'}-${lounge.wood}`, [come, setCome] = useState<string[]>([]), have = come.length > 0, [cloth, setCloth] = useState(c.table);
  const full = { position: 'absolute', top: 0, bottom: fade ? 3 : 0, left: 0, right: 0 } as const;       // where it fades away, nothing of it may reach the very edge: between two rows of dots that leaves a hairline
  useEffect(() => setCome(all => all.includes(want) && all.at(-1) !== want ? [want] : all), [want]);       // back to one that was just there
  useEffect(() => { const w = setTimeout(() => setCloth(c.table), have ? time.cloth : 0); return () => clearTimeout(w); }, [c.table, have]);
  return (
    <View aria-hidden style={[full, { bottom: 0, backgroundColor: fade ? c.bg : c.surf2, overflow: 'hidden' }, style]}>
      {have && <View style={[full, { backgroundColor: cloth }]} />}
      {have && cloth !== c.table && <Ease key={c.table} from={{ opacity: 0 }} to={{}} ms={time.cloth} style={[full, { backgroundColor: c.table }]} />}
      {[...new Set([...come, want])].map(k => (       // the old one stays underneath until the new one has faded in over it
        <Ease key={k} from={{ opacity: 0 }} to={{ opacity: come.includes(k) ? 1 : 0 }} ms={time.cloth} style={full} onDone={() => setCome(all => all.length > 1 && all.at(-1) === k ? [k] : all)}>
          <Image source={PICS[k]} onLoad={() => setCome(all => all.includes(k) ? all : [...all, k])} resizeMode={stretch ? 'stretch' : 'cover'} style={{ width: '100%', height: '100%' }} accessible={false} />
        </Ease>))}
      {fade && <FadeOut from={.58} to={.88} />}
    </View>
  );
}

/** Fetches the picture of the table without showing it, so it's there when the cards come out. */
export const TableSoon = () => { const { dark, lounge } = useTheme(); return <View aria-hidden style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}><Image source={PICS[`table-${dark ? 'dark' : 'light'}-${lounge.wood}`]} style={{ width: 1, height: 1 }} accessible={false} /></View>; };
