import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Room } from './rules/room.js';
import { LoadSkia } from './load';
function play() {                         // version 1's own rules, unchanged: a whole solo card game against the computer
  let t = 0; const r = new Room({ hostId: 'a', now: () => t }); r.join({ id: 'a', name: 'A', av: 1 }); r.start('cards', {});
  let n = 0; while (r.phase === 'game' && n++ < 40000) { t += 500; r.hear('a'); if (r.step === 'intro') r.skip(); const a = r.logic.bot?.(r.G, 'a', r.env); if (a && r.step === 'turn') r.act('a', r.tok, a); r.tick(); }
  return { phase: r.phase, ticks: n };
}
export default function App() {
  const [S, set] = useState(null), [rules] = useState(play);
  useEffect(() => { globalThis.spike = { rules }; LoadSkia().then(() => import('./Lane')).then(m => set(() => m.default)); }, []);
  return <View style={{ flex: 1, backgroundColor: '#0a0a0b' }}><Text style={{ color: 'white' }}>{JSON.stringify(rules)}</Text>{S ? <S /> : null}</View>;
}
