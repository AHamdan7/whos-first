import { useState } from 'react';
import { View } from 'react-native';
import { hasArabic } from './theme/fonts';
import { Say, type SayProps } from './Say';

// About how wide a letter is beside its height, a little on the safe side, so what's worked out here always fits.
const wide = (w: string) => [...w].reduce((n, c) => n + (/[\u064B-\u0652]/.test(c) ? 0 : /[mwMW@%]/.test(c) ? .92 : /[iljtfrI1.,'’:!|]/.test(c) ? .38 : /[A-Z0-9]/.test(c) ? .7 : hasArabic(c) ? .6 : .6), 0);
/** The largest size at which these words fit a box, in whole lines and without cutting a word, and how many lines that makes. */
export function fit(text: string, w: number, h: number, most = 150, least = 24) {
  const words = text.split(/\s+/).map(wide), gap = .28;
  for (let s = most; s > least; s -= 2) { let lines = 1, x = 0, ok = true; for (const n of words) { if (n * s > w) { ok = false; break; } if (x && x + (gap + n) * s > w) { lines++; x = n * s; } else x += (x ? gap * s : 0) + n * s; } if (ok && lines * s * 1.2 <= h) return { s, lines }; }
  return { s: least, lines: 9 };
}
/** Words as large as the space they're in: to be read across a room. Give it a parent with a height. */
export function Huge(p: { children: string; most?: number; /** The same words in the other language, under them. */ small?: string } & Omit<SayProps, 'children' | 'kind' | 'style'>) {
  const [box, set] = useState({ w: 0, h: 0 });
  return <View onLayout={e => { const l = e.nativeEvent.layout; if (Math.abs(l.width - box.w) > 1 || Math.abs(l.height - box.h) > 1) set({ w: l.width, h: l.height }); }} style={{ flex: 1, minHeight: 0, alignSelf: 'stretch', justifyContent: 'center', gap: 4 }}>{box.w > 0 && <Words key={p.children + Math.round(box.w) + Math.round(box.h)} {...p} {...box} />}</View>;
}
// The size is worked out from how wide letters usually are. If the phone then needs more lines than that, it was too large: a little smaller, until it fits.
function Words({ children, most = 150, small, w, h, ...say }: Parameters<typeof Huge>[0] & { w: number; h: number }) {
  const [less, shrink] = useState(1), f = fit(children, w - 4, h - (small ? 40 : 0), most), s = Math.max(20, Math.round(f.s * less)), high = Math.round(s * 1.2);
  return (
    <>
      <Say kind="hero" center most={1} {...say} onLayout={e => { if (e.nativeEvent.layout.height > high * f.lines + 3 && s > 20) shrink(x => x * .9); }} style={{ fontSize: s, lineHeight: high, letterSpacing: hasArabic(children) ? 0 : -s * .02 }}>{children}</Say>
      {small ? <Say kind="h3" center most={1} lines={1} tone="mut">{small}</Say> : null}
    </>
  );
}
/** One number, `high` points tall. */
export const Big = ({ high, children, tone = 'acc' }: { high: number; children: string; tone?: SayProps['tone'] }) => <Say kind="hero" num center tone={tone} most={1} style={{ fontSize: high, lineHeight: Math.round(high * 1.1) }}>{children}</Say>;
