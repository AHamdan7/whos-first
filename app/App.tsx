import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { lazy, Suspense } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { First } from './src/screens/First';
import { Screens, useScreen } from './src/screens/useScreen';
import { Root } from './src/ui/Edge';
import { useTheme } from './src/ui/theme';
import { FONTS } from './src/ui/theme/fonts';

const TryLane = lazy(() => import('./src/screens/TryLane'));

export default function App() {
  const [ready, failed] = useFonts(FONTS), { color } = useTheme();
  const show = ready || failed || Platform.OS === 'web';       // a browser shows words at once, and the letters change when they arrive
  return (
    <Root colour={color.bg}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        {show && <Screens><Place /></Screens>}
      </SafeAreaProvider>
    </Root>
  );
}

function Place() {
  const { at } = useScreen();
  return at === 'lane' ? <Suspense fallback={null}><TryLane /></Suspense> : <First />;
}
