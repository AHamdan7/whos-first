import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/net/store';
import { testing } from './src/net/where';
import { Home, useAhead } from './src/screens/Home';
import { Screens, useScreen } from './src/screens/useScreen';
import { Root } from './src/ui/Edge';
import { usePage } from './src/ui/page';
import { useTheme } from './src/ui/theme';
import { FONTS } from './src/ui/theme/fonts';
import { Screen } from './src/ui/Screen';
import { Toasts } from './src/ui/Toast';
import { Way } from './src/ui/Way';
import { useT } from './src/words';

const Inside = lazy(() => import('./src/screens/Inside')), Profile = lazy(() => import('./src/screens/Profile')), Rankings = lazy(() => import('./src/screens/Profile').then(m => ({ default: m.Rankings }))), Gallery = lazy(() => import('./src/screens/Gallery'));
const web = Platform.OS === 'web';
if (testing) import('./src/screens/Inside');      // pretend phones are driven straight through the session in it. Never import('./src/net') by itself: what two late parts share moves into the first download

export default function App() {
  const [letters, failed] = useFonts(FONTS), [read, setRead] = useState(web), { color, dark } = useTheme(), { L } = useT();
  useEffect(() => { store.ready.then(() => setRead(true)); }, []);
  usePage({ bg: color.bg, L });
  const show = read && (letters || failed || web);       // a browser shows words at once, and the letters change when they arrive
  return (
    <Root colour={color.bg}>
      <SafeAreaProvider>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {show && <Way style={{ flex: 1 }}><Screens><Place /></Screens><Toasts /></Way>}
      </SafeAreaProvider>
    </Root>
  );
}

function Place() {
  const { at } = useScreen();
  useAhead(() => { import('./src/screens/Inside').then(() => import('./src/screens/Profile')).catch(() => {}); });       // so that joining is instant
  return at === 'home' ? <Home /> : <Suspense fallback={<Screen glow>{null}</Screen>}>{at === 'inside' ? <Inside /> : at === 'profile' ? <Profile /> : at === 'rankings' ? <Rankings /> : <Gallery />}</Suspense>;
}
