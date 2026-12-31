import { SETS } from './avatars.js';

// Every player is a dish on the table, or one of the pictures in avatars.js. Drawn here as small vector pictures, with four faces each.
const body = (s, dark, light) => s(dark) + `<g transform="translate(1.6 .8) scale(.92)">${s(light)}</g>`;
const leaf = (x, y, r = 0, c = '#3f8f3a') => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0c4-13 17-16 26-11C22 0 12 6 0 0z" fill="${c}"/>`;
const el = (x, y, a, b, r = 0) => c => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;
const p = d => c => `<path d="${d}" fill="${c}"/>`;
const all = (...f) => c => f.map(g => g(c)).join('');

// name, main colour, picture, where the face goes
const F = [
  [['Lemon', 'ليمون'], '#ffd21f', body(all(el(50, 53, 32, 26, -22), el(20, 65, 9, 8), el(80, 41, 9, 8)), '#e0a500', '#ffd21f') + leaf(56, 27, -8), 49, 53],
  [['Tomato', 'طماطم'], '#e8402a', body(el(50, 57, 36, 30), '#b8261a', '#ee4a32') + '<path d="M50 32l-7-8-1 8-13-2 9 8-7 6 12-3 7 8 7-8 12 3-7-6 9-8-13 2-1-8z" fill="#3f8f3a"/>', 50, 61],
  [['Aubergine', 'باذنجان'], '#6b2a86', body(p('M60 26c17 7 25 23 21 40-4 15-17 23-33 23-20 0-32-14-30-30 2-14 15-16 23-24 6-6 9-13 19-9z'), '#451659', '#7a3399') + '<path d="M46 30c4-10 16-14 26-6 5 4 5 12 1 16-5-5-8-4-11 0-4-7-9-9-16-10z" fill="#3f8f3a"/><path d="M66 24l7-13" stroke="#3f8f3a" stroke-width="6" stroke-linecap="round"/>', 48, 62],
  [['Olive', 'زيتون'], '#93a92f', body(el(50, 54, 28, 34, 12), '#6c7f1c', '#a3b93c') + '<ellipse cx="57" cy="25" rx="9" ry="6" fill="#e0341f" transform="rotate(12 57 25)"/>', 48, 58],
  [['Pomegranate', 'رمان'], '#c81e4a', '<path d="M38 30l-5-17 11 7 6-11 6 11 11-7-5 17z" fill="#8f1033"/>' + body(el(50, 58, 33, 32), '#8f1033', '#d32a55'), 50, 60],
  [['Orange', 'برتقال'], '#ff8a1f', body(el(50, 55, 33, 33), '#d9650a', '#ff932e') + leaf(51, 25, -14) + '<circle cx="30" cy="42" r="1.6" fill="#d9650a"/><circle cx="70" cy="72" r="1.6" fill="#d9650a"/><circle cx="35" cy="77" r="1.6" fill="#d9650a"/>', 50, 56],
  [['Watermelon', 'بطيخ'], '#ff5a5f', '<path d="M6 34h88c0 28-20 48-44 48S6 62 6 34z" fill="#2f7d3b"/><path d="M12 34h76c0 25-17 41-38 41S12 59 12 34z" fill="#e9f7d5"/><path d="M17 34h66c0 22-15 35-33 35S17 56 17 34z" fill="#ff5a5f"/><g fill="#3a1230"><ellipse cx="28" cy="43" rx="2" ry="3"/><ellipse cx="72" cy="43" rx="2" ry="3"/><ellipse cx="36" cy="60" rx="2" ry="3"/><ellipse cx="64" cy="60" rx="2" ry="3"/></g>', 50, 49],
  [['Chilli', 'فلفل'], '#e0341f', body(p('M26 26c14-6 31 0 36 17 4 16 14 27 29 31-20 12-47 5-58-14-8-13-14-29-7-34z'), '#a81f10', '#ee4430') + '<path d="M20 32c0-10 10-14 18-9l-6 11z" fill="#3f8f3a"/><path d="M25 25c-3-6-3-10 2-15" stroke="#3f8f3a" stroke-width="6" fill="none" stroke-linecap="round"/>', 45, 51],
  [['Bread', 'خبز'], '#e9b06a', body(el(50, 55, 39, 31), '#b97a35', '#f0bd7c') + '<g fill="#d79a50"><ellipse cx="26" cy="46" rx="6" ry="4"/><ellipse cx="72" cy="43" rx="7" ry="4"/><ellipse cx="68" cy="72" rx="6" ry="3.5"/><ellipse cx="33" cy="73" rx="5" ry="3"/></g>', 50, 56],
  [['Tea', 'شاي'], '#d9722a', '<path d="M42 12c-6-6 5-8 0-13M57 12c-6-6 5-8 0-13" transform="translate(0 4)" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="50" cy="87" rx="33" ry="7" fill="#fff"/><ellipse cx="50" cy="85" rx="33" ry="7" fill="#bfe6f5"/><path d="M27 18h46l-5 26c9 10 8 31-4 40H36c-12-9-13-30-4-40z" fill="#d8f1fa"/><path d="M29.500 30h41l-3 15c9 10 7 29-4 36H36.500c-11-7-13-26-4-36z" fill="#b4511a"/><path d="M31 30h34l-3 15c7 10 6 26-2 34H38c-9-8-10-24-3-34z" fill="#d9722a"/>', 49, 58],
  [['Coffee pot', 'دلة'], '#e0a42e', '<path d="M68 42c24-6 24 34 4 32" fill="none" stroke="#a87212" stroke-width="7"/><path d="M38 48L10 34c2 12 10 22 24 30z" fill="#c48a1c"/>' + body(p('M34 88h36c9-16 3-29-6-39l-4-14H44l-4 14c-9 10-15 23-6 39z'), '#a87212', '#eab43e') + '<path d="M40 35c2-9 6-12 12-12s10 3 12 12z" fill="#c48a1c"/><circle cx="52" cy="17" r="5" fill="#eab43e"/>', 51, 65],
  [['Pistachio', 'فستق'], '#9cc04a', body(el(50, 55, 30, 35, 8), '#c9a56a', '#efd6a4') + '<path d="M44 18c14-3 25 9 27 24-9 1-23-8-27-24z" fill="#8bb23a"/><path d="M48 22c9 0 17 8 19 17-8 0-16-7-19-17z" fill="#b7d968"/>', 47, 60],
  [['Grapes', 'عنب'], '#5b57c9', [[32, 42], [50, 40], [68, 42], [40, 57], [60, 57], [50, 73], [50, 56]].map(([x, y]) => `<circle cx="${x + 1.500}" cy="${y + 2}" r="13" fill="#3f3a9e"/><circle cx="${x}" cy="${y}" r="12.500" fill="#6a66dd"/>`).join('') + leaf(50, 28, -18) + '<path d="M50 29V14" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/>', 50, 53],
  [['Avocado', 'أفوكادو'], '#6fa53a', body(p('M50 10c13 0 17 14 22 26 9 20 6 53-22 53S19 56 28 36c5-12 9-26 22-26z'), '#2f5a22', '#4d8330') + '<path d="M50 18c9 0 12 12 16 22 7 17 5 42-16 42S27 57 34 40c4-10 7-22 16-22z" fill="#e3ee9a"/><circle cx="50" cy="61" r="17.500" fill="#7a4a21"/><circle cx="48.500" cy="59.500" r="15" fill="#9a6230"/>', 49, 61],
  [['Carrot', 'جزر'], '#ff7a1a', '<path d="M50 30C38 22 36 10 38 4c6 4 9 9 12 16 1-9 4-15 9-19 4 8 1 19-9 29z" fill="#3f8f3a"/>' + body(p('M27 34c10-11 36-11 46 0 5 8-12 52-23 58-11-6-28-50-23-58z'), '#d4560a', '#ff8a33') + '<path d="M30 66l9-1M61 74l-8 1" stroke="#d4560a" stroke-width="3" stroke-linecap="round"/>', 50, 48],
];
const MORE = SETS.flatMap(s => s.list.map(a => ({ name: [a[0], a[1]], art: a[2], x: a[3], y: a[4], ink: a[5], pixel: s.pixel })));
export const FOOD_NAMES = [...F.map(f => f[0]), ...MORE.map(m => m.name)];
export const AVATARS = FOOD_NAMES.length;
// The sets shown when picking a picture, as [name, first number, how many]
export const GROUPS = [{ name: ['Food', 'مأكولات'], list: F }, ...SETS].map((s, i, l) => ({ name: s.name, n: s.list.length, from: l.slice(0, i).reduce((a, x) => a + x.list.length, 0) }));
export const groupOf = av => GROUPS.find(g => av >= g.from && av < g.from + g.n) ?? GROUPS[0];
export const COLOURS = F.map(f => f[1]);

