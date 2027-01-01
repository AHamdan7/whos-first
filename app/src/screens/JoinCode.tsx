import * as Clipboard from 'expo-clipboard';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, TextInput, View, type TextInputInstance } from 'react-native';
import { digits, readInvite } from '../net/invite';
import { Link, radius, Say, Screen, Sheet, space, useTheme, Way } from '../ui';
import { useT } from '../words';
import { Speak } from './Home';
import * as words from './room.words';

const Scan = lazy(() => import('./JoinScan'));
/** Six digits, and it goes in by itself at the last one. A whole invite can be pasted or scanned instead. `first`: a code that came in a link. */
export function JoinCode({ onCode, onBack, busy, first }: { onCode(where: string): void; onBack(): void; busy: boolean; first?: string }) {
  const { t, L } = useT(words), { color: c } = useTheme(), [text, setText] = useState(''), [on, setOn] = useState(false), [scan, setScan] = useState(false), [bad, setBad] = useState(''), box = useRef<TextInputInstance>(null);
  const take = (s: string) => { setBad(''); if (readInvite(s)) return onCode(s); const d = digits(s); setText(d); if (d.length === 6 && d !== text) { box.current?.blur(); onCode(d); } };
  useEffect(() => { if (first) take(first); }, [first]);
  const paste = async () => { let s = ''; try { s = await Clipboard.getStringAsync(); } catch { /* not allowed: say so below */ } readInvite(s) || s.replace(/[\s\u2066-\u2069]/g, '').length === 6 && digits(s).length === 6 ? take(s) : setBad(t('paste.no')); };
  return (
    <Screen glow onBack={onBack} title={t('code.t')}>
      <View style={{ gap: space.mid }}>
        <Say kind="h3" tone="mut">{t('code.h')}</Say>
        <Way scene>
          <View style={{ flexDirection: 'row', gap: space.small }} aria-hidden>
            {[0, 1, 2, 3, 4, 5].map(i => { const at = on && i === Math.min(5, text.length); return <View key={i} style={{ flex: 1, height: 68, marginEnd: i === 2 ? 8 : 0, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf, borderWidth: 2, borderColor: at ? c.ring : c.surf2 }}><Say kind="ask" most={1.15} num>{text[i] ?? ''}</Say></View>; })}
          </View>
          <TextInput ref={box} autoFocus={!first} accessibilityLabel={t('code.l')} value={text} onChangeText={take} editable={!busy} onFocus={() => setOn(true)} onBlur={() => setOn(false)} keyboardType="number-pad" inputMode="numeric" autoComplete="off" textContentType="none" caretHidden selectTextOnFocus
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: .011, ...(Platform.OS === 'web' ? { outlineStyle: 'none', cursor: 'pointer' } as object : null) }} />
        </Way>
        <View style={{ minHeight: 24 }}>{busy ? <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><ActivityIndicator size="small" color={c.acc} /><Say tone="mut">{t('code.find')}</Say></View> : bad ? <Say tone="bad" accessibilityLiveRegion="polite">{bad}</Say> : null}</View>
      </View>
      <View style={{ gap: 4 }}>
        {Platform.OS !== 'web' && <Link icon="scan" onPress={() => setScan(true)}>{t('scan')}</Link>}
        <Link icon="copy" onPress={paste}>{t('paste')}</Link>
      </View>
      <View style={{ flex: 1 }} /><View style={{ alignItems: 'center' }}><Speak to={L === 'en' ? 'ar' : 'en'} /></View>
      {Platform.OS !== 'web' && <Sheet open={scan} onClose={() => setScan(false)} title={t('scan')}><Suspense fallback={<View style={{ height: 300 }} />}><Scan onFound={s => { setScan(false); onCode(s); }} /></Suspense></Sheet>}
    </Screen>
  );
}
