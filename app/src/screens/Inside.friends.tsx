import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SHELF } from '../games';
import { session, useSession } from '../net';
import { change, choose, cleanCard, groupOf, keep, meet, type Group } from '../net/groups';
import { readInvite } from '../net/invite';
import { known, me } from '../net/me';
import { Mark, prepare, Say, Screen, space, toast, useTheme } from '../ui';
import { holdBack } from '../ui/back';
import { useT } from '../words';
import { Final } from './Final';
import type { Now } from './Home.friends';
import { setGuided } from './guide/seen';
import { JoinCode } from './JoinCode';
import { JoinTrouble } from './JoinTrouble';
import { Lobby } from './Lobby';
import { Results } from './Results';
import { Room } from './Room';
import * as words from './room.words';
import { RoomSheets, type Open } from './RoomSheets';
import { Shelf } from './Shelf';
import { Come } from './street/Come';
import { Make } from './street/Make';
import { useScreen, type Ask } from './useScreen';

export { default as Profile } from './Profile';       // in the same part, because they share nearly everything (see App.tsx)
export { default as Rankings } from './Rankings';
/** The writer and its links are in the family's Layali only. Nothing leads here. */
export const WriterPage = () => null, QuizIn = () => null;

// Looking in from the first screen. Going from there into the room keeps the same line open, so it takes no time at all.
const QUIET = 20; let going: ReturnType<typeof setTimeout> | undefined;
const there = () => session.S && session.silence < QUIET && session.S.players.some(p => p.on) ? session.S : null;
/** Who's in this group's room, for as long as its street is on the first screen. It draws nothing. */
export function Live({ g, on }: { g: Group; on(x: Now): void }) {
  const s = useSession(), [, tick] = useState(0);
  useEffect(() => {
    clearTimeout(going); const look = () => { if (s.trouble) s.clear(); if (!s.mode || s.looking && s.key !== g.key) s.look(me(), { code: g.code, key: g.key }); tick(n => n + 1); }; look(); const w = setInterval(look, 4000);
    return () => { clearInterval(w); going = setTimeout(() => { if (s.looking) s.drop(); }, 500); };
  }, [g.key]);
  const S = s.looking && s.key === g.key ? there() : null, all = S?.players.map(p => p.id + p.name + p.av + p.on + p.team).join(), by = s.master?.name ?? '';
  useEffect(() => { on(S ? { by, people: S.players.filter(p => p.on) } : null); if (S?.grp) { const c = cleanCard({ ...S.grp, code: s.code, key: s.key }); if (c && c.t > g.t) meet(c); } }, [all, by]);
  return null;
}

