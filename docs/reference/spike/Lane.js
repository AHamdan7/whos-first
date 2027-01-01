import { useEffect } from 'react';
import { Canvas, Circle, Group, RoundedRect, LinearGradient, RadialGradient, Shadow, vec } from '@shopify/react-native-skia';
import { useSharedValue, useDerivedValue, useFrameCallback } from 'react-native-reanimated';
import { World, Vec2, Box, Circle as C } from 'planck';
// a bowling lane from above: 10 pins and a ball, real physics on the JS thread, drawn by Skia
const P = 20;
function make() {
  const w = new World({ gravity: Vec2(0, 0) }); const bodies = [];
  const wall = w.createBody(); wall.createFixture(new Box(.1, 20, Vec2(0, 15), 0)); wall.createFixture(new Box(.1, 20, Vec2(18, 15), 0));
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const b = w.createBody({ type: 'dynamic', position: Vec2(9 + (i - r / 2) * 2, 8 - r * 1.7), linearDamping: 1.2, angularDamping: 1 }); b.createFixture(new C(.6), { density: 1, restitution: .55, friction: .2 }); bodies.push(b); }
  const ball = w.createBody({ type: 'dynamic', bullet: true, position: Vec2(9.3, 28), linearVelocity: Vec2(0, -34) }); ball.createFixture(new C(1.1), { density: 4, restitution: .3 }); bodies.push(ball);
  return { w, bodies };
}
function Ball({ pos, i, r }) {
  const t = useDerivedValue(() => [{ translateX: pos.value[i * 2] }, { translateY: pos.value[i * 2 + 1] }]);
  return <Group transform={t}><Circle cx={0} cy={0} r={r}><RadialGradient c={vec(-r / 3, -r / 3)} r={r * 1.4} colors={i === 10 ? ['#5b86e5', '#101a33'] : ['#ffffff', '#b9b2a4']} /><Shadow dx={3} dy={5} blur={6} color="rgba(0,0,0,.45)" /></Circle></Group>;
}
export default function Lane() {
  const pos = useSharedValue(Array(22).fill(0));
  useEffect(() => {
    let g = make(), n = 0, steps = [], frames = [], last = performance.now(), raf;
    const loop = () => { const a = performance.now(); frames.push(a - last); last = a; g.w.step(1 / 60, 8, 3); steps.push(performance.now() - a); pos.value = g.bodies.flatMap(b => { const p = b.getPosition(); return [p.x * P, p.y * P]; }); if (++n % 240 === 0) { globalThis.spike.down = g.bodies.slice(0, 10).filter(b => b.getLinearVelocity().length() > .01 || true).length; g = make(); } globalThis.spike.frames = frames; globalThis.spike.steps = steps; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, []);
  return <Canvas style={{ flex: 1 }}><RoundedRect x={0} y={0} width={360} height={640} r={18}><LinearGradient start={vec(0, 0)} end={vec(360, 640)} colors={['#8a5a2e', '#c99358', '#7a4c24']} /></RoundedRect>{Array.from({ length: 11 }, (_, i) => <Ball key={i} pos={pos} i={i} r={i === 10 ? 22 : 12} />)}</Canvas>;
}
