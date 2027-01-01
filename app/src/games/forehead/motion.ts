import { DeviceMotion } from 'expo-sensors';
import { Dimensions } from 'react-native';

// Which way is down, as the phone feels it. In a browser this is motion.web.ts.
/** May we? Only from a tap: an iPhone asks there and then. */
export const ask = async () => { try { return (await DeviceMotion.requestPermissionsAsync()).granted && await DeviceMotion.isAvailableAsync(); } catch { return false; } };
/** Every reading, in g, until the returned function is called. `z` is 1 with the screen facing the floor. Both kinds of phone say it the same way round here. */
export function listen(on: (t: number, x: number, y: number, z: number) => void) {
  DeviceMotion.setUpdateInterval(33); const s = DeviceMotion.addListener(e => { const a = e.accelerationIncludingGravity; if (a) on(Date.now(), a.x / 9.81, a.y / 9.81, a.z / 9.81); }); return () => s.remove();
}
/** How far the phone has already turned the page. The app stays upright on a phone. */
export const turned = () => { const { width, height } = Dimensions.get('window'); return width > height ? 90 : 0; };
