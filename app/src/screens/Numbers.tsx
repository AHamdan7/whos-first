import { View } from 'react-native';
import { gameName } from '../games/names';
import { Card, grouped, Row, Say, space, useTheme } from '../ui';
import { useT } from '../words';
import * as words from './profile.words';
import { bestAt, mostPlayed, type Line } from './standings';

/** Someone's games in numbers: how many, how many won, points a game, what they play most and what they're best at. */
export function Numbers({ l }: { l: Line }) {
  const { t, L } = useT(words), { color: c } = useTheme(), best = bestAt(l), most = mostPlayed(l);
  return (
    <View style={{ gap: space.gap }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {([['n.games', l.played], ['n.wins', l.wins], ['n.avg', l.avg]] as const).map(([k, n]) => (
          <View key={k} accessible accessibilityRole="image" accessibilityLabel={`${t(k)}, ${n}`} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14, paddingHorizontal: 6, borderRadius: 20, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>
            <Say kind="h1" num>{grouped(Math.round(n))}</Say><Say kind="meta" tone="mut" center>{t(k)}</Say>
          </View>))}
      </View>
      {most && <Card rows><Row title={gameName(most, L)} sub={t('n.fav')} />{best && best.id !== most ? <Row title={gameName(best.id, L)} sub={t('n.best')} /> : null}</Card>}
    </View>
  );
}