/** From a group's door onwards: starting one, coming into one, and its room. The room itself decides what's on screen. */
export default function Inside() {
  const { ask, home } = useScreen(), { t } = useT(words), s = useSession(), [how, setHow] = useState<Ask | undefined>(ask), [sheet, open] = useState<Open>(null), [keen, setKeen] = useState(false), [choosing, pick] = useState(false), code = useRef(''), tried = useRef<Ask>(undefined), out = () => { holdBack.ask = null; home(); };
  const begin = (a = how) => {
    clearTimeout(going); setHow(a); if (!a) return home();
    if (a.how === 'link') { if (!(s.looking && s.key === readInvite(a.where)?.key)) s.look(me(), a.where); }
    else if (a.how === 'back') { if (!s.S && !s.back(me())) home(); }
    else if (a.how === 'group') {
      const g = groupOf(a.key); if (!g) return home(); choose(g.key); const b = s.before;
      if (b?.key === g.key && b.host) s.back(me()); else if (!(s.looking && s.key === g.key)) s.look(me(), { code: g.code, key: g.key });
    } else if (s.looking) s.drop();
  };
  useEffect(() => { if (s.mode && !s.trouble && ask?.how === 'link' && !s.looking) s.leave(); begin(ask); }, [ask]);
  const inn = s.joined && !!s.S, typed = how?.how === 'code', enter = how?.how === 'group' ? how.key : null;
  // Into a group of mine: if somebody's there, sit down with them. If a few seconds go by and nobody answers, the evening starts here.
  useEffect(() => {
    if (!enter || inn || s.trouble) return;
    const go = () => { if (!s.looking) return; if (there()) return s.sit(me()); if (s.waited > 9000 || s.waited > 3500 && s.lines.up > 0) { const g = groupOf(enter)!, h = g.mine; s.openFor(me(), g.fresh && h ? change(g.key, { houses: [...g.houses, h], fresh: undefined })! : g); } };
    go(); const w = setInterval(go, 250); return () => clearInterval(w);
  }, [enter, inn, s.trouble]);
  // Back to a room that has closed meanwhile: its street says so better than waiting does.
  useEffect(() => { if (how?.how !== 'back' || inn || s.trouble) return; const w = setInterval(() => { if (s.mode === 'guest' && !s.S && s.waited > 7000 && s.lines.up > 0) { s.drop(); out(); } }, 500); return () => clearInterval(w); }, [how, inn, s.trouble]);
  // By its digits, into a group I'm in already: straight in. And into any room where my seat is still there.
  const g = groupOf(s.key), seat = s.looking && !!s.S?.grp && known() && (s.S.players.some(p => p.id === me().id) || keen || typed && !!g && (!!g.mine || !g.houses.length));
  useEffect(() => { if (seat && !enter) { setKeen(false); if (s.S?.grp) meet(cleanCard({ ...s.S.grp, code: s.code, key: s.key })!); s.sit(me()); } }, [seat]);
  // A room that isn't one of ours: the family's Layali uses the same lines.
  const foreign = !!s.S && !s.S.grp && s.mode === 'guest'; useEffect(() => { if (foreign) s.refuse(); }, [foreign]);
  useEffect(() => { if (!inn) return; holdBack.ask = () => open('leave'); return () => { holdBack.ask = null; }; }, [inn]);
  useEffect(() => { if (inn) prepare(); }, [inn]);
  useEffect(() => { if (inn && s.isMaster && how?.how !== 'make' && how?.how !== 'group' && how?.how !== 'back') toast(t('crowned.you'), 'crown'); }, [s.isMaster]);
  const phase = s.S?.phase, shelf = () => pick(true); useEffect(() => { if (phase === 'game') { setGuided(); pick(false); } }, [phase]);
  useEffect(() => () => { if (s.mode && !s.joined && !s.looking) s.drop(); else if (s.looking) going = setTimeout(() => { if (s.looking) s.drop(); }, 500); }, []);

  if (s.trouble) return <JoinTrouble why={s.trouble} typed={typed} onHome={() => { s.clear(); out(); }} onAgain={() => {
    const why = s.trouble; s.clear(); if (why === 'twin') return begin({ how: 'back' }); setKeen(why === 'full' || why === 'out'); if (!typed) begin(how); else if (why !== 'none' && why !== 'wait') s.look(me(), code.current); }} />;
  if (inn) return <>{phase === 'game' ? <Room open={open} /> : choosing && SHELF.length > 1 ? <Shelf close={() => pick(false)} /> : phase === 'board' ? <Results open={open} shelf={shelf} /> : phase === 'final' ? <Final open={open} /> : <Lobby open={open} shelf={shelf} />}<RoomSheets at={sheet} open={open} out={out} /></>;
  if (how?.how === 'make') return <Make tonight={how.tonight} onBack={out} onDone={x => { keep(x); choose(x.key); s.openFor(me(), x); }} />;
  if (typed && !(s.key && s.S?.grp)) return <JoinCode first={tried.current !== how ? how.code : undefined} busy={!!s.mode} onBack={() => { s.drop(); out(); }} onCode={where => { code.current = where; tried.current = how; if (readInvite(where)) return begin({ how: 'link', where }); s.look(me(), where); }} />;
  if (typed && seat) return <Moment text={t('opening')} onBack={out} />;
  if (how?.how === 'link' || typed) return <Come address={how.how === 'link' ? how.where : undefined} onBack={() => { s.drop(); out(); }} later={out} />;
  return <Moment text={t(how?.how === 'back' ? 'backing' : 'opening')} onBack={() => { how?.how === 'back' ? s.leave() : s.drop(); out(); }} />;
}

/** While something is on its way. After a few seconds it says what, and offers the way back. */
function Moment({ text, onBack }: { text: string; onBack(): void }) {
  const { color: c } = useTheme(), { t } = useT(words), s = useSession(), [long, setLong] = useState(0);
  useEffect(() => { const a = setTimeout(() => setLong(1), 700), b = setTimeout(() => setLong(2), 11000); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  const by = s.before?.by;
  return <Screen glow onBack={long ? onBack : undefined}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid, paddingBottom: 60 }}><Mark size={72} c={c} />{long > 0 && <><Say tone="mut" center accessibilityLiveRegion="polite">{long < 2 ? text : s.status === 'off' ? t('offline') : by ? t('asleep', { name: by }) : t('asleep.any')}</Say><ActivityIndicator color={c.acc} /></>}</View></Screen>;
}
