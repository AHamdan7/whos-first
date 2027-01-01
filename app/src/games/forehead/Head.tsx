import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { tilt } from '../../rules/tilt.js';
import { Btn, feel, Link, radius, Say, size, space, useTheme } from '../../ui';
import { Big, Huge } from '../../ui/Huge';
import { Way } from '../../ui/Way';
import { useT } from '../../words';
import { Kind } from '../acting';
import { listen, turned } from './motion';
import * as words from './words';

type Props = { /** Can this phone feel tipping? Otherwise the two halves of the screen are buttons. */ feels: boolean; ready: boolean; w?: [string, string]; k?: string; n: number; right: number; left: string; onStart(): void; onTip(kind: 'right' | 'pass', n: number): void; onTap(): void };
/** The phone at a forehead: the whole screen, sideways, facing the others. First a count once it's up there and still, then the words.
 *  It draws itself turned, whichever way up the phone is, so it works the same in the app and on the website. */
export function Head({ feels, ready, w, k, n, right, left, onStart, onTip, onTap }: Props) {
  const { t, L } = useT(words), { color: c } = useTheme(), { width: W, height: H } = useWindowDimensions(), [turn, setTurn] = useState(90), [count, setCount] = useState(0), [said, say] = useState<'right' | 'pass' | null>(null), [out, setOut] = useState(false), T = useRef(tilt()).current, now = useRef({ n, onTip, ready }); now.current = { n, onTip, ready };
  const from = useRef(-1), tip = (kind: 'right' | 'pass') => { const a = now.current; if (a.ready || a.n === from.current) return false; from.current = a.n; feel(kind === 'right' ? 'good' : 'flip'); say(kind); setTimeout(() => say(null), 620); a.onTip(kind, a.n); return true; };
  useEffect(() => { if (!feels) return; let last = 0, held = 90, since = 0; return listen((at, x, y, z) => {
    const e = T.feed(at, x, y, z); if (e === 'ready' && now.current.ready) setCount(3); else if (e === 'right' || e === 'pass') { if (now.current.ready) { T.again(); setCount(0); } else if (tip(e)) setOut(true); }
    if (!T.tipped) setOut(false);
    if (at - last < 120) return; last = at; if (T.tipped || Math.abs(z) > .8) return; const a = T.turn === 0 || T.turn === 180 ? held : T.turn; if (a !== held) { since ||= at; if (at - since > 350) { held = a; since = 0; setTurn(a); } } else since = 0;       // flat or tipped, it can't tell which way is up
  }); }, [feels]);
  useEffect(() => { if (!count || !ready) return; feel('tick'); const w = setTimeout(() => { if (count > 1) setCount(count - 1); else onStart(); }, 1000); return () => clearTimeout(w); }, [count, ready]);
  const wide = W > H, by = feels ? turn - turned() : wide ? 0 : 90, side = Math.abs(by) % 180 === 90, w0 = side ? H : W, h0 = side ? W : H, show = said ?? null, i = L === 'ar' ? 1 : 0, fill = show === 'right' ? c.cta : show ? c.surf2 : c.bg, waits = !show && (out || n === from.current || !w);
  const half = (kind: 'right' | 'pass') => <Pressable accessibilityRole="button" accessibilityLabel={t(kind)} onPress={() => tip(kind)} style={({ pressed }) => ({ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: space.mid, opacity: pressed ? .6 : 1 })}><View style={{ paddingHorizontal: space.mid, minHeight: size.tap, justifyContent: 'center', borderRadius: radius.btn, backgroundColor: kind === 'right' ? c.cta : c.surf2 }}><Say kind="h3" tone={kind === 'right' ? 'ctai' : 'ink'} most={1.1}>{t(kind)}</Say></View></Pressable>;
  return (
    <Modal visible animationType="none" statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'landscape']} onRequestClose={() => { if (ready) onTap(); }}>
      <View testID="head" style={{ flex: 1, backgroundColor: fill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Way style={{ width: w0, height: h0, transform: [{ rotate: `${by}deg` }], paddingHorizontal: Math.max(44, w0 * .07), paddingVertical: space.mid }}>
          {ready ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}>
              {count ? <Big high={h0 * .5} tone="ink">{String(count)}</Big> : <><Say kind="hero" center most={1}>{t(feels ? 'put' : 'show')}</Say><Say kind="h3" tone="mut" center most={1.1}>{feels ? t('put.b') : t('tap.b')}</Say>
                {feels && <View style={{ flexDirection: 'row', gap: space.group, marginTop: space.small }}><Say bold most={1.1}>{t('down')}</Say><Say bold tone="mut" most={1.1}>{t('above')}</Say></View>}{feels ? <Link center tone="mut" onPress={onTap}>{t('tap')}</Link> : <View style={{ marginTop: space.small }}><Btn fit onPress={onTap}>{t('start')}</Btn></View>}</>}
            </View>
          ) : show ? <View style={{ flex: 1 }}><Huge tone={show === 'right' ? 'ctai' : 'ink'} most={170}>{t(show === 'right' ? 'yes' : 'passed')}</Huge></View> : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Say kind="h2" num most={1}>{t('n', { n: right })}</Say><Kind k={k} /><Say kind="h2" num most={1}>{left}</Say></View>
              <View style={{ flex: 1, paddingBottom: feels ? 0 : 60 }}>{waits ? null : <Huge most={170} small={w![0] !== w![1] ? w![1 - i] : undefined}>{w![i]}</Huge>}</View>
            </>
          )}
          {!ready && !feels && !show && <Way scene style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, flexDirection: 'row' }}>{half('pass')}{half('right')}</Way>}
        </Way>
      </View>
    </Modal>
  );
}
