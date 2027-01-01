import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Keys } from '../moves/Keys';
import { Face, type Person } from '../Face';
import { Press } from '../Press';
import { Say } from '../Say';
import { Way } from '../Way';
import { Ink, type InkProps } from './Ink';
import { GHOST, PAPER, PAPER_LINE } from './look';

/** A square sheet of paper, as large as fits in the space it's given, with its ink. `faces` stand on its lower edge, in order. */
export function Paper({ faces = [], note, most = 560, children, onPress, hint, ...ink }: InkProps & { faces?: Person[]; /** On the empty paper. */ note?: string; most?: number; children?: ReactNode; onPress?(): void; hint?: string }) {
  const [box, set] = useState({ w: 0, h: 0 }), side = Math.floor(Math.min(box.w, box.h, most)), sheet = <Sheet side={side}><Ink {...ink} />{note ? <View style={{ position: 'absolute', left: 0, right: 0, top: '44%', alignItems: 'center', pointerEvents: 'none' }}><Say kind="h3" center style={{ color: GHOST, paddingHorizontal: 20 }}>{note}</Say></View> : null}</Sheet>;
  return (
    <View onLayout={e => { const { width: w, height: h } = e.nativeEvent.layout; if (Math.abs(w - box.w) > 1 || Math.abs(h - box.h) > 1) set({ w, h }); }} style={{ flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' }}>
      {side > 40 && <Way scene style={{ width: side, height: side }}>{onPress ? <Press again onPress={onPress} label={ink.label ?? ''} hint={hint}>{sheet}</Press> : sheet}{children}
        {faces.length > 0 && <View style={{ position: 'absolute', left: 8, right: 8, bottom: -10, flexDirection: 'row', pointerEvents: 'none' }}>{faces.slice(0, 15).map((p, i) => <Keys key={p.id ?? i} frames={[{ y: 20, scale: .4, opacity: 0 }, { at: .6, scale: 1.14 }, {}]} ms={420} style={{ marginStart: i ? -6 : 0 }}><Face p={p} size={34} /></Keys>)}</View>}</Way>}
    </View>
  );
}
/** Just the paper. */
export const Sheet = ({ side, children }: { side: number; children?: ReactNode }) => <View style={{ width: side, height: side, borderRadius: Math.max(6, side / 32), overflow: 'hidden', backgroundColor: PAPER, borderWidth: 1, borderColor: PAPER_LINE }}>{children}</View>;
