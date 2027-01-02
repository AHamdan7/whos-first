import { useSyncExternalStore } from 'react';
import { SITE } from '../edition';
import { placeKey } from '../rules/teams.js';
import { from64, text, toWeb, utf8 } from './bytes';
import { readInvite } from './invite';
import { store } from './store';

// A group: a family or some friends who play again and again. It lives on the phones of the people in it and nowhere else. What makes it one group is its key:
// the same room opens with it every time, so its link and its six digits never change. The first screen uses this, so nothing heavy may be imported.
export type Kind = 'family' | 'friends' | 'tonight';
/** What a group is, as it travels in its link and in the room. `t`: when it was last changed, and the newest wins. */
export type GroupCard = { code: string; key: string; name: string; kind: Kind; badge: number; houses: string[]; by: string; t: number };
/** Somebody in it. `h`: their house. `t`: when they were last seen. */
export type Neighbour = { id: string; name: string; av: number; ph?: string; h?: string; t: number };
export type Group = GroupCard & { /** My house. */ mine?: string; /** I added that house myself, and the others don't have it yet. */ fresh?: 1; /** I started it. */ own?: 1; people: Neighbour[]; /** When this phone last used it. */ at: number };

export const HOUSES_MOST = 6, NAME_MOST = 24, HOUSE_MOST = 14, PEOPLE_MOST = 40;
const KINDS: Kind[] = ['family', 'friends', 'tonight'], tidy = (s: unknown, most: number) => [...String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u2066-\u2069|]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, most).join('').trim();
/** The number of a drawn picture. One this phone doesn't know yet shows as a letter. */
const picture = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 400;
export const same = (a?: string, b?: string) => !!a && !!b && placeKey(a) === placeKey(b);
/** A clean list of houses: no doubles, no empty ones, six at most. */
export const cleanHouses = (l: unknown) => { const out: string[] = []; for (const x of Array.isArray(l) ? l : []) { const h = tidy(x, HOUSE_MOST); if (h && out.length < HOUSES_MOST && !out.some(o => same(o, h))) out.push(h); } return out; };
/** Anything that comes from outside is made safe here. Null if it isn't a group at all. */
export function cleanCard(x: any): GroupCard | null {
  if (!x || !/^\d{6}$/.test(x.code) || !/^[\w-]{43}$/.test(x.key) || !KINDS.includes(x.kind)) return null;
  const t = Number(x.t); return { code: x.code, key: x.key, name: tidy(x.name, NAME_MOST), kind: x.kind, badge: picture(x.badge) ? x.badge : 224, houses: cleanHouses(x.houses), by: tidy(x.by, 16), t: Number.isFinite(t) ? Math.min(Math.max(0, Math.round(t)), Date.now() + 6e4) : 0 };
}
export const cardOf = ({ code, key, name, kind, badge, houses, by, t }: GroupCard): GroupCard => ({ code, key, name, kind, badge, houses, by, t });

// The link is an ordinary invite with the group's card after it, so that a phone can draw the street before anybody has answered. All of it comes after the #, which browsers never send to a website.
export const linkOf = (g: GroupCard, short = false) => `${SITE}#${g.code}.${g.key}${short ? '' : '.' + toWeb(utf8(JSON.stringify([KINDS.indexOf(g.kind), g.name, g.badge, g.houses, g.by, Math.round(g.t / 1000)])))}`;
export function readCard(address: string): GroupCard | null {
  const inv = readInvite(address), m = /#\d{6}\.[\w-]{43}\.([\w-]{4,900})/.exec(address); if (!inv || !m) return null;
  try { const [k, name, badge, houses, by, t] = JSON.parse(text(from64(m[1])!)); return cleanCard({ ...inv, kind: KINDS[k], name, badge, houses, by, t: t * 1000 }); } catch { return null; }
}

// On this phone
const LIST = 'groups', NOW = 'group', KEPT = 36 * 36e5, ears = new Set<() => void>(); let v = 0;
/** The name its history is kept under. */
export const idOf = (g: { key: string }) => g.key.slice(0, 12);
const changed = () => { v++; ears.forEach(f => f()); };
const read = (): Group[] => { const l = store.get<Group[]>(LIST); return Array.isArray(l) ? l.filter(g => cleanCard(g) && Array.isArray(g.people)) : []; };
/** Every group on this phone, the one used last first. One that was only for tonight goes after a day and a half, unless somebody kept it. */
export function groups(now = Date.now()): Group[] {
  const all = read(), left = all.filter(g => g.kind !== 'tonight' || now - g.at < KEPT);
  if (left.length !== all.length) { for (const g of all) if (!left.includes(g)) store.set('hist-' + idOf(g), null); store.set(LIST, left); }
  return left.sort((a, b) => b.at - a.at);
}
export const groupOf = (key?: string | null) => key ? groups().find(g => g.key === key) ?? null : null;
/** The one on the first screen. */
export const current = () => { const l = groups(), k = store.get<string>(NOW); return l.find(g => g.key === k) ?? l[0] ?? null; };
export const choose = (key: string) => { store.set(NOW, key); changed(); };
export function keep(g: Group) { store.set(LIST, [g, ...read().filter(x => x.key !== g.key)].slice(0, 30)); changed(); return g; }
/** A group somebody else's link or room told us about: the newest card wins, and what's only ours stays. */
export function meet(card: GroupCard, more: Partial<Group> = {}): Group {
  const had = groupOf(card.key), base: Group = had ?? { ...cardOf(card), people: [], at: Date.now() };
  return keep({ ...base, ...(had && had.t >= card.t ? {} : cardOf(card)), ...more });
}
/** A change made by someone here: it's now the newest. */
export const change = (key: string, part: Partial<Group>) => { const g = groupOf(key); return g && keep({ ...g, ...part, t: Math.max(Date.now(), g.t + 1000) }); };
/** Takes it off this phone. The others keep theirs. */
export function forget(key: string) { const g = groupOf(key); store.set(LIST, read().filter(x => x.key !== key)); if (g) store.set('hist-' + idOf(g), null); if (store.get(NOW) === key) store.set(NOW, null); if (store.get<any>('last')?.key === key) store.set('last', null); if (store.get<any>('host')?.key === key) store.set('host', null); changed(); }

/** Puts two lists of people together. One person is one id or one name: a new phone with the same name is the same person, seen later. */
export function together(a: Neighbour[], b: unknown): Neighbour[] {
  const out = new Map<string, Neighbour>(), add = (p: any) => {
    const name = tidy(p?.name, 16), id = tidy(p?.id, 20), t = Number(p?.t); if (!name || !id || !Number.isFinite(t)) return;
    const neu: Neighbour = { id, name, av: picture(p.av) ? p.av : 200, ...(/^[0-9a-f]{16}$/.test(p.ph) ? { ph: p.ph } : {}), ...(tidy(p.h, HOUSE_MOST) ? { h: tidy(p.h, HOUSE_MOST) } : {}), t: Math.min(t, Date.now() + 6e4) }, k = name.toLowerCase();
    const old = [...out].filter(([kk, o]) => kk === k || o.id === id); if (old.some(([, o]) => o.t > neu.t)) return; for (const [kk, o] of old) { if (!neu.h && o.h) neu.h = o.h; out.delete(kk); } out.set(k, neu);
  };
  for (const p of [...a, ...(Array.isArray(b) ? b.slice(0, 80) : [])]) add(p);
  return [...out.values()].sort((x, y) => y.t - x.t).slice(0, PEOPLE_MOST);
}
const hear = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
store.ready.then(changed);
/** Draws again whenever a group changes. */
export const useGroups = () => useSyncExternalStore(hear, () => v, () => v);
