import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { AppState } from 'react-native';

/** Tells when someone leaves the app (another app, a call, the lock button) and when they're back. */
export function onLife(f: (here: boolean) => void) {
  let was = true;
  const sub = AppState.addEventListener('change', s => { const here = s === 'active'; if (s === 'inactive' || here === was) return; was = here; f(here); });
  return () => sub.remove();
}
/** In a room the screen stays on. */
export const stayAwake = (on: boolean) => { (on ? activateKeepAwakeAsync('room') : deactivateKeepAwake('room')).catch(() => {}); };
