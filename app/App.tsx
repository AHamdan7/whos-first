import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/net/store';
import { testing } from './src/net/where';
import { Home, Lost, useAhead } from './src/screens/Home';
import { Screens, useScreen } from './src/screens/useScreen';
import { Root } from './src/ui/Edge';
import { usePage } from './src/ui/page';
import { useTheme } from './src/ui/theme';
import { FONTS } from './src/ui/theme/fonts';
import { Screen } from './src/ui/Screen';
import { Toasts } from './src/ui/Toast';
import { Way } from './src/ui/Way';
import { useT } from './src/words';

// On a weak line it asks a few times before it says so.
const main = async () => { for (let n = 1; ; n++) try { return await import('./src/screens/Inside'); } catch (e) { if (n > 3) throw e; await new Promise(r => setTimeout(r, 800 * n)); } };
const Inside = lazy(main), Profile = lazy(() => main().then(m => ({ default: m.Profile }))), Rankings = lazy(() => main().then(m => ({ default: m.Rankings }))), WriterPage = lazy(() => main().then(m => ({ default: m.WriterPage }))), QuizIn = lazy(() => main().then(m => ({ default: m.QuizIn }))), Gallery = lazy(() => import('./src/screens/Gallery'));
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
  useAhead(() => { import('./src/screens/Inside').catch(() => {}); });       // so that joining is instant
  return at === 'home' ? <Home /> : <Safe key={at}><Suspense fallback={<Screen glow>{null}</Screen>}>{at === 'inside' ? <Inside /> : at === 'profile' ? <Profile /> : at === 'rankings' ? <Rankings /> : at === 'writer' ? <WriterPage /> : at === 'quizin' ? <QuizIn /> : <Gallery />}</Suspense></Safe>;
}

/** A page that never arrived, or broke: a way on, in place of an empty screen. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError = () => ({ bad: true }); componentDidCatch(e: unknown) { console.error(e); } render() { return this.state.bad ? <Lost again={() => web ? location.reload() : this.setState({ bad: false })} /> : this.props.children; } }
