import { useSyncExternalStore } from 'react';
import { from64, hex, to64, utf8 } from './bytes';
import { cloud as own, whyOf, type Cloud, type Saved } from './cloud';
import { cardOf, cleanCard, groupOf, groups, idOf, left, meet, together, type Group } from './groups';
import { addHistory, historyEars, historyOf, MINE } from './history';
import { drawerOf, openJson, sealJson } from './lock';
import { random } from './random';
import { store } from './store';
import { noCloud } from './where';

// Nothing gets lost. Beside the copies on everybody's phones, the family's Layali keeps scrambled ones in the family's own database, in two kinds of drawer:
//   a group's    every game it has played, and who's in it (never their photos). Its address and its key come from the group's own key, so whoever has the group's link can read it, and nobody else can even find it.
//   a person's   which groups they're in, and games that belong to none of them. Its key comes from their name and PIN. That's how signing in on a new phone brings everything back.
// The family's own group is different: its games go where the family's have always gone, in plain sight of the family (cloud.ts), so version 1 sees them too.
// Somebody signed in puts things in; one in a group is enough, because their phone has everyone's games. Nothing in a drawer is ever changed or taken out: the newest counts.
type Notes = { /** Whose drawer these notes are about. */ uid?: string; /** What's in there already, by drawer: names of games, or what was last said about a group. */ in: Record<string, string[]>; /** When each was last read. */ at: Record<string, number>; /** Drawers this person is known in. */ known: string[] };
type Word = { k: string; c?: ReturnType<typeof cardOf>; mine?: string; at?: number; off?: 1; t: number } | { h: Saved };
export type Safe = 'safe' | 'wait' | 'sign' | 'pin' | 'phones';
const OLD = 6 * 36e5, SOON = 1500, ID = /^[\w-]{3,24}$/, ME = 'me';
const clean = (x: any): Notes => ({ ...(typeof x?.uid === 'string' ? { uid: x.uid } : {}), in: x?.in ?? {}, at: x?.at ?? {}, known: Array.isArray(x?.known) ? x.known : [] });

export class Vault {
  private c: Cloud; private ears = new Set<() => void>(); private v = 0; private timer: any; private busy: Promise<void> | null = null; private more = false; private on = false;
  /** The last try found no line. */ off = false;
  constructor(c: Cloud) { this.c = c; }
  hear = (f: () => void) => { this.ears.add(f); return () => { this.ears.delete(f); }; }; version = () => this.v;
  private tell() { this.v++; for (const f of this.ears) f(); }
  private get notes() { const n = clean(store.get('vault')), uid = this.c.user?.uid; return uid && n.uid !== uid ? { ...n, uid, in: { ...n.in, [ME]: [] }, at: { ...n.at, [ME]: 0 }, known: [] } : n; }
  private note(f: (n: Notes) => void) { const n = this.notes; f(n); store.set('vault', n); }

  /** From now on, a little while after anything changes, the copies are brought up to date. */
  start() { if (this.on) return; this.on = true; historyEars.add(() => this.soon()); this.c.hear(() => this.soon()); this.soon(); }
  soon(ms = SOON) { clearTimeout(this.timer); this.timer = setTimeout(() => void this.sync(), ms); }

  private drawer(g: Group) { return drawerOf(from64(g.key)!); }
  private get mine() { const o = this.c.own; return o ? drawerOf(utf8(o)) : null; }
  /** What a group still has to put away. The family's own games go by the family's queue, so they wait there. */
  private todo(id: string, family = false) { const had = new Set(this.notes.in[id] ?? []); if (family) for (const g of this.c.games) had.add(g.id); return historyOf(id).filter(g => !had.has(g.id)); }
  private words(): { sig: string; key: string; w: Word }[] {
    const said = new Map((this.notes.in[ME] ?? []).filter(x => x.includes('|')).map(x => [x.split('|')[0], x]));
    const now = groups().filter(g => g.kind !== 'tonight').map(g => ({ key: g.key, sig: `${g.key}|${g.t}|${g.mine ?? ''}`, w: { k: g.key, c: cardOf(g), ...(g.mine ? { mine: g.mine } : {}), at: g.at, t: Date.now() } }));
    const gone = left().filter(k => said.has(k) && !groupOf(k)).map(k => ({ key: k, sig: `${k}|off`, w: { k, off: 1 as const, t: Date.now() } }));
    return [...now, ...gone].filter(x => said.get(x.key) !== x.sig);
  }
  /** How safe a group's games are, or everything of mine. */
  state(g?: Group | null): Safe {
    const c = this.c; if (!c.fam) return 'phones'; if (!c.user) return 'sign'; if (!g && !c.own) return 'pin';
    const of = g ? [g] : groups().filter(x => x.kind !== 'tonight'), wait = of.some(x => this.todo(idOf(x), !!x.f).length) || c.waiting > 0 || !g && (this.words().length > 0 || this.todo(MINE).length > 0); return wait ? 'wait' : 'safe';
  }

