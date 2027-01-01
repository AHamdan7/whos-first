import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '../net';
import { Ease, Face, feel, Press, radius, Round, Say, size, space, useTheme } from '../ui';
import { closesFirst } from '../ui/back';
import { Keys } from '../ui/moves';
import { useT } from '../words';
import * as words from './play.words';

const ALL = ['👏', '😂', '😮', '❤️', '🔥', '🙈'];
/** The button for the top bar. It opens a row of six; one tap sends one and closes it. */
export function ReactBtn() {
  const s = useSession(), { t, rtl } = useT(words), { color: c } = useTheme(), [open, set] = useState(false), wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => open ? closesFirst(() => set(false)) : undefined, [open]);       // the phone's own Back puts them away first
  useEffect(() => { clearTimeout(wait.current); if (open) wait.current = setTimeout(() => set(false), 5000); return () => clearTimeout(wait.current); }, [open]);
  return (
    <View style={{ zIndex: 20 }}>
      <Round again icon="smile" label={t('react')} onPress={() => set(!open)} />
      {open && <Ease from={{ opacity: 0, y: -8, scale: .94 }} to={{}} ms={160} style={{ position: 'absolute', top: size.tap + 6, [rtl ? 'left' : 'right']: -size.tap - 10, flexDirection: 'row', padding: 4, borderRadius: radius.btn, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, boxShadow: `0 8px 24px ${c.scrim}` }}>
        {ALL.map((e, k) => <Press key={k} again label={t(`r${k}` as 'r0')} onPress={() => { s.react(k); set(false); }} look={{ width: size.tap, height: size.tap, alignItems: 'center', justifyContent: 'center' }}><Say kind="h2" most={1}>{e}</Say></Press>)}
      </Ease>}
    </View>
  );
}

/** Everyone's reactions, floating up beside the face of whoever sent them. Six at once at most, and nothing can be tapped. */
export function Floating() {
  const s = useSession(), { color: c } = useTheme(), [list, set] = useState<{ n: number; id: string; k: number; x: number }[]>([]), count = useRef(0);
  useEffect(() => { s.onReact = ({ id, k }) => { if (id === s.me) feel('pick'); const n = ++count.current; set(l => [...l.slice(-5), { n, id, k, x: (n * 37) % 64 }]); }; return () => { s.onReact = null; }; }, []);
  return (
    <View style={{ position: 'absolute', bottom: 90, end: space.near, width: 130, height: 260, pointerEvents: 'none' }}>
      {list.map(({ n, id, k, x }) => { const p = s.S?.players.find(q => q.id === id); return p && (
        <Keys key={n} ms={2400} curve="even" onDone={() => set(l => l.filter(r => r.n !== n))} frames={[{ y: 20, opacity: 0, scale: .6 }, { at: .1, scale: 1.1 }, { at: .18, y: -14 }, { at: .75, y: -150 }, { at: 1, y: -210, opacity: 0 }]}
          style={{ position: 'absolute', bottom: 0, end: x, flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4, paddingEnd: 8, borderRadius: radius.full, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Face p={p} size={30} /><Say kind="h2" most={1}>{ALL[k]}</Say></Keys>); })}
    </View>
  );
}
