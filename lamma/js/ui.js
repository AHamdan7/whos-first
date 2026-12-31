// Shared pieces every screen uses.
import { html, useState, useEffect, useRef } from '../vendor/preact.js';
import { T } from './i18n.js';
import { foodSvg, COLOURS, FOOD_NAMES, GROUPS, groupOf } from './art.js';

export { html, useState, useEffect, useRef };
export const prefs = { L: 0, both: true, big: false, sound: false };
// In Arabic, whatever is dropped into a sentence keeps its own direction, so a code like 293 799 can't come out back to front. Links stay clean.
const keep = x => prefs.L && typeof x === 'string' && x && !x.includes('://') ? '\u2068' + x + '\u2069' : x;
const fill = (s, v) => s.replace(/\{(\d)\}/g, (_, i) => keep(v[i]) ?? '');
export const t = (k, ...v) => fill(T[k]?.[prefs.L] ?? k, v);
export const pickL = pair => pair[prefs.L] || pair[0];
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A line in the reader's language, with the other language smaller underneath.
export const Bi = ({ t: pair, cls = '' }) => {
  const [a, b] = prefs.L ? [pair[1] || pair[0], pair[0]] : pair, two = prefs.both && b && b !== a;
  return html`<span class=${'bi ' + cls}><span><bdi>${a}</bdi></span>${two && html`<small lang=${prefs.L ? 'en' : 'ar'}><bdi>${b}</bdi></small>`}</span>`;
};
export const Food = ({ i, mood = 0, cls = '', style = '' }) => html`<span class=${'food ' + cls} style=${style} dangerouslySetInnerHTML=${{ __html: foodSvg(i, mood) }} />`;
export const Plate = ({ i, mood, cls = '', style = '' }) => html`<span class=${'plate ' + cls} style=${style}><${Food} i=${i} mood=${mood} /></span>`;
export const Face = ({ p, mood = 0, cls = '', sub }) => html`<span class=${`face ${cls} ${p.on === false ? 'gone' : ''}`}><${Plate} i=${p.av} mood=${p.on === false ? 1 : mood} /><b dir="auto">${p.name}</b>${sub && html`<small>${sub}</small>`}</span>`;

// The round table with its checked cloth. Dishes sit evenly around the edge.
export const Table = ({ people, me, children, tall }) => {
  const n = people.length, size = n > 11 ? 's' : n > 7 ? 'm' : 'l';
  return html`<div class=${`table ${size} ${tall ? 'tall' : ''}`}><div class="cloth" />${people.map((p, k) => {
    const a = -Math.PI / 2 + k / Math.max(n, 1) * 2 * Math.PI;
    return html`<div key=${p.id} class=${`seat ${p.on === false ? 'gone' : ''} ${p.id === me ? 'me' : ''}`} style=${`left:${50 + Math.cos(a) * 41}%;top:${50 + Math.sin(a) * 42}%;--d:${(k * .37) % 2}s`}><${Plate} i=${p.av} mood=${p.on === false ? 1 : p.mood ?? 0} />${p.name && html`<b><bdi>${p.name}</bdi></b>`}</div>`;
  })}<div class="middle">${children}</div></div>`;
};
// Who has answered: dishes hop up and colour in as each phone finishes.
export const Progress = ({ S }) => html`<div class="prog" aria-label=${`${S.g.got.length} / ${S.players.filter(p => p.on).length}`}>${S.players.filter(p => p.on || S.g.got.includes(p.id)).map(p => html`<${Food} key=${p.id} i=${p.av} mood=${S.g.got.includes(p.id) ? 0 : 1} cls=${S.g.got.includes(p.id) ? 'in' : ''} />`)}</div>`;

