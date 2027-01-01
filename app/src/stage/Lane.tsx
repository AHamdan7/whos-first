import { Canvas, Circle, Group, LinearGradient, RadialGradient, Rect, RoundedRect, Shadow, vec } from '@shopify/react-native-skia';
import { Box, Circle as Round, Vec2, World, type Body } from 'planck';
import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useTheme } from '../ui/theme';
import { WOODS } from '../ui/theme/colours.js';

// A lane from above, with real movement (planck) drawn by Skia. It proves both work on a phone. Task 19 builds the proper stage.
const LANE = 10.5, PIN = .6, BALL = 1.08, HZ = 1 / 120, FAR = 26;
const pins = [0, 1, 2, 3].flatMap(r => Array.from({ length: r + 1 }, (_, i) => Vec2((i - r / 2) * 3.05, 6.5 - r * 1.3 * 1.35)));

function setUp() {
  const w = new World({ gravity: Vec2(0, 0) }), wall = w.createBody();
  for (const x of [-LANE / 2 - 1.2, LANE / 2 + 1.2]) wall.createFixture(new Box(.1, 30, Vec2(x, 15), 0));
  wall.createFixture(new Box(LANE, .1, Vec2(0, -1.5), 0));
  const all: Body[] = pins.map(position => { const b = w.createBody({ type: 'dynamic', position, linearDamping: 1.1, angularDamping: 1 }); b.createFixture(new Round(PIN), { density: 1, restitution: .5, friction: .2 }); return b; });
  const ball = w.createBody({ type: 'dynamic', bullet: true, position: Vec2((Math.random() - .5) * 2, FAR), linearVelocity: Vec2((Math.random() - .5) * 2.4, -27), linearDamping: .06 });
  ball.createFixture(new Round(BALL), { density: 3.4, restitution: .25 });
  return { w, all: [...all, ball] };
}
const places = (all: Body[]) => all.flatMap(b => { const p = b.getPosition(); return [p.x, p.y]; });

export function Lane({ roll, onDone }: { roll: number; onDone(down: number, fps: number): void }) {
  const { width, height } = useWindowDimensions(), { color: c, dark } = useTheme();
  const wide = Math.min(width, 480), k = wide / (LANE + 3.4), at = useSharedValue<number[]>(places(setUp().all));
  useEffect(() => {
    const { w, all } = setUp(), from = performance.now(); let last = from, owed = 0, played = 0, frames = 0, raf = 0;
    const turn = () => {
      const t = performance.now(); owed += Math.min(1, (t - last) / 1000); last = t; frames++;       // a slow phone skips pictures, never part of the roll
      for (; owed >= HZ; owed -= HZ, played += HZ) w.step(HZ, 8, 3);
      at.value = places(all);
      const still = played > 1.5 && all.slice(0, 10).every(b => b.getLinearVelocity().length() < .25);
      if (still || played > 5) return onDone(all.slice(0, 10).filter((b, i) => Vec2.distance(b.getPosition(), pins[i]) > .25).length, Math.round(frames * 1000 / (t - from)));
      raf = requestAnimationFrame(turn);
    };
    raf = requestAnimationFrame(turn);
    return () => cancelAnimationFrame(raf);
  }, [roll]);
  const [, wood, deep] = WOODS.walnut, half = LANE / 2;
  return (
    <Canvas style={{ width, height }}>
      <Group transform={[{ translateX: width / 2 }, { translateY: height * .13 }, { scale: k }]}>
        <Rect x={-half - 1.3} y={-9} width={LANE + 2.6} height={80} color={deep} />
        <Rect x={-half} y={-9} width={LANE} height={80}>
          <LinearGradient start={vec(0, -6)} end={vec(0, 46)} colors={dark ? [wood, '#8A6142', '#3E2A1D'] : ['#C79A6B', '#D9B385', '#B98B5E']} />
        </Rect>
        {Array.from({ length: 6 }, (_, i) => <Rect key={i} x={-half + (i + 1) * LANE / 7} y={-9} width={.045} height={80} color={deep} opacity={.35} />)}
        {pins.map((_, i) => <Thing key={i} at={at} i={i} r={PIN} colours={['#FFFDF6', '#CFC4B2']} />)}
        <Thing at={at} i={10} r={BALL} colours={[dark ? '#5476D6' : '#6F8ED0', c.table, '#0E1733']} />
      </Group>
      <RoundedRect x={0} y={0} width={width} height={height} r={0}>
        <RadialGradient c={vec(width / 2, height * .2)} r={height * .8} colors={dark ? ['#00000000', '#000000C0'] : ['#00000000', '#3A2A1838']} />
      </RoundedRect>
    </Canvas>
  );
}

function Thing({ at, i, r, colours }: { at: SharedValue<number[]>; i: number; r: number; colours: string[] }) {
  const where = useDerivedValue(() => [{ translateX: at.value[i * 2] }, { translateY: at.value[i * 2 + 1] }]);
  return (
    <Group transform={where}>
      <Circle cx={0} cy={0} r={r}>
        <RadialGradient c={vec(-r / 3, -r / 3)} r={r * 1.5} colors={colours} />
        <Shadow dx={.12} dy={.2} blur={.25} color="#00000080" />
      </Circle>
    </Group>
  );
}
