// New Year's Eve: every city's countdown, and a moment on all phones together when each one reaches midnight.
import { html, useState, useEffect, useRef, t, prefs, Confetti, Chips, useClock } from './ui.js';
import { play, buzzPhone } from './sound.js';

export const CITIES = {
  sydney: ['Sydney', 'سيدني', 'Australia/Sydney'], dubai: ['Dubai', 'دبي', 'Asia/Dubai'], riyadh: ['Riyadh', 'الرياض', 'Asia/Riyadh'], doha: ['Doha', 'الدوحة', 'Asia/Qatar'],
  beirut: ['Beirut', 'بيروت', 'Asia/Beirut'], amman: ['Amman', 'عمّان', 'Asia/Amman'], cairo: ['Cairo', 'القاهرة', 'Africa/Cairo'], paris: ['Paris', 'باريس', 'Europe/Paris'],
  london: ['London', 'لندن', 'Europe/London'], newyork: ['New York', 'نيويورك', 'America/New_York'], montreal: ['Montreal', 'مونتريال', 'America/Toronto'], la: ['Los Angeles', 'لوس أنجلوس', 'America/Los_Angeles'],
};
export const START = ['dubai', 'beirut', 'london'], BEFORE = 20000, AFTER = 15000;
export const wall = { shift: 0, now: () => Date.now() + wall.shift };       // shift is only for testing
const local = (zone, at) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at).map(x => [x.type, +x.value])); return p; };
// The moment 1 January begins in a city: the one just reached (for a minute after) or the next one.
const known = new Map();
export function newYear(key, at) {
  const had = known.get(key); if (had && at < had + 60000 && at > had - 366 * 864e5) return had;
  const zone = CITIES[key][2], guess = Date.UTC(local(zone, at - 60000).year + 1, 0, 1), p = local(zone, guess);
  const v = guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - guess); known.set(key, v); return v;
}
export const cleanCities = l => Object.keys(CITIES).filter(k => Array.isArray(l) && l.includes(k));
export const cities = (list, at) => cleanCities(list).map(k => { const y = newYear(k, at), p = local(CITIES[k][2], at); return { k, at: y, left: y - at, done: p.month === 1 && p.day === 1 }; }).sort((a, b) => a.done - b.done || a.left - b.left);
export const near = (list, at) => { const g = cleanCities(list).map(k => ({ k, left: newYear(k, at) - at })).filter(x => x.left <= 60000 && x.left > -AFTER), left = Math.min(...g.map(x => x.left)); return g.length ? { left, who: g.filter(x => x.left === left).map(x => x.k) } : null; };
const name = k => CITIES[k][prefs.L], two = n => String(n).padStart(2, '0');
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return `${h ? h + ':' : ''}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };

export function MidnightCard({ S, set }) {
  const [edit, setEdit] = useState(false); useClock(500);
  const at = wall.now(), all = cities(set ? [...new Set([...(S.cities ?? []), ...START])] : S.cities, at), list = cities(S.cities, at);
  if (!all.some(c => !c.done && c.left < 864e5)) return null;
  return html`<section class="card nye"><h3>${t('nye')}</h3>${list.length ? html`<ul>${list.map(c => html`<li key=${c.k} class=${c.done ? 'done' : ''}><b>${name(c.k)}</b><span dir="ltr">${c.done ? new Date(at + 7 * 864e5).getFullYear() + ' 🎉' : clock(c.left)}</span></li>`)}</ul>` : html`<p class="soft">${t('nyeOff')}</p>`}
    ${set && (edit ? html`<${Chips} label=${t('nyeWho')} min=${0} value=${S.cities ?? []} set=${set} items=${Object.keys(CITIES).map(k => [k, name(k)])} /><button class="link" onClick=${() => { play.tap(); wall.demo = Date.now() + 11000; }}>${t('nyeTry')}</button>` : html`<button class="link" onClick=${() => setEdit(true)}>${t('nyeEdit')}</button>`)}</section>`;
}
// The last minute shows as a note, the last 20 seconds fill every screen, then everyone celebrates.
export function Midnight({ S }) {
  useClock(200); const [shut, setShut] = useState(null), said = useRef(null), at = wall.now(), demo = wall.demo && wall.demo - Date.now() > -AFTER ? wall.demo - Date.now() : null;
  const n = demo !== null ? { left: demo, who: (S.cities?.length ? S.cities : START).slice(0, 1) } : near(S.cities, at), sec = n && Math.ceil(n.left / 1000), key = n?.who.join(), big = n && n.left <= BEFORE && shut !== key;
  useEffect(() => { if (!big || said.current === key + sec) return; said.current = key + sec; if (sec === 0) { play.win(); buzzPhone([200, 100, 200, 100, 400]); } else if (sec > 0 && sec <= 10) { play.pop(); buzzPhone(30); } }, [sec, big]);
  if (!n) return null;
  const who = n.who.map(name).join(' + '), year = new Date(at + 7 * 864e5).getFullYear();
  if (n.left > BEFORE) return html`<p class="note" role="status"><b>${t('nyeSoon', who, sec)}</b></p>`;
  if (!big) return null;
  return html`<div class="midnight" role="alert"><button class="tool" onClick=${() => { setShut(key); wall.demo = 0; }}>${t('close')}</button>${n.left > 0 ? html`<h2>${who}</h2><p class="three" key=${sec}>${sec}</p>` : html`<${Confetti} n=${70} /><p class="year" dir="ltr">${year}</p><h1>${t('nyeHappy', who)}</h1>`}</div>`;
}
