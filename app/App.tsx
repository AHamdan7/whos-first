import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/net/store';
import { testing } from './src/net/where';
import { First } from './src/screens/First';
import { Screens, useScreen } from './src/screens/useScreen';
import { Root } from './src/ui/Edge';
import { usePage } from './src/ui/page';
import { useTheme } from './src/ui/theme';
import { FONTS } from './src/ui/theme/fonts';
import { Toasts } from './src/ui/Toast';
import { Way } from './src/ui/Way';
import { useT } from './src/words';

const TryLane = lazy(() => import('./src/screens/TryLane')), Gallery = lazy(() => import('./src/screens/Gallery'));
const web = Platform.OS === 'web';
if (testing) import('./src/net');      // pretend phones are driven straight through it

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
  return at === 'home' ? <First /> : <Suspense fallback={null}>{at === 'lane' ? <TryLane /> : at === 'gallery' ? <Gallery /> : <First />}</Suspense>;
}