const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6"/><circle cx="${x - 1}" cy="${y - 1.300}" r="1.200" fill="#fff"/>`;
const shut = (x, y) => `<path d="M${x - 4} ${y}q4 4 8 0" fill="none" stroke-width="2.600"/>`;
const FACES = [
  (x, y) => eye(x - 9, y) + eye(x + 9, y) + `<path d="M${x - 6} ${y + 6}q6 7 12 0" fill="none" stroke-width="2.800"/>`,                              // smiling
  (x, y) => shut(x - 9, y) + shut(x + 9, y) + `<circle cx="${x}" cy="${y + 8}" r="2.400"/>`,                                                      // asleep
  (x, y) => eye(x - 9, y) + shut(x + 9, y) + `<path d="M${x - 6} ${y + 6}q7 7 13-2" fill="none" stroke-width="2.800"/>`,                           // winking
  (x, y) => eye(x - 9, y - 1) + eye(x + 9, y - 1) + `<ellipse cx="${x}" cy="${y + 9}" rx="4" ry="5"/>`,                                           // amazed
];
// The same moods made of squares, for the pixel pictures
const dot = (x, y, w = 1, h = 1) => `<rect x="${x * 8 + 2}" y="${y * 8 + 2}" width="${w * 8}" height="${h * 8}"/>`;
const grin = (x, y) => dot(x - 2, y + 2.500, 1, .5) + dot(x + 1, y + 2.500, 1, .5) + dot(x - 1.500, y + 3, 3, .5);
const PIXEL = [
  (x, y) => dot(x - 2, y, 1, 1.500) + dot(x + 1, y, 1, 1.500) + grin(x, y), (x, y) => dot(x - 2.500, y + 1, 1.500, .5) + dot(x + 1, y + 1, 1.500, .5) + dot(x - .5, y + 2.500),
  (x, y) => dot(x - 2, y, 1, 1.500) + dot(x + 1, y + 1, 1.500, .5) + grin(x, y), (x, y) => dot(x - 2, y - .5, 1, 1.500) + dot(x + 1, y - .5, 1, 1.500) + dot(x - 1, y + 2, 2, 1.500)];
const cache = {};
export function foodSvg(i, mood = 0) {
  const k = `${i}.${mood}`; if (cache[k]) return cache[k];
  const m = MORE[i - F.length], ink = m?.ink ?? '#2a1033';
  if (m) return cache[k] = `<svg viewBox="0 0 100 100" aria-hidden="true">${m.art}<g fill="${ink}" stroke="${ink}" stroke-width="0" stroke-linecap="round">${m.pixel ? PIXEL[mood](m.x, m.y) : m.ink ? FACES[mood](m.x, m.y).replace(/fill="#fff"/g, 'fill="#1b0922"') : FACES[mood](m.x, m.y)}</g></svg>`;
  const [, , art, x, y] = F[i] ?? F[0];
  return cache[k] = `<svg viewBox="0 0 100 100" aria-hidden="true">${art}<g fill="#2a1033" stroke="#2a1033" stroke-width="0" stroke-linecap="round">${FACES[mood](x, y)}</g></svg>`;
}
