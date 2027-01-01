import { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Player } from '../net/types';
import { teamList } from '../rules/teams.js';
import { Ease, Face, feel, Press, Say, size, space, shortName } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

/** Everyone in the room, in a grid that fits fifteen on one screen. New people drop in, so nobody has to ask "did it work?". */
const small = (name: string, w: number) => [...name].length * 8.6 > w - 4;       // a long name in smaller letters rather than cut
export function RoomPeople({ of, host, me, teams, onPress }: { of: Player[]; host: string; me: string; teams?: { c: string; k: number }[] | null; onPress?(p: Player): void }) {
  const { t } = useT(words), { width } = useWindowDimensions(), met = useRef<Set<string> | null>(null), list = teamList(teams ?? []) as { id: string; name: string }[];
  const first = !met.current; met.current ??= new Set(of.map(p => p.id).filter(id => id !== me)); const fresh = of.filter(p => !met.current!.has(p.id)).map(p => p.id);
  useEffect(() => { if (!fresh.length) return; fresh.forEach(id => met.current!.add(id)); if (!first) feel('pick'); }, [fresh.join()]);
  const wide = Math.min(width, size.page) - 2 * space.side, many = of.length > 8, cols = wide < 300 ? 4 : many ? 5 : 4, d = Math.min(many ? 50 : 58, wide / cols - 12);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: many ? space.gap : space.mid }}>
      {of.map(p => {
        const name = shortName(p.name, of), sub = p.id === host ? t('host') : p.id === me ? t('you') : p.on ? list.find(x => x.id === p.team)?.name ?? '' : t('away'), own = list.find(x => x.id === p.team)?.name;
        const inside = <Ease from={fresh.includes(p.id) ? { y: -46, scale: .5, opacity: 0 } : undefined} to={{}} ms={450} style={{ alignItems: 'center', gap: 5, paddingHorizontal: 2, paddingVertical: 3 }}>
          <Face p={p} size={d} ring={p.id === me ? 'ring' : undefined} away={!p.on} badge={p.id === host ? 'crown' : undefined} />
          <View style={{ alignSelf: 'stretch' }}><Say kind={small(name, wide / cols) ? 'meta' : 'body'} bold center lines={1} most={1.2}>{name}</Say>{sub ? <Say kind="meta" tone="mut" center lines={1} most={1.15}>{list.length && own && p.on ? own : sub}</Say> : null}</View></Ease>;
        return <View key={p.id} style={{ width: `${100 / cols}%` }}>{onPress ? <Press onPress={() => onPress(p)} label={[p.name, sub, own !== sub && own].filter(Boolean).join(', ')}>{inside}</Press> : inside}</View>;
      })}
    </View>
  );
}
