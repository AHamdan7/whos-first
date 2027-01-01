import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useT } from '../words';
import { useTheme, type Colours } from './theme';

const ring = (x: number, y: number, r: number) => `M${x + r} ${y}a${r} ${r} 0 1 1-${2 * r} 0 ${r} ${r} 0 0 1 ${2 * r} 0Z`;
/** Every small drawing in the app: 24 by 24, one line 2 thick, round ends. Add one here rather than drawing it in a screen. */
const SHAPES = {
  sun: ring(12, 12, 4.2) + 'M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z',
  x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', tick: 'M5 12.5 10 17.5 19 7.5', more: 'M5 12h.01M12 12h.01M19 12h.01',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', list: 'M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01', bulb: 'M9.5 17.5h5M10.5 20.5h3M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2v1h5v-1c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3.5Z', file: 'M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20ZM14 3.5v4h4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1.2-1.2',
  ahead: 'M6 6l9 6-9 6ZM18.5 6v12', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', leave: 'M10 4.5H5v15h5M9.5 12H20M16 8l4 4-4 4',
  share: 'M12 15V4M8 7.5 12 3.5l4 4M5 12v7h14v-7', copy: 'M10 9h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM5 15V6a1 1 0 0 1 1-1h9', key: 'M5 9h14M5 15h14M10 4 8 20M16 4l-2 16', search: ring(11, 11, 6) + 'M15.5 15.5 20 20',
  rank: 'M5 20v-6M12 20V5M19 20v-9', trophy: 'M8 4.5h8V10a4 4 0 0 1-8 0ZM8 6H4.5c0 3 1.2 4.8 3.7 5.2M16 6h3.5c0 3-1.2 4.8-3.7 5.2M12 14v3.5M8.5 19.5h7', crown: 'M4 8l4 4 4-6.5 4 6.5 4-4-1.6 10H5.6Z', heart: 'M12 20.2C6 15.4 3 12.2 3 8.3 3 5.5 5.1 3.6 7.6 3.6c1.8 0 3.5 1 4.4 2.7.9-1.7 2.6-2.7 4.4-2.7C18.9 3.6 21 5.5 21 8.3c0 3.9-3 7.1-9 11.9Z',
  me: ring(12, 8.5, 3.7) + 'M5 20c.6-4 3.4-5.8 7-5.8s6.4 1.8 7 5.8', people: ring(8.8, 8.7, 3.2) + 'M3 19.5c.5-3.6 2.7-5.2 5.8-5.2s5.3 1.6 5.8 5.2M15.5 5.7a3.2 3.2 0 0 1 0 6M17 14.6c2.2.5 3.6 2.1 4 4.9', away: 'M6 6h7l-7 8h7M15 12h4l-4 5h4',
  eye: 'M2.5 12C4.8 7.8 8.2 5.8 12 5.8s7.2 2 9.5 6.2c-2.3 4.2-5.7 6.2-9.5 6.2S4.8 16.2 2.5 12Z' + ring(12, 12, 2.8), clock: ring(12, 12, 8.5) + 'M12 7.2V12l3.2 2', pause: 'M8.5 5.5v13M15.5 5.5v13', play: 'M8 5.2v13.6L19 12Z',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9' + ring(15, 7, 2) + ring(9, 17, 2), sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5M21 9.5l-5 5', text: 'M4 18 9 6l5 12M5.6 14h6.8M15 18l3-7 3 7M16 15.7h4', globe: ring(12, 12, 8.5) + 'M3.5 12h17M12 3.5c3 2.6 4 5.4 4 8.5s-1 5.9-4 8.5c-3-2.6-4-5.4-4-8.5s1-5.9 4-8.5Z',
  camera: 'M5 8h3L9.5 5.5h5L16 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z' + ring(12, 13.2, 3.2), photo: 'M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01', edit: 'M5 19l1-4L16.5 4.5l3 3L9 18Z', trash: 'M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7',
  skip: ring(12, 12, 8.5) + 'M6.2 6.2l11.6 11.6', robot: 'M6.5 9h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 17.5v-7A1.5 1.5 0 0 1 6.5 9ZM12 9V5M12 4.6h.01M9 13h.01M15 13h.01M9.5 16h5',
  rubber: 'M9.5 19.5 4.7 14.7a1.5 1.5 0 0 1 0-2.100l7.600-7.600a1.500 1.500 0 0 1 2.100 0l4.800 4.800a1.500 1.500 0 0 1 0 2.100l-7.600 7.600ZM8.500 8.800l6.900 6.900M9.500 19.500h10', undo: 'M8.500 6 4.500 10l4 4M4.500 10h9.500a5 5 0 0 1 0 10h-3', bin: 'M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500',
  lock: 'M7 11h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3', warn: 'M12 4.2 20.6 19.5H3.4ZM12 10v4M12 16.9h.01', qr: 'M5 5h5v5H5ZM14 5h5v5h-5ZM5 14h5v5H5ZM14 14h2M19 14v2M14 19h1M18.5 19h.5', scan: 'M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16', chat: 'M12 4a8 8 0 1 1-3.9 15L4 20l1.1-3.9A8 8 0 0 1 12 4Z', flag: 'M6 21V4M6 5h11.5l-2.5 4 2.5 4H6', bolt: 'M13 3 5.5 13.5H11L10 21l8-11h-5.5Z', help: ring(12, 12, 8.5) + 'M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.6h.01', smile: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM8.6 13.8c.7 1.3 1.900 2.100 3.400 2.100s2.700-.8 3.400-2.100M9.300 9.900h.01M14.700 9.900h.01', again: 'M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 3.8v4h-4',
};
export type IconName = keyof typeof SHAPES;
export const ICONS = Object.keys(SHAPES) as IconName[];
const THICK: IconName[] = ['more', 'tick', 'pause'], TURNS: IconName[] = ['back', 'next', 'leave', 'ahead'];       // arrows that follow the reading direction

/** A small drawing beside words, or alone in a `Round` button. Never the only sign of what something means. */
export function Icon({ name, size = 20, tone = 'ink', color: own }: { name: IconName; size?: number; tone?: keyof Colours; /** On something with a colour of its own, such as a card. */ color?: string }) {
  const { color } = useTheme(), { rtl } = useT();
  const drawn = (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={SHAPES[name]} fill="none" stroke={own ?? color[tone]} strokeWidth={THICK.includes(name) ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
  return rtl && TURNS.includes(name) ? <View style={{ transform: [{ scaleX: -1 }] }}>{drawn}</View> : drawn;
}
