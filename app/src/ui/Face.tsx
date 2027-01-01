import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useT } from '../words';
import { Ease } from './Ease';
import { Icon, type IconName } from './Icon';
import { portrait } from './portraits';
import { usePhoto } from './photos';
import { Say } from './Say';
import { ON_PEOPLE, PEOPLE, seen, useTheme, type Colours } from './theme';
import { hasArabic, onFace } from './theme/fonts';

export type Person = { id?: string; name: string; av?: number | null; ph?: string };
/** This person's own colour: their portrait's, or one worked out from their id so it's the same on every phone. */
export const colourOf = (p: Person) => portrait(p.av)?.color ?? PEOPLE[[...(p.id || p.name)].reduce((n, ch) => (n * 31 + ch.codePointAt(0)!) % 9973, 7) % PEOPLE.length];

type FaceProps = { p: Person; /** 24 to 96. */ size?: number; /** A ring round it: their own colour, or a colour's name. */ ring?: boolean | keyof Colours; /** Their phone isn't connected. */ away?: boolean; badge?: IconName; /** Read aloud. Leave out when their name is beside it. */ named?: boolean };
/** A person's picture: their photo, or their portrait, or their first letter until one arrives. Always use this, never an Image. */
export function Face({ p, size: d = 44, ring, away, badge, named }: FaceProps) {
  const { color: c } = useTheme(), { t } = useT(), photo = usePhoto(p.ph), mine = colourOf(p), src = photo ? { uri: photo } : portrait(p.av)?.src, letter = [...p.name.trim()][0]?.toLocaleUpperCase() ?? '·';
  const [here, setHere] = useState(false), small = Math.max(18, Math.round(d * .36));
  useEffect(() => setHere(false), [photo ?? p.av]);
  return (
    <View accessible={!!named} accessibilityRole={named ? 'image' : undefined} accessibilityLabel={named ? `${p.name}${away ? `, ${t('away')}` : ''}` : undefined} aria-hidden={named ? undefined : true} style={{ width: d, height: d }}>
      {ring && <View style={{ position: 'absolute', top: -4, start: -4, width: d + 8, height: d + 8, borderRadius: d, borderWidth: d < 40 ? 2 : 2.5, borderColor: ring === true ? seen(mine, c.bg) : c[ring] }} />}
      <View style={{ width: d, height: d, borderRadius: d / 2, overflow: 'hidden', backgroundColor: mine, alignItems: 'center', justifyContent: 'center', opacity: away ? .42 : 1 }}>
        {!here && <Text allowFontScaling={false} style={[onFace(d, hasArabic(letter)), { color: ON_PEOPLE }]}>{letter}</Text>}
        {src && <Ease to={{ opacity: here ? 1 : 0 }} style={{ position: 'absolute', top: 0, start: 0, width: d, height: d }}><Image source={src} onLoad={() => setHere(true)} style={{ width: d, height: d }} resizeMode="cover" accessible={false} /></Ease>}
      </View>
      {(away || badge) && d >= 36 && (
        <View style={{ position: 'absolute', bottom: -2, end: -2, width: small, height: small, borderRadius: small, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={away ? 'away' : badge!} size={small * .66} tone={away ? 'mut' : 'ink'} />
        </View>)}
    </View>
  );
}

/** A few faces overlapping, with how many more there are. For "who's answered" or "who's watching", not for choosing someone. */
export function Faces({ of, size: d = 32, most = 5, on = 'bg' }: { of: Person[]; size?: number; most?: number; /** What's behind them: the gap between faces is that colour. */ on?: keyof Colours }) {
  const { color: c } = useTheme(), { t } = useT(), shown = of.slice(0, of.length === most + 1 ? most + 1 : most), rest = of.length - shown.length;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={shown.map(p => p.name).join(', ') + (rest ? ` ${t('more', { n: rest })}` : '')} style={{ flexDirection: 'row', alignItems: 'center' }}>
      {shown.map((p, i) => <View key={p.id ?? p.name} style={{ marginStart: i ? -d * .28 : 0, borderRadius: d, borderWidth: 2, borderColor: c[on], backgroundColor: c[on] }}><Face p={p} size={d} /></View>)}
      {rest > 0 && <Say kind="meta" tone="mut" num style={{ marginStart: 6 }}>{`\u2066+${rest}\u2069`}</Say>}
    </View>
  );
}
