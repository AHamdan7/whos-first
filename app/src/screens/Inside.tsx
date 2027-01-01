import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSession } from '../net';
import { known, me } from '../net/me';
import { holdBack } from '../ui/back';
import { Mark, prepare, Say, Screen, space, toast, useTheme } from '../ui';
import { useT } from '../words';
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
import { useScreen, type Ask } from './useScreen';

export { default as Profile } from './Profile';       // in the same part, because they share nearly everything (see App.tsx)
export { default as Rankings } from './Rankings';

/** From the door onwards. The room itself decides what's on screen: this only asks who you are, and says what's wrong. */
export default function Inside() {
  const { ask, home } = useScreen(), { t } = useT(words), s = useSession(), [how, setHow] = useState<Ask | undefined>(ask), [ready, setReady] = useState(known), [sheet, open] = useState<Open>(null), [keen, setKeen] = useState(false), [choosing, pick] = useState(false), code = useRef('');
  const begin = (a = how) => {
    setHow(a); if (!a) return home();
    if (a.how === 'link') s.look(me(), a.where);
    else if (a.how === 'back') { if (!s.S && !s.back(me())) home(); }
    else if (a.how !== 'code' && known()) a.how === 'start' ? s.create(me()) : s.practise(me(), 4);
  };
  useEffect(() => { if (s.mode && !s.trouble && ask?.how === 'link') s.leave(); begin(ask); }, [ask]);
  // Found the room. Someone we know goes straight in when they typed its code, or if their seat is still there.
  const seat = s.looking && !!s.S?.players.some(p => p.id === me().id), typed = how?.how === 'code', inn = s.joined && !!s.S;
  useEffect(() => { if (s.looking && s.key && known() && (seat || typed || keen)) { setKeen(false); s.sit(me()); } }, [s.looking, s.key, seat, typed, keen]);
  useEffect(() => { if (!inn) return; holdBack.ask = () => open('leave'); return () => { holdBack.ask = null; }; }, [inn]);
  useEffect(() => { if (!inn) return; prepare(); const w = setTimeout(() => import('../stage/load').then(m => m.loadStage()).catch(() => {}), 3000); return () => clearTimeout(w); }, [inn]);      // the drawing engine, fetched quietly for the sports
  useEffect(() => { if (inn && s.isMaster && how?.how !== 'start' && how?.how !== 'alone' && how?.how !== 'back') toast(t('crowned.you'), 'crown'); }, [s.isMaster]);
  const out = () => { holdBack.ask = null; home(); };

  const trouble = s.trouble && <JoinTrouble why={s.trouble} typed={typed} onHome={() => { s.clear(); out(); }} onAgain={() => {
    const why = s.trouble; s.clear(); if (why === 'twin') return begin({ how: 'back' }); setKeen(why === 'full' || why === 'out'); if (!typed) begin(how); else if (why !== 'none' && why !== 'wait') s.look(me(), code.current); }} />;
  const phase = s.S?.phase, shelf = () => pick(true);
  useEffect(() => { if (phase === 'game') { pick(false); } }, [phase]);
  if (s.trouble) return trouble;
  if (inn) return <>{phase === 'game' ? <Room open={open} /> : choosing ? <Shelf close={() => pick(false)} /> : phase === 'board' ? <Results open={open} shelf={shelf} /> : phase === 'final' ? <Final open={open} /> : <Lobby open={open} shelf={shelf} />}<RoomSheets at={sheet} open={open} out={out} /></>;
  if (typed && (!s.key || known())) return <JoinCode busy={!!s.mode} onBack={out} onCode={where => { code.current = where; s.look(me(), where); }} />;
  if (how?.how === 'link' || typed) return <JoinDoor onBack={() => { s.leave(); out(); }} />;
  if (!ready && how?.how !== 'back') return <Screen glow onBack={out} title={t('who')}><MeForm act={t(how?.how === 'start' ? 'open' : 'go')} onDone={() => { setReady(true); begin(); }} /></Screen>;
  return <Moment text={t(how?.how === 'back' ? 'backing' : 'opening')} onBack={() => { s.leave(); out(); }} />;
}

/** While something is on its way. After a few seconds it says what, and offers the way back. */
function Moment({ text, onBack }: { text: string; onBack(): void }) {
  const { color: c } = useTheme(), { t } = useT(words), s = useSession(), [long, setLong] = useState(0);
  useEffect(() => { const a = setTimeout(() => setLong(1), 900), b = setTimeout(() => setLong(2), 8000); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  const by = s.before?.by;
  return <Screen glow onBack={long ? onBack : undefined}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.mid, paddingBottom: 60 }}><Mark size={72} c={c} />{long > 0 && <><Say tone="mut" center accessibilityLiveRegion="polite">{long < 2 ? text : s.status === 'off' ? t('offline') : by ? t('asleep', { name: by }) : t('asleep.any')}</Say><ActivityIndicator color={c.acc} /></>}</View></Screen>;
}
