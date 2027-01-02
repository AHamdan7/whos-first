import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSession } from '../net';
import { cloud } from '../net/cloud';
import { proofOf } from '../net/derive';
import { choose, cleanCard, groupOf, groups, keep, meet, readCard } from '../net/groups';
import { readInvite } from '../net/invite';
import { known, me } from '../net/me';
import { openWriter, ready as myQuiz, useWriter } from '../net/quizbox';
import { holdBack } from '../ui/back';
import { Mark, prepare, Say, Screen, space, toast, useTheme } from '../ui';
import { useT } from '../words';
import { setGuided } from './guide/seen';
import { JoinCode } from './JoinCode';
import { JoinDoor } from './JoinDoor';
import { JoinTrouble } from './JoinTrouble';
import { Final } from './Final';
import { Lobby } from './Lobby';
import { Results } from './Results';
import { Room } from './Room';
import { Shelf } from './Shelf';
import { MeForm } from './MeForm';
import * as words from './room.words';
import { RoomSheets, type Open } from './RoomSheets';
import { Come } from './street/Come';
import { letGo, startGoingIn, stay, useGoIn } from './street/Live';
import { Lobby as Street } from './street/Lobby';
import { Make } from './street/Make';
import { useScreen, type Ask } from './useScreen';
import { WriterHere } from './Writer';

export { GalleryInk } from './GalleryInk';
export { default as Profile } from './Profile';       // in the same part, because they share nearly everything (see App.tsx)
export { default as Rankings } from './Rankings';
export { WriterPage } from './Writer';
export { QuizIn } from './QuizIn';
export { Live } from './street/Live';

