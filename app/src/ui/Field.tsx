import { useId, useState, type Ref } from 'react';
import { Platform, TextInput, View, type TextInputInstance, type TextInputProps, type TextStyle } from 'react-native';
import { Icon } from './Icon';
import { Say } from './Say';
import { radius, space, useTheme } from './theme';
import { codeGap, hasArabic, letters } from './theme/fonts';
import { type } from './theme/tokens';
import { useWebText } from './textSize';

/** Somewhere to write. The label stays above it, `hint` helps, and `bad` says what's wrong in plain words and how to put it right.
 *  `code` is for digits: large, evenly spaced, with the number keyboard. Say how long it may be with `maxLength`. */
export function Field({ label, hint, bad, code, style, ref, ...rest }: { label: string; hint?: string; bad?: string; code?: boolean; ref?: Ref<TextInputInstance> } & TextInputProps) {
  const { color: c, dark } = useTheme(), id = useId(), [on, setOn] = useState(false), kind = code ? 'code' : 'h3', times = useWebText(kind), text = rest.value ?? rest.defaultValue ?? '';
  return (
    <View style={{ gap: 6 }}>
      <Say kind="body" bold nativeID={id}>{label}</Say>
      <TextInput ref={ref} accessibilityLabel={label} aria-labelledby={id} accessibilityHint={bad ?? hint} placeholderTextColor={c.mut} keyboardAppearance={dark ? 'dark' : 'light'} selectionColor={c.ring} maxFontSizeMultiplier={type[kind][4]} autoCorrect={false}
        {...(code ? { keyboardType: 'number-pad', inputMode: 'numeric', autoComplete: 'off', textContentType: 'none' } as const : null)} {...rest}
        onFocus={e => { setOn(true); rest.onFocus?.(e); }} onBlur={e => { setOn(false); rest.onBlur?.(e); }}
        style={[letters(kind, hasArabic(text || rest.placeholder || ''), times), { color: c.ink, textAlign: code ? 'center' : 'start', minHeight: code ? 76 : 54, paddingHorizontal: code ? 8 : 16, paddingVertical: 10, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 2, borderColor: bad ? c.bad : on ? c.ring : c.surf2 }, code && codeGap, Platform.OS === 'web' ? { outlineStyle: 'none' } as unknown as TextStyle : { lineHeight: undefined }, style]} />
      {bad ? <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><Icon name="warn" size={16} tone="bad" /><Say kind="meta" tone="bad" accessibilityLiveRegion="polite" style={{ flex: 1 }}>{bad}</Say></View> : hint ? <Say kind="meta" tone="mut" style={{ marginTop: space.hair / 2 }}>{hint}</Say> : null}
    </View>
  );
}
