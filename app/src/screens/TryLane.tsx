import { useEffect, useState, type ComponentType } from 'react';
import { View } from 'react-native';
import { Btn, Card, Round, Say, Screen } from '../ui';
import { loadStage } from '../stage/load';
import { useScreen } from './useScreen';

type Props = { onDone(down: number, fps: number): void; roll: number };

/** Loads the drawing engine and rolls a ball. Only to prove it works here; the real bowling is task 20. In English only, for the owner. */
export default function TryLane() {
  const { back } = useScreen(), [Lane, setLane] = useState<ComponentType<Props>>(), [bad, setBad] = useState(false), [took, setTook] = useState(0), [roll, setRoll] = useState(0);
  const [got, setGot] = useState<{ down: number; fps: number }>();
  const load = () => {
    const t = Date.now(); setBad(false);
    loadStage().then(() => import('../stage/Lane')).then(m => { setLane(() => m.Lane); setTook(Date.now() - t); }, () => setBad(true));
  };
  useEffect(load, []);
  const words = bad ? 'The drawing engine didn’t arrive. Check the connection.' : !Lane ? 'Setting up the lane' : got ? `${got.down === 10 ? 'All ten' : got.down} down` : 'Rolling';
  return (
    <Screen tone="room" behind={<View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>{Lane && <Lane roll={roll} onDone={(down, fps) => setGot({ down, fps })} />}</View>}
      foot={<>
        <Card><View accessibilityLiveRegion="polite"><Say kind="h3">{words}</Say><Say kind="meta" tone="mut">{Lane ? `Engine ready in ${(took / 1000).toFixed(1)} s${got ? ` · ${got.fps} pictures a second` : ''}` : ' '}</Say></View></Card>
        <Btn off={!bad && !got} onPress={() => { if (bad) return load(); setGot(undefined); setRoll(r => r + 1); }}>{bad ? 'Try again' : 'Roll again'}</Btn>
      </>}>
      <Round icon="x" label="Back" onPress={back} />
    </Screen>
  );
}