/** From the door onwards. The room itself decides what's on screen: this only asks who you are, and says what's wrong. */
export default function Inside() {
  const { ask, home, back } = useScreen(), { t } = useT(words), s = useSession(), [how, setHow] = useState<Ask | undefined>(ask), [ready, setReady] = useState(known), [sheet, open] = useState<Open>(null), [keen, setKeen] = useState(false), [choosing, pick] = useState(false), code = useRef(''), tried = useRef<Ask>(undefined);
  const begin = (a = how) => {
    stay(); setHow(a); if (!a) return home();
    if (a.how === 'link') { if (!(s.looking && s.key === readInvite(a.where)?.key)) s.look(me(), a.where); }
    else if (a.how === 'group') { if (!startGoingIn(a.key)) home(); }
    else if (a.how === 'make' || a.how === 'code') { if (s.looking && (s.key || a.how === 'make')) s.drop(); }       // digits that came in a link are being looked for already, and have no key yet
    else if (a.how === 'back') { if (!s.S && !s.back(me())) home(); }
    else if (a.how === 'try') { const z = myQuiz(a.fun); if (!z) return back(); s.tryQuiz({ ...me(), name: me().name || z.name }, z, a.fun); }
    else if (known()) a.how === 'start' ? s.create(me()) : s.practise(me(), 4);
  };
  useEffect(() => { if (s.mode && !s.trouble && ask?.how === 'link' && !s.looking) s.leave(); begin(ask); }, [ask]);
  // Found the room. Someone we know goes straight in when they typed its code, or if their seat is still there. In a group that's new to them, they say which house first.
  const grp = s.S?.grp, g = groupOf(s.key), mine = s.looking && !!s.S?.players.some(p => p.id === me().id), typed = how?.how === 'code', inn = s.joined && !!s.S, enter = how?.how === 'group' ? how.key : null, seat = mine || keen || typed && !!s.S && (!grp || !!g && (!!g.mine || !g.houses.length));
  useEffect(() => { if (s.looking && s.key && known() && seat && !enter) { setKeen(false); if (grp) meet(cleanCard({ ...grp, code: s.code, key: s.key })!); s.sit(me()); } }, [s.looking, s.key, seat]);
  useGoIn(enter);
  // Back to a group's room that has closed meanwhile: its street says so better than waiting does.
  useEffect(() => { if (how?.how !== 'back' || inn || s.trouble) return; const w = setInterval(() => { if (s.mode === 'guest' && !s.S && groupOf(s.key) && s.waited > 7000 && s.lines.up > 0) { s.drop(); out(); } }, 500); return () => clearInterval(w); }, [how, inn, s.trouble]);
  useEffect(() => { if (!inn) return; holdBack.ask = () => open('leave'); return () => { holdBack.ask = null; }; }, [inn]);
  useEffect(() => { if (!inn) return; prepare(); const w = setTimeout(() => import('../stage/load').then(m => m.loadStage()).catch(() => {}), 3000); return () => clearTimeout(w); }, [inn]);      // the drawing engine, fetched quietly for the sports
  useEffect(() => { if (inn && s.isMaster && !['start', 'alone', 'back', 'try', 'make', 'group'].includes(how?.how ?? '')) toast(t('crowned.you'), 'crown'); }, [s.isMaster]);
  const trying = how?.how === 'try', out = () => { holdBack.ask = null; trying ? back() : home(); }, writing = useWriter();

  const trouble = s.trouble && <JoinTrouble why={s.trouble} typed={typed} onHome={() => { s.clear(); out(); }} onAgain={() => {
    const why = s.trouble; s.clear(); if (why === 'twin') return begin({ how: 'back' }); setKeen(why === 'full' || why === 'out'); if (!typed) begin(how); else if (why !== 'none' && why !== 'wait') s.look(me(), code.current); }} />;
  const phase = s.S?.phase, shelf = () => pick(true);
  useEffect(() => { if (phase === 'game') { setGuided(); pick(false); openWriter(null); } }, [phase]);
  useEffect(() => () => { openWriter(null); if (s.mode && !s.joined && !s.looking) s.drop(); else if (s.looking) letGo(); }, []);       // gone back while it was still looking
  useEffect(() => { if (trying && inn && (phase === 'lobby' || phase === 'final')) { s.leave(); out(); } }, [phase]);       // stopped before it began
  if (s.trouble) return trouble;
  if (inn) return <>{phase === 'game' ? <Room open={open} /> : writing !== null ? <WriterHere fun={writing} close={() => openWriter(null)} /> : choosing ? <Shelf close={() => pick(false)} /> : phase === 'board' ? <Results open={open} shelf={shelf} back={trying ? () => { s.leave(); out(); } : undefined} /> : phase === 'final' ? <Final open={open} /> : grp ? <Street open={open} shelf={shelf} /> : <Lobby open={open} shelf={shelf} />}<RoomSheets at={sheet} open={open} out={out} /></>;
  if (how?.how === 'make') return <Make family={how.family} scores={!!cloud.fam && !groups().some(x => x.f)} once={() => begin({ how: 'start' })} onBack={out} onDone={(x, bring) => { const y = bring ? { ...x, f: proofOf(cloud.fam!, x.key) } : x; keep(y); choose(y.key); setReady(true); s.openFor(me(), y); }} />;
  if (typed && grp && !seat) return <Come onBack={() => { s.drop(); out(); }} later={out} />;
  if (typed && (!s.key || known())) return <JoinCode first={how.how === 'code' && tried.current !== how ? how.code : undefined} busy={!!s.mode} onBack={() => { s.drop(); out(); }} onCode={where => { code.current = where; tried.current = how; if (readCard(where)) return begin({ how: 'link', where }); s.look(me(), where); }} />;
  if (how?.how === 'link' && (grp || readCard(how.where))) return <Come address={how.where} onBack={() => { s.drop(); out(); }} later={out} />;
  if (how?.how === 'link' || typed) return <JoinDoor onBack={() => { s.leave(); out(); }} />;
  if (!ready && how?.how !== 'back' && !trying) return <MeForm act={t(how?.how === 'start' ? 'open' : 'go')} onDone={() => { setReady(true); begin(); }} page={(form, button) => <Screen glow onBack={out} title={t('who')} foot={button}>{form}</Screen>} />;
  return <Moment text={t(how?.how === 'back' ? 'backing' : 'opening')} onBack={() => { s.leave(); out(); }} />;
}

/** While something is on its way. After a few seconds it says what, and offers the way back. */
function Moment({ text, onBack }: { text: string; onBack(): void }) {
  const { color: c } = useTheme(), { t } = useT(words), s = useSession(), [long, setLong] = useState(0);
  useEffect(() => { const a = setTimeout(() => setLong(1), 900), b = setTimeout(() => setLong(2), 8000); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  const by = s.before?.by;
  return <Screen glow onBack={long ? onBack : undefined}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid, paddingBottom: 60 }}><Mark size={72} c={c} />{long > 0 && <><Say tone="mut" center accessibilityLiveRegion="polite">{long < 2 ? text : s.status === 'off' ? t('offline') : by ? t('asleep', { name: by }) : t('asleep.any')}</Say><ActivityIndicator color={c.acc} /></>}</View></Screen>;
}