export function useClock(ms = 250, on = true) { const [, set] = useState(0); useEffect(() => { if (!on) return; const i = setInterval(() => set(n => n + 1), ms); return () => clearInterval(i); }, [ms, on]); }
export const secsLeft = g => g?.timed ? Math.max(0, Math.ceil((g.paused ? g.left : g.end - performance.now()) / 1000)) : null;
export const Timer = ({ g }) => {
  useClock(250, g.timed && !g.paused);
  if (!g.timed) return null;
  const left = g.paused ? g.left : Math.max(0, g.end - performance.now()), s = Math.ceil(left / 1000);
  return html`<div class=${`timer ${s <= 5 && !g.paused ? 'low' : ''}`} role="timer"><i style=${`transform:scaleX(${Math.min(1, left / g.dur)})`} /><span>${s}</span></div>`;
};
export const Count = ({ to, ms = 1400, wait = 0 }) => {
  const [v, set] = useState(reduced() ? to : 0);
  useEffect(() => { if (reduced()) return; let f; const t0 = performance.now() + wait, go = n => { const k = Math.min(1, Math.max(0, (n - t0) / ms)); set(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) f = requestAnimationFrame(go); }; f = requestAnimationFrame(go); return () => cancelAnimationFrame(f); }, [to]);
  return html`<span class="num">${v.toLocaleString('en')}</span>`;
};
export const Confetti = ({ n = 36 }) => reduced() ? null : html`<div class="confetti" aria-hidden="true">${[...Array(n)].map((_, i) => html`<i style=${`left:${(i * 37) % 100}%;background:${COLOURS[i % COLOURS.length]};--x:${(i * 53) % 80 - 40}px;--r:${(i * 97) % 720}deg;animation-delay:${(i * 71) % 900}ms;animation-duration:${2200 + (i * 131) % 1600}ms`} />`)}</div>`;
export const Seg = ({ value, set, items, label }) => html`<div class="opt"><span>${label}</span><div class="seg" role="group" aria-label=${label}>${items.map(([v, n]) => html`<button aria-pressed=${v === value} onClick=${() => set(v)}>${n}</button>`)}</div></div>`;
export const Chips = ({ value, set, items, label, min = 1 }) => html`<div class="opt"><span>${label}</span><div class="chips" role="group" aria-label=${label}>${items.map(([v, n]) => html`<button aria-pressed=${value.includes(v)} onClick=${() => { const x = value.includes(v) ? value.filter(o => o !== v) : [...value, v]; if (x.length >= min) set(x); }}>${n}</button>`)}</div></div>`;
// Needs a second tap, so nobody ends the evening with their elbow.
export const Sure = ({ cls = '', go, children }) => { const [arm, set] = useState(false); useEffect(() => { if (arm) { const i = setTimeout(() => set(false), 3500); return () => clearTimeout(i); } }, [arm]); return html`<button class=${`${cls} ${arm ? 'arm' : ''}`} onClick=${() => arm ? (set(false), go()) : set(true)}>${arm ? t('sure') : children}</button>`; };
export const Icon = ({ n }) => html`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d=${{ gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M8 14.500v5', back: 'M15 5l-7 7 7 7', pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', x: 'M6 6l12 12M18 6L6 18', heart: 'M12 20C4 14 3 10 4.500 7.500 6 5 10 5 12 8.500 14 5 18 5 19.500 7.500 21 10 20 14 12 20z', crown: 'M4 18h16M4 15l-1-9 5.500 4L12 4l3.500 6L21 6l-1 9z' }[n]} /></svg>`;
// Choosing a picture: a row of sets, then the pictures in that set.
export function PicPick({ av, set }) {
  const [g, setG] = useState(groupOf(av));
  return html`<div class="chips" role="group">${GROUPS.map(x => html`<button type="button" key=${x.from} aria-pressed=${x === g} onClick=${() => setG(x)}>${pickL(x.name)}</button>`)}</div>
    <div class="foods" key=${g.from}>${FOOD_NAMES.slice(g.from, g.from + g.n).map((n, k) => html`<button type="button" key=${k} aria-label=${pickL(n)} aria-pressed=${av === g.from + k} onClick=${() => set(g.from + k)}><${Food} i=${g.from + k} /></button>`)}</div>`;
}
