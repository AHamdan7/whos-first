import { useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Board, feel, Now, Say, space, useTheme } from '../../ui';
import { Keys, TurnOver } from '../../ui/moves';
import { Won } from '../../ui/quiz';
import { ScrollView } from 'react-native';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Check } from './Check';
import { lettersOf, LetterTile, Tiles, type Letter } from './Tiles';
import { box } from './words';
import * as words from './words';
import { Write } from './Write';

export function Letters(p: GameProps) {
  const { g, role } = p; return g.step === 'spin' ? <Turning {...p} /> : g.step === 'check' ? <Check {...p} /> : g.step === 'tally' ? <Tally {...p} /> : role === 'player' ? <Write {...p} /> : <Look {...p} />;
}
const WAIT = 1300, GAP = 650;       // ms before the first letter turns over, and between them
const Names = ({ of }: { of: string[] }) => { const { t } = useT(words), { color: c } = useTheme(); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.small }}>{of.map(k => <View key={k} style={{ paddingHorizontal: space.gap, paddingVertical: 6, borderRadius: 16, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Say tone="mut">{t(box(k))}</Say></View>)}</View>; };
const useTile = (n: number) => { const { width } = useWindowDimensions(); return Math.min(n > 2 ? 104 : 132, (Math.min(width, 480) - 28 - (n - 1) * space.mid) / Math.max(n, 2)); };

/** The tiles come in face down, think about it, and turn over one by one. */
function Turning({ g }: GameProps) {
  const { t, L } = useT(words), of = lettersOf(g.L as Letter, L), d = useTile(of.length);
  useEffect(() => { const l = of.map((_, i) => setTimeout(() => feel(i === of.length - 1 ? 'good' : 'flip'), WAIT + i * GAP + 200)); feel('deal'); return () => l.forEach(clearTimeout); }, []);
  return (
    <>
      <Now state="watch">{t('now.spin')}</Now>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.big }}>
        <Tiles of={of} d={d} each={(tile, i) => <Keys frames={[{ y: -60, opacity: 0, turn: -6 }, { at: .28 }, { at: .5, turn: 0 }, { at: .6, turn: -2.5 }, { at: .7, turn: 2.5 }, { at: .8, turn: -2 }, { at: .9, turn: 1.5 }, {}]} ms={WAIT + i * GAP} curve="even"><TurnOver front={tile} back={<LetterTile d={d} back />} delay={WAIT + i * GAP} ms={460} /></Keys>} />
        <View style={{ gap: space.gap, alignItems: 'center' }}><Say tone="mut" center>{t('fill')}</Say><Names of={g.cats} /></View>
      </View>
    </>
  );
}

/** For someone who isn't in it, while the others write. */
function Look({ g, S, me }: GameProps) {
  const { t, L } = useT(words), { name } = useWho(S, me), of = lettersOf(g.L as Letter, L), d = useTile(of.length);
  return (
    <>
      <Now state={g.step === 'hold' || g.stop ? 'tell' : 'watch'}>{g.step === 'hold' ? t('now.time') : g.stop ? t('now.stop', { name: name(g.stop) }) : t('now.look')}</Now>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.big }}><Tiles of={of} d={d} /><Names of={g.cats} /></View>
    </>
  );
}

function Tally({ g, S, me, role }: GameProps) {
  const { t } = useT(words), gain = g.gain as Record<string, number>, pts = Object.entries(gain).map(([id, n]) => ({ p: S.players.find(p => p.id === id)!, pts: n })).filter(x => x.p).sort((a, b) => b.pts - a.pts), mine = role === 'player' && gain[me] !== undefined, self = S.players.find(p => p.id === me);
  useEffect(() => { feel(pts[0]?.p.id === me && pts[0].pts > 0 ? 'win' : 'good'); }, []);
  return (
    <>
      <Now hush state="tell">{t('now.sum')}</Now>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: space.gap, paddingBottom: space.small }}><Board climb of={pts} me={role === 'player' ? me : undefined} /></ScrollView>
      {mine ? <Won plus={gain[me]} total={g.pts?.[me] ?? gain[me]} me={self} /> : null}
    </>
  );
}
