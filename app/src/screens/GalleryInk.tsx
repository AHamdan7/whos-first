import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { linesOf } from '../rules/ink.js';
import { Say, space } from '../ui';
import type { Line } from '../ui/draw/easel';
import { Ink } from '../ui/draw/Ink';
import { Ink as App } from '../ui/draw/InkApp';
import { Sheet } from '../ui/draw/Paper';

const wave = Array.from({ length: 60 }, (_, i) => [60 + i * 6.4, 330 + Math.sin(i / 5) * 60]).flat(), ring = Array.from({ length: 40 }, (_, i) => [250 + Math.cos(i / 6) * 120, 170 + Math.sin(i / 6) * 110]).flat();
const OPS = [['l', 0, 1, 1, ...ring], ['l', 1, 4, 2, ...wave], ['l', 2, 5, 0, 90, 60, 410, 60, 410, 440, 90, 440, 90, 60], ['l', 3, 10, 2, 150, 120, 340, 250], ['l', 4, 6, 2, 250, 170]];
/** The same drawing by all three kinds of ink: the browser's, the app's (Skia), and the plain lines used when Skia won't load. The app's can be drawn on. */
export function GalleryInk() {
  const [ops, add] = useState<any[]>(OPS), lines = useMemo(() => linesOf(ops) as Line[], [ops]), box = (name: string, ink: any) => <View key={name} testID={'ink-' + name} style={{ gap: 2 }}><Sheet side={150}>{ink}</Sheet><Say kind="meta" tone="mut">{name}</Say></View>;
  return <View testID="inks" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.small }}>{box('web', <Ink lines={lines} />)}{box('app', <App lines={lines} pen={{ n: ops.length, c: 0, w: 1 }} onInk={(p, n) => { if (p.length) add(o => [...o, ['l', n, 0, 1, ...p]]); }} />)}{box('plain', <App small lines={lines} />)}</View>;
}
