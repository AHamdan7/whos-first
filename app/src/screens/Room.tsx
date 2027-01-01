import { Component, lazy, Suspense, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { factsOf, gameOf, nameOf } from '../games';
import type { Game, GameProps } from '../games/types';
import { useSession } from '../net';
import { loadStage } from '../stage/load';
import { Btn, feel, Now, Say, Screen, size, space, TopBar, useTheme, TableSoon } from '../ui';
import { TableFloor } from '../ui/table/Floor';
import { useT } from '../words';
import * as words from './play.words';
import { Floating, ReactBtn } from './Reactions';
import { Ready } from './Ready';
import { RoomLine } from './RoomLine';
import type { Open } from './RoomSheets';
import { Sides } from './Sides';

/** A game that's on. The bar at the top, the line that says what to do, reactions and watching are the same for all of them; the game draws its own middle. */
export function Room({ open }: { open(at: Open): void }) {
  const s = useSession(), g = s.S!.g!, game = gameOf(nameOf(s.S!)), menu = () => open('menu'), sport = !!game?.load; useEffect(() => { if (sport) loadStage().then(() => game!.load!()).catch(() => {}); }, [sport]);       // the drawing engine is on its way while people say they're in
  const extra = s.S!.players.length > 1 ? <ReactBtn /> : undefined;
  if (!game) return <Broken />;
  return <>{g.step === 'who' ? <Ready game={game} menu={menu} extra={extra} /> : g.step === 'intro' ? <Sides game={game} menu={menu} extra={extra} /> : <Playing key={game.id} game={game} menu={menu} extra={extra} />}{game.table && (g.step === 'who' || g.step === 'intro') && <TableSoon />}<Floating /></>;
}

function Playing({ game, menu, extra }: { game: Game; menu(): void; extra?: ReactNode }) {
  const s = useSession(), S = s.S!, [look, setLook] = useState<number | null>(null), [behind, back] = useState<ReactNode>(null), g = game.see ? game.see(S.g!, s.me, look) : S.g!, { t } = useT(words), { t: n } = useT(game.words), { dark } = useTheme(), spare = (g.spare ?? 0) as number, [tries, retry] = useState(0), Play = useMemo(() => game.Screen ?? late(game), [game, tries]), me = s.me;
  const props: GameProps = { S: S as GameProps['S'], g, dark, me, role: s.role, mine: s.mine, boss: s.isMaster, act: (a, slot) => s.act(a, slot), now: s.now, out: () => s.clock.err, look, setLook, back }, key = `${g.tok.split('.')[1]}.${game.keep ? game.keep(g) : g.round + g.step}`;
  useTicks(g, game.due ? game.due(g, s.me) : !g.got.includes(s.me));
  return (
    <Screen tone="room" glow={!game.table && !behind} behind={game.table ? <TableFloor /> : behind}>
      <View style={{ gap: space.small, zIndex: 10 }}><TopBar game={n(g.title ?? 'name', { n: g.n ?? 0 })} round={g.round} of={g.of} clock={g.timed && g.step !== 'best' ? { end: g.end - spare, dur: g.dur - spare, paused: g.paused, left: Math.max(0, (g.left ?? 0) - spare) } : null} still={game.clock} now={s.now} onMenu={menu} extra={extra} /><RoomLine /></View>
      <View style={{ flex: 1, gap: space.gap }}>
        {g.paused ? <Paused /> : <Guard key={key} t={t} again={() => retry(n => n + 1)}><Suspense fallback={<Coming />}><Play {...props} /></Suspense></Guard>}
      </View>
      {s.role === 'watcher' && <Watching />}
    </Screen>
  );
}

// The sports: the drawing engine first, then the game. Lost the connection? It tries again until it's there.
const late = (game: Game): ComponentType<GameProps> => lazy(async () => { for (let n = 0; ; n++) try { await loadStage(); return await game.load!(); } catch (e) { if (n > 20) throw e; await new Promise(r => setTimeout(r, Math.min(6000, 700 * (n + 1)))); } });
function Coming() {
  const { t } = useT(words), { color: c } = useTheme(), [slow, set] = useState(false); useEffect(() => { const w = setTimeout(() => set(true), 9000); return () => clearTimeout(w); }, []);
  return <><Now state="wait">{t('now.ready')}</Now><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid }}><ActivityIndicator color={c.acc} /><Say tone="mut" center>{t(slow ? 'slow' : 'loading')}</Say></View></>;
}

function Paused() {
  const s = useSession(), { t } = useT(words);
  return <><Now state="wait">{t('now.paused')}</Now><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.mid }}><Say kind="h1" center>{t('now.paused')}</Say><Say tone="mut" center>{t('paused.b')}</Say>{s.isMaster && <Btn fit icon="play" onPress={() => s.room.pause()}>{t('resume')}</Btn>}</View></>;
}

/** Under a game, for someone who isn't in it: a way in, if the game has room for them. */
function Watching() {
  const s = useSession(), g = s.S!.g!, { t } = useT(words), { color: c } = useTheme(), full = g.full?.includes(s.me), can = g.late && !full && s.S!.players.length - g.sit.length < factsOf(nameOf(s.S!)).max && !(g.id === 'family' && !g.fun && s.S!.quiz?.by === s.me);
  return <View style={{ minHeight: size.tap + 8, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingStart: space.mid, paddingEnd: 4, paddingVertical: 4, borderRadius: 26, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Say tone="mut" style={{ flex: 1 }}>{t(full ? 'full' : can ? 'watching' : 'next')}</Say>{can && <Btn fit kind="quiet" onPress={() => s.act({ join: 1 }, 'join')}>{t('join')}</Btn>}</View>;
}

/** The last five seconds, for whoever still has to answer. */
function useTicks(g: GameProps['g'], due: boolean) {
  const s = useSession(), want = g.timed && !g.paused && g.dur > 9000 && g.dur < 9e5 && s.role === 'player' && due;
  useEffect(() => { if (!want) return; const left = g.end - s.now(), l = [5, 4, 3, 2, 1].map(n => left - n * 1000).filter(ms => ms > 0).map(ms => setTimeout(() => feel('tick'), ms)); return () => l.forEach(clearTimeout); }, [want, g.end]);
}

/** If a game breaks on one phone, that phone gets a button to put it right, and nobody else notices. */
class Guard extends Component<{ children: ReactNode; t: (k: 'oops' | 'oops.b' | 'oops.go') => string; /** Something that failed to arrive is fetched anew. */ again(): void }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError = () => ({ bad: true });
  componentDidCatch(e: unknown) { console.error(e); }
  render() {
    if (!this.state.bad) return this.props.children; const { t } = this.props;
    return <><Now state="wait">{t('oops')}</Now><View style={{ flex: 1, justifyContent: 'center', gap: space.mid }}><Say tone="mut" center>{t('oops.b')}</Say><Btn icon="again" onPress={() => { this.props.again(); this.setState({ bad: false }); }}>{t('oops.go')}</Btn></View></>;
  }
}
/** A game this copy of the app doesn't know: someone has an older one open. */
function Broken() { const { t } = useT(words); return <Screen tone="room" glow><Now state="wait">{t('loading')}</Now></Screen>; }
