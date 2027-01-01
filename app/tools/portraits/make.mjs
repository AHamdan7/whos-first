// node tools/portraits/make.mjs [sheet]: writes the pictures into assets/portraits and the list into src/ui/portraits.ts. With `sheet`, only a page of all of them to look at.
import { writeFileSync } from 'node:fs';
import { openBrowser } from '../browser.mjs';
import { colour, list, svg } from './list.mjs';
const app = new URL('../../', import.meta.url).pathname, only = process.argv[2], b = await openBrowser(), p = await b.newPage({ viewport: { width: 1200, height: 600 } });
if (only) {
  // The same pictures as someone with the commonest kind of colour blindness sees them, and on each table.
  const row = (bg, w, f = '') => `<div style="background:${bg};padding:12px 16px;display:flex;flex-wrap:wrap;gap:${w > 60 ? 12 : 8}px${f}">${list.map(x => svg(x, w, '50%')).join('')}</div>`;
  await p.setContent(`<body style="margin:0"><svg width="0" height="0" style="position:absolute"><filter id="blind"><feColorMatrix values=".367 .861 -.228 0 0 .28 .673 .047 0 0 -.012 .043 .969 0 0 0 0 0 1 0"/></filter></svg>${row('#14130F', 96)}${row('#F4EEE2', 96)}${row('#14130F', 44)}${row('#F4EEE2', 44)}${row('#2E4B3C', 44)}${row('#C9B48F', 44)}${row('#3A3A3D', 44)}${row('#14130F', 24)}${row('#F4EEE2', 24)}${row('#14130F', 44, ';filter:url(#blind)')}`);
  await p.screenshot({ path: only, fullPage: true });
} else {
  let sum = 0;
  for (const x of list) {
    const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 288; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 288, 288); return c.toDataURL('image/webp', .9); }, svg(x, 576));
    const data = Buffer.from(url.split(',')[1], 'base64'); sum += data.length; if (data.length > 15000) throw new Error(`${x.key} is ${data.length} bytes`);
    if (x.n > 205) writeFileSync(`${app}assets/portraits/${x.n}.webp`, data); // the first six are as the owner approved them
  }
  const own = { 200: '#3D5A50', 201: '#7C4A3A', 202: '#7D5732', 203: '#46557A', 204: '#8A4B66', 205: '#2E6A6A' };
  writeFileSync(`${app}src/ui/portraits.ts`, `// Written by tools/portraits/make.mjs. Change tools/portraits/list.mjs instead.
import type { ImageSourcePropType } from 'react-native';
import { PORTRAIT } from './oldPictures';

export type PortraitSet = 'people' | 'animals' | 'home' | 'sky' | 'play';
export type Portrait = { /** Its number, 200 to 239. Never changes once used: rooms, scores and version 1 all keep it. */ n: number; key: string; set: PortraitSet; en: string; ar: string; /** This person's colour: the picture's background, deep enough for a white letter. */ color: string; src: ImageSourcePropType };

/** The pictures people choose from: five sets of eight. */
export const portraits: Portrait[] = [
${list.map(x => `  { n: ${x.n}, key: '${x.key}', set: '${x.set}', en: '${x.en}', ar: '${x.ar}', color: '${own[x.n] ?? colour(x.art)}', src: require('../../assets/portraits/${x.n}.webp') },`).join('\n')}
];
/** A number from version 1 gives the portrait of the same thing, if there is one. */
export const portrait = (n?: number | null) => { const to = PORTRAIT[n ?? -1] ?? n; return portraits.find(p => p.n === to); };
/** The nearest picture nobody has: from the same set if there is one. */
export const freeNear = (n: number, taken: Set<number | undefined>) => { const from = portrait(n), far = (p: Portrait) => (p.set === from?.set ? 0 : 100) + Math.abs(p.n - n); return [...portraits].filter(p => !taken.has(p.n)).sort((a, b) => far(a) - far(b))[0]?.n ?? n; };
`);
  console.log(`${list.length} portraits, ${Math.round(sum / 1024)} KB`);
}
await b.close();
