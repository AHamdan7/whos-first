import type { GestureResponderEvent } from 'react-native';

/** Where a finger is on the page. On the website React Native says "nowhere" for a finger on the very first column or row of the screen (it takes 0 for nothing), so this asks the touch itself. */
export const where = (e: GestureResponderEvent) => { const n = e.nativeEvent, f = n.changedTouches?.[0] ?? n, ok = (v: number, or: number) => Number.isFinite(v) ? v : Number.isFinite(or) ? or : 0; return { x: ok(f.pageX, n.pageX), y: ok(f.pageY, n.pageY) }; };
