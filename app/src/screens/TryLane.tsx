import { useEffect, useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadStage } from '../stage/load';
import { useTheme } from '../ui/theme';
import { font } from '../ui/theme/fonts';
import { useScreen } from './useScreen';

type Props = { onDone(down: number, fps: number): void; roll: number };

/** Loads the drawing engine and rolls a ball. Only to prove it works here; the real bowling is task 20. */
export default function TryLane() {
  const { color: c } = useTheme(), { top, bottom } = useSafeAreaInsets(), { back } = useScreen();
  const [Lane, setLane] = useState<ComponentType<Props>>(), [bad, setBad] = useState(false), [took, setTook] = useState(0), [roll, setRoll] = useState(0);
  const [got, setGot] = useState<{ down: number; fps: number }>();
  const load = () => {
    const t = Date.now(); setBad(false);
    loadStage().then(() => import('../stage/Lane')).then(m => { setLane(() => m.Lane); setTook(Date.now() - t); }, () => setBad(true));
  };
  useEffect(load, []);
  const words = bad ? 'The drawing engine didn’t arrive. Check the connection.' : !Lane ? 'Setting up the lane' : got ? `${got.down === 10 ? 'All ten' : got.down} down` : 'Rolling';
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={StyleSheet.absoluteFill}>{Lane && <Lane roll={roll} onDone={(down, fps) => setGot({ down, fps })} />}</View>
      <View style={[s.top, { paddingTop: top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} style={[s.round, { backgroundColor: c.surf, borderColor: c.line }]}>
          <Text style={{ color: c.ink, fontFamily: font[600], fontSize: 20, lineHeight: 24 }}>×</Text>
        </Pressable>
      </View>
      <View style={[s.foot, { paddingBottom: bottom + 20 }]}>
        <View style={[s.panel, { backgroundColor: c.surf, borderColor: c.line }]} accessibilityLiveRegion="polite">
          <Text style={[s.line, { color: c.ink }]}>{words}</Text>
          <Text style={[s.small, { color: c.mut }]}>{Lane ? `Engine ready in ${(took / 1000).toFixed(1)} s${got ? ` · ${got.fps} pictures a second` : ''}` : ' '}</Text>
        </View>
        <Pressable accessibilityRole="button" disabled={!bad && !got} onPress={() => { if (bad) return load(); setGot(undefined); setRoll(r => r + 1); }}
          style={({ pressed }) => [s.btn, { backgroundColor: bad || got ? c.cta : c.surf2, transform: [{ scale: pressed ? .97 : 1 }] }]}>
          <Text style={[s.btnText, { color: bad || got ? c.ctai : c.mut }]}>{bad ? 'Try again' : 'Roll again'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 14, flexDirection: 'row' },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  foot: { marginTop: 'auto', paddingHorizontal: 14, gap: 10, width: '100%', maxWidth: 480, alignSelf: 'center' },
  panel: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 18, paddingVertical: 12, gap: 2 },
  line: { fontFamily: font[600], fontSize: 18, lineHeight: 24 },
  small: { fontFamily: font[500], fontSize: 13, lineHeight: 17 },
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: font[600], fontSize: 17, lineHeight: 24 },
});
