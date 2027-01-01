// Every portrait's number, set and two names. A number never changes once people have used it.
import { animals } from './animals.mjs';
import { people } from './people.mjs';
import { home, play, sky } from './things.mjs';
const shifted = p => [...p.bg, `<g transform="translate(-24 -18) scale(1.24)">${p.svg}</g>`];
const P = n => shifted(people['p' + n]);
export const list = [
  ['people', { cardigan: ['Silver beard and glasses', 'لحية فضية ونظارة', P(1)], hoops: ['Long wavy hair', 'شعر طويل مموّج', P(2)], scarf: ['Cream headscarf', 'حجاب كريمي', P(3)], rollneck: ['Short beard', 'لحية قصيرة', P(4)], pearls: ['Silver hair and pearls', 'شعر فضي ولؤلؤ', P(5)], headphones: ['Curls and headphones', 'شعر مجعّد وسماعات', P(6)], puffs: ['Two puffs of hair', 'كعكتا شعر', P(7)], cap: ['Flat cap and moustache', 'قبعة وشارب', P(8)] }],
  ['animals', { falcon: ['Falcon', 'صقر'], cat: ['Cat', 'قطة'], fox: ['Fox', 'ثعلب'], horse: ['Horse', 'حصان'], owl: ['Owl', 'بومة'], tortoise: ['Tortoise', 'سلحفاة'], lion: ['Lion', 'أسد'], gazelle: ['Gazelle', 'غزال'] }, animals],
  ['home', { cedar: ['Cedar', 'أرزة'], coffee: ['Coffee pot', 'ركوة قهوة'], oud: ['Oud', 'عود'], pomegranate: ['Pomegranate', 'رمّانة'], lantern: ['Lantern', 'فانوس'], backgammon: ['Backgammon', 'طاولة زهر'], olive: ['Olive branch', 'غصن زيتون'], kite: ['Paper kite', 'طيّارة ورق'] }, home],
  ['sky', { moon: ['Moon', 'هلال'], comet: ['Comet', 'مذنّب'], lighthouse: ['Lighthouse', 'منارة'], boat: ['Sailing boat', 'مركب شراعي'], wave: ['Wave', 'موجة'], planet: ['Planet', 'كوكب'], telescope: ['Telescope', 'تلسكوب'], whale: ['Whale', 'حوت'] }, sky],
  ['play', { dice: ['Dice', 'نرد'], knight: ['Chess knight', 'حصان شطرنج'], vinyl: ['Record', 'أسطوانة'], camera: ['Camera', 'كاميرا'], football: ['Football', 'كرة قدم'], teapot: ['Teapot', 'إبريق شاي'], bicycle: ['Bicycle', 'دراجة'], radio: ['Old radio', 'راديو قديم'] }, play],
].flatMap(([set, names, art], s) => Object.entries(names).map(([key, [en, ar, own]], i) => ({ n: 200 + s * 8 + i, key, set, en, ar, art: own ?? art[key] })));

const lin = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, parts = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const white = c => 1.05 / (.2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]) + .05);
/** The picture's background as one colour, as light as it can be with a white letter on it still easy to read. */
export const colour = ([a]) => { let c = parts(a); while (white(c) < 5.2) c = c.map(v => v * .97); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase(); };
export const svg = (p, w, r = 0) => { const k = p.key + w; return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 200 200"${r ? ` style="border-radius:${r}"` : ''}><linearGradient id="g${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.art[0]}"/><stop offset="1" stop-color="${p.art[1]}"/></linearGradient><rect width="200" height="200" fill="url(#g${k})"/>${p.art[2].replace(/(id="|url\(#)([cf])(\d+)/g, `$1$2${k}_$3`)}</svg>`; };
