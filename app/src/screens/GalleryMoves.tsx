import { useState } from 'react';
import { View } from 'react-native';
import { Btn, Card, CardBack, CardFront, Chip, Chips, feel, prepare, rolling, Say, space } from '../ui';
import type { Feel } from '../ui/feel';
import { Arrive, Burst, Count, Flip, Fly, Nudge } from '../ui/moves';
import { useT } from '../words';
import * as words from './gallery.words';

const ALL: Feel[] = ['tap', 'pick', 'deal', 'flip', 'good', 'bad', 'turn', 'tick', 'win', 'hit', 'whoosh', 'cup', 'net'];
/** Every sound and every movement, to hear and see one at a time. */
export function GalleryMoves() {
  const { t } = useT(words), [up, setUp] = useState(true), [n, setN] = useState(120), [go, setGo] = useState({ fly: 0, nudge: 0, burst: 0, come: 0 }), more = (k: keyof typeof go) => setGo(g => ({ ...g, [k]: g[k] + 1 })), [many, setMany] = useState(0);
  return (
    <View style={{ gap: space.gap }}>
      <Say kind="h2">{t('hear')}</Say>
      <Chips>{ALL.map(k => <Chip key={k} onPress={() => { prepare([k]); feel(k); }}>{k}</Chip>)}<Chip onPress={() => { prepare(['roll']); setTimeout(rolling(), 2000); }}>roll</Chip></Chips>
      <Say kind="h2">{t('moves')}</Say>
      <Card style={{ minHeight: 170, overflow: 'hidden' }}>
        <View style={{ height: 130 }}>
          <View style={{ position: 'absolute', left: 20, top: 10 }}><Flip up={up} front={<CardFront sign={1} v="7" width={64} />} back={<CardBack width={64} />} /></View>
          <View style={{ position: 'absolute', left: 110, top: 22 }}><Nudge go={go.nudge}><Count n={n} kind="code" /></Nudge></View>
          <View style={{ position: 'absolute', left: 160, top: 60 }}><Burst go={go.burst} /></View>
          {go.fly > 0 && <Fly key={go.fly} from={{ x: 20, y: 10, turn: -8 }} to={{ x: 230, y: 20, turn: 14 }}><CardBack width={64} /></Fly>}
          {Array.from({ length: many }, (_, i) => <Fly key={i} delay={(i % 20) * 90} from={{ x: (i * 41) % 260, y: -20 }} to={{ x: (i * 67) % 260, y: 60, turn: i * 20 }} ms={1400} onDone={i === many - 1 ? () => setMany(0) : undefined}><CardBack width={44} /></Fly>)}
        </View>
      </Card>
      <Chips><Chip onPress={() => { feel('flip'); setUp(u => !u); }}>Flip</Chip><Chip onPress={() => { feel('deal'); more('fly'); }}>Fly</Chip><Chip onPress={() => setN(x => x + 340)}>Count</Chip><Chip onPress={() => { feel('bad'); more('nudge'); }}>Nudge</Chip><Chip onPress={() => { feel('win'); more('burst'); }}>Burst</Chip><Chip onPress={() => more('come')}>Arrive</Chip></Chips>
      <View key={go.come} style={{ flexDirection: 'row', gap: space.small }}><Arrive>{[0, 1, 2, 3].map(i => <CardFront key={i} sign={i as 0} v={String(i + 2)} width={48} />)}</Arrive></View>
      <Btn kind="quiet" onPress={() => setMany(60)}>{t('sixty')}</Btn>
    </View>
  );
}
