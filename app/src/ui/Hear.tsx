import { useT } from '../words';
import { Card } from './Card';
import { canBuzz } from './feel';
import { Toggle } from './Pick';
import { setPref, usePrefs } from './prefs';

/** Sound and touch, on or off. In the profile and in the room's menu. */
export function Hear() {
  const { t } = useT(), { sound, buzz } = usePrefs();
  return <Card rows><Toggle title={t('sound')} sub={t('sound.s')} on={sound} onChange={v => setPref('sound', v)} />{canBuzz && <Toggle title={t('buzz')} on={buzz} onChange={v => setPref('buzz', v)} />}</Card>;
}