  /** Puts away what isn't yet, then reads what might be new: each drawer now and then, or at once if `fresh`. */
  sync(fresh = false): Promise<void> {
    if (noCloud && this.c === own) return Promise.resolve();       // a test copy with no stand-in
    if (this.busy) { this.more ||= fresh; return this.busy; }
    return this.busy = this.all(fresh).then(() => { this.off = false; }, e => { this.off = whyOf(e) === 'offline'; }).finally(() => { this.busy = null; this.tell(); if (this.more) { this.more = false; void this.sync(true); } });
  }
  /** Somebody opened the scores: the family's are read at once, as they always were, and the rest if it's been a while. */
  async peek() { if (this.c.fam) try { await this.c.read(); this.note(n => { n.at.family = Date.now(); }); } catch (e) { this.off = whyOf(e) === 'offline'; return this.tell(); } return this.sync(); }
  private async all(fresh: boolean) {
    await Promise.all([store.ready, this.c.ready]); const c = this.c; if (!c.fam) return this.readGroups(fresh);
    if (this.mine) await this.readMine(fresh);          // first: it may say there are groups this phone doesn't know yet
    if (c.user) {
      for (const g of groups()) if (g.kind !== 'tonight') {
        const id = idOf(g), d = this.drawer(g), list = this.todo(id, !!g.f); await this.people(g, d); if (!list.length) continue;
        if (g.f) { c.keep(list, true); this.note(n => { n.in[id] = [...(n.in[id] ?? []), ...list.map(x => x.id)].slice(-1600); }); continue; }
        await this.known(d.at); for (const x of list) await this.put(d, id, x.id, x);
      }
      const d = this.mine; if (d) { const w = this.words(), rest = this.todo(MINE); if (w.length || rest.length) await this.known(d.at); for (const x of w) { await c.putIn(d.at, 'g' + hex(random(9)), this.wrap(d.key, x.w)); this.note(n => { n.in[ME] = [...(n.in[ME] ?? []).filter(s => s.split('|')[0] !== x.key), x.sig]; }); } for (const x of rest) await this.put(d, MINE, x.id, { h: x }); }
    }
    await this.readGroups(fresh);
  }
  private wrap(key: Uint8Array, v: unknown) { return to64(sealJson(key, v)); }
  private unwrap(key: Uint8Array, j: string): any { const b = from64(j); return b && openJson(key, b); }
  private async known(at: string) { if (this.notes.known.includes(at)) return; await this.c.openDrawer(at); this.note(n => { n.known = [...n.known, at].slice(-60); }); }
  private async put(d: { at: string; key: Uint8Array }, id: string, name: string, v: unknown) { await this.c.putIn(d.at, name, this.wrap(d.key, v)); this.note(n => { n.in[id] = [...(n.in[id] ?? []), name].slice(-1600); }); this.tell(); }
  /** Who's in the group, when that changed: then a new phone knows everybody at once, and games with any two of them count. */
  private async people(g: Group, d: { at: string; key: Uint8Array }) {
    const who = g.people.map(({ id, name, av, h, was }) => ({ id, name, av, ...(h ? { h } : {}), ...(was ? { was } : {}) })), sig = 'p' + hex(drawerOf(utf8(JSON.stringify(who.map(p => [p.id, p.name, p.h]).sort()) + g.key)).key).slice(0, 18); if (who.length < 2 || (this.notes.in[idOf(g)] ?? []).includes(sig)) return; await this.known(d.at);
    await this.put(d, idOf(g), sig, { who: g.people.map(({ ph: _, ...p }) => p) });
  }
  private due(id: string, fresh: boolean) { return fresh || Date.now() - (this.notes.at[id] ?? 0) > OLD; }
  private async readGroups(fresh: boolean) {
    const c = this.c; if (c.fam && this.due('family', fresh)) { await c.read(); this.note(n => { n.at.family = Date.now(); }); }
    for (const g of groups()) if (g.kind !== 'tonight' && this.due(idOf(g), fresh)) {
      const d = this.drawer(g), id = idOf(g), all = await c.drawer(d.at), names = all.map(x => x.id).filter(x => ID.test(x)); let who: unknown[] = [];
      const got = all.map(x => this.unwrap(d.key, x.j)).filter(x => !!x); for (const x of got) if (Array.isArray(x.who)) who = [...who, ...x.who];
      if (groupOf(g.key)) { addHistory(id, got.filter(x => typeof x.id === 'string')); if (who.length) { const now = groupOf(g.key)!; meet(now, { people: together(now.people, who.slice(-80)) }); } }
      this.note(n => { n.in[id] = [...new Set([...(g.f ? n.in[id] ?? [] : []), ...names])].slice(-1600); n.at[id] = Date.now(); });
    }
  }
  private async readMine(fresh: boolean) {
    if (!this.due(ME, fresh)) return; const d = this.mine!, all = await this.c.drawer(d.at), last = new Map<string, Extract<Word, { k: string }>>(), games: Saved[] = [];
    for (const x of all) { const w = this.unwrap(d.key, x.j) as Word | null; if (!w) continue; if ('h' in w) games.push(w.h); else if (typeof w.k === 'string' && (last.get(w.k)?.t ?? -1) < w.t) last.set(w.k, w); }
    addHistory(MINE, games);
    for (const w of last.values()) { const card = cleanCard(w.c); if (w.off || !card || groupOf(w.k) || left().includes(w.k)) continue; meet(card, { ...(typeof w.mine === 'string' ? { mine: w.mine } : {}), at: Number.isFinite(w.at) ? w.at : card.t }); }
    this.note(n => { n.in[MINE] = games.map(x => x.id).slice(-1600); n.at[ME] = Date.now(); n.in[ME] = [...last.values()].map(w => w.off ? `${w.k}|off` : `${w.k}|${w.c?.t}|${w.mine ?? ''}`); });
  }
}
export const vault = new Vault(own);
export function useVault() { useSyncExternalStore(vault.hear, vault.version, vault.version); return vault; }
