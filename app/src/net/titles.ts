import type { Session } from './session';
import { store } from './store';

/** The title each evening gave me at its end, on this phone. */
export type Title = { night: string; t: number; title: [string, string] };
export const titles = () => store.get<Title[]>('titles') ?? [];
export function keepTitles(s: Session) {
  let end = ''; s.hear(() => { const S = s.S; if (S && s.joined && s.mode && s.mode !== 'demo' && S.phase === 'final' && S.titles?.[s.me] && end !== S.nightId) { end = S.nightId; store.set('titles', [...titles().filter(x => x.night !== S.nightId), { night: S.nightId, t: S.started, title: S.titles[s.me] }].slice(-60)); } });
}
