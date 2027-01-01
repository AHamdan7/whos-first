import { createContext, createElement, useContext, useMemo, type ReactNode } from 'react';
import { setPref, usePrefs } from '../ui/prefs';
import { ar } from './ar';
import { en } from './en';
import { phrase, type Lang, type Phrase, type Vals } from './say';

export type { Lang, Phrase, Vals } from './say';
export type Key = keyof typeof en;
type Book = Record<string, Phrase>;
const Other = createContext<Lang | null>(null);

/** What the phone itself speaks: Arabic if that's its language, English otherwise. */
const phone: Lang = (() => {
  try { return /^ar\b/i.test((typeof navigator !== 'undefined' && navigator.language) || Intl.DateTimeFormat().resolvedOptions().locale) ? 'ar' : 'en'; } catch { return 'en'; }
})();

/** `t('now.wait', { name })` in this person's language. `L` is 'en' or 'ar', `rtl` is true for Arabic.
 *  A game passes its own words: `useT(words)`. Its names are looked up first, then the shared ones. `both(key)` gives English and Arabic, for Peek. */
export function useT<W extends Book = Record<never, Phrase>>(words?: { en: W; ar: Record<keyof W, Phrase> }) {
  const { lang } = usePrefs(), L = useContext(Other) ?? lang ?? phone;
  return useMemo(() => {
    const say = (l: Lang, k: string, v?: Vals) => phrase(l, (words?.[l] as Book | undefined)?.[k] ?? ({ en, ar } as Record<Lang, Book>)[l][k] ?? k, v);
    return {
      L, rtl: L === 'ar',
      t: (k: Key | (keyof W & string), v?: Vals) => say(L, k, v),
      both: (k: Key | (keyof W & string), v?: Vals) => ({ en: say('en', k, v), ar: say('ar', k, v) }),
    };
  }, [L, words]);
}
export const setLang = (l: Lang) => setPref('lang', l);
/** Shows what's inside it in another language: for the gallery. */
export const InLang = ({ L, children }: { L: Lang; children: ReactNode }) => createElement(Other.Provider, { value: L }, children);
