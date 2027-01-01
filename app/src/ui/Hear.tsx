import { View } from 'react-native';
import { useT } from '../words';
import { Card } from './Card';
import { canBuzz } from './feel';
import { Seg, Toggle } from './Pick';
import { setPref, TEXT, usePrefs } from './prefs';
import { Say } from './Say';
import { space } from './theme';

/** How big the letters are, and sound and touch on or off. In the profile, and in the room's menu for whoever finds the letters small in the middle of a game. */
export function Hear() {
  const { t } = useT(), { sound, buzz, text } = usePrefs();
  return <><View style={{ gap: space.small }}><Say bold>{t('text')}</Say><Seg<number> label={t('text')} of={TEXT.map(k => ({ k, label: t(`text.${k}` as 'text.1') }))} at={text} onPick={k => setPref('text', k)} /></View><Card rows><Toggle title={t('sound')} sub={t('sound.s')} on={sound} onChange={v => setPref('sound', v)} />{canBuzz && <Toggle title={t('buzz')} on={buzz} onChange={v => setPref('buzz', v)} />}</Card></>;
}
