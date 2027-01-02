import { useSyncExternalStore } from 'react';
import { FIREBASE } from '../rules/cloud-config.js';
import { login, ownOf, printOf } from './derive';
import { safe } from './safe';
import { store } from './store';
import { cloudAt } from './where';

// Sign-in and shared scores, in the family's own free Firebase project: the same one version 1 uses, so everyone keeps their PIN and their scores.
// Plain web requests, no library. Names, picture numbers and points go there. Photos never do.
export type Saved = { id: string; night: string; t: number; game: string; cap: number; p: { n: string; av: number; s: number; w?: 1; tm?: string[] }[] };
export type User = { uid: string; name: string; av: number; refresh: string; late?: boolean };
export type Someone = { name: string; av: number };
type Store = { ready?: Promise<unknown>; get<T>(k: string): T | null; set(k: string, v: unknown): void };
export type Where = { auth: string; token: string; db: string; apiKey: string; family: string };
export type Why = 'offline' | 'taken' | 'pin' | 'wait' | 'other';
/** What went wrong, in one word a screen can explain. */
export class CloudError extends Error { why: Why; status: number; constructor(why: Why, status = 0, detail = '') { super(detail || why); this.why = why; this.status = status; } }
export const whyOf = (e: unknown): Why => e instanceof CloudError ? e.why : 'other';

const real: Where = { auth: 'https://identitytoolkit.googleapis.com/v1', token: 'https://securetoken.googleapis.com/v1', db: `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`, apiKey: FIREBASE.apiKey, family: FIREBASE.family };
const most = 1500, low = (s: string) => s.trim().toLowerCase();
export const joined = (...lists: (Saved[] | null | undefined)[]) => [...new Map(lists.flatMap(l => l ?? []).filter(g => g?.id && Array.isArray(g.p)).map(g => [g.id, g])).values()].sort((a, b) => a.t - b.t).slice(-most);

export class Cloud {
  busy = false; private at: Where; private s: Store; private k: Store; private wrong = ''; private tried = false; private asking: Promise<string> | null = null; private pass: { uid: string; token: string; until: number } | null = null;
  private ears = new Set<() => void>(); private v = 0;
  /** `kept`: where ordinary things are remembered. `locked`: where the key and the sign-in are. */
  constructor(at: Where, kept: Store, locked: Store) { this.at = at; this.s = kept; this.k = locked; }
  hear = (f: () => void) => { this.ears.add(f); return () => { this.ears.delete(f); }; };
  version = () => this.v;
  changed() { this.v++; for (const f of this.ears) f(); }
  get ready() { return Promise.all([this.s.ready, this.k.ready]); }

  /** The family's key: long, random and secret. It comes by the family link, or from someone in the room who has it. A phone never makes one up,
   *  and only the key that matches the fingerprint counts, so the scores can't end up in two places. */
  get fam(): string | null { return this.k.get('famok') === this.at.family ? this.k.get<string>('fam') : null; }
  get user(): User | null { return this.fam ? this.k.get<User>('user') : null; }
  adopt(f: unknown): boolean {
    if (typeof f !== 'string' || !/^[0-9a-f]{32}$/.test(f) || printOf(f) !== this.at.family) return false;
    if (this.fam === f) return true;
    this.k.set('fam', f); this.k.set('famok', this.at.family); this.changed(); return true;
  }
  /** Heard from the room. A wrong key is only looked at once. */
  heard(f: unknown) { if (typeof f !== 'string' || f === this.fam || f === this.wrong) return false; const ok = this.adopt(f); if (!ok) this.wrong = f; return ok; }

  private async call(url: string, opt: RequestInit = {}): Promise<any> {
    let r: Response; try { r = await fetch(url, opt); } catch { throw new CloudError('offline'); }
    const j = await r.json().catch(() => ({})); if (r.ok) return j;
    const m = String(j.error?.message ?? r.status);
    throw new CloudError(/EMAIL_EXISTS/.test(m) ? 'taken' : /INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m) ? 'pin' : /TOO_MANY/.test(m) ? 'wait' : 'other', r.status, m);
  }
  private post(url: string, body: unknown, headers: Record<string, string> = {}) { return this.call(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }); }
  private async sign(kind: 'signUp' | 'signInWithPassword', name: string, av: number, pin: string) {
    const l = await login(this.fam!, name, pin), r = await this.post(`${this.at.auth}/accounts:${kind}?key=${this.at.apiKey}`, { ...l, returnSecureToken: true }); this.k.set('own', ownOf(l));
    this.k.set('user', { uid: r.localId, name, av, refresh: r.refreshToken, late: true } satisfies User); this.pass = { uid: r.localId, token: r.idToken, until: Date.now() + (r.expiresIn - 120) * 1000 }; this.tried = false;
    await this.saveProfile(name, av).catch(() => {}); this.changed(); void this.flush();        // they're signed in. If the line dropped just now, their name is saved before their next score is
  }
  signUp(name: string, av: number, pin: string) { return this.sign('signUp', name, av, pin); }
  signIn(name: string, av: number, pin: string) { return this.sign('signInWithPassword', name, av, pin); }
  /** What opens this person's own drawer (vault.ts). Somebody who signed in before there were drawers has none until they type their PIN once more. */
  get own() { return this.user ? this.k.get<string>('own') : null; }
  signOut() { this.k.set('user', null); this.k.set('own', null); this.pass = null; this.changed(); }
  // The pass for saving lasts an hour and isn't kept: only what's needed to ask for a new one is.
  private async token(): Promise<string> {
    const u = this.user; if (!u) throw new CloudError('other', 0, 'signed out');
    if (this.pass?.uid === u.uid && this.pass.until > Date.now()) return this.pass.token;
    return this.asking ??= this.post(`${this.at.token}/token?key=${this.at.apiKey}`, { grant_type: 'refresh_token', refresh_token: u.refresh }).then(r => {
      if (this.user?.uid === u.uid) { this.k.set('user', { ...this.user, refresh: r.refresh_token }); this.pass = { uid: u.uid, token: r.id_token, until: Date.now() + (r.expires_in - 120) * 1000 }; } return r.id_token as string;
    }).finally(() => { this.asking = null; });
  }
  private async saveProfile(name: string, av: number) {
    const u = this.user; if (!u) return;
    const put = async (n: number) => this.call(`${this.at.db}/families/${this.fam}/players/${u.uid}`, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await this.token() }, body: JSON.stringify({ fields: { name: { stringValue: name }, av: { integerValue: String(n) } } }) });
    // The family's database may still have its first rules, which know only 15 pictures. Then a small number is saved for now, and the real one is tried again another day.
    let late = false; try { await put(av); } catch (e) { if (!(e instanceof CloudError) || e.status !== 403 || av < 15) throw e; await put(av % 15); late = true; }
    if (this.user?.uid === u.uid) this.k.set('user', { ...this.user, name, av, late });      // unless they signed out meanwhile
  }
  /** A new picture for whoever is signed in. Never gets in the way of playing. */
  async keepPic(name: string, av: number) {
    const u = this.user; if (!u || low(u.name) !== low(name) || u.av === av && !u.late) return;
    this.k.set('user', { ...u, av, late: true }); try { await this.saveProfile(u.name, av); } catch (e) { if (whyOf(e) === 'offline') this.tried = false; /* next time */ }
  }
  private async list(what: string, fam = this.fam) {
    const out: any[] = []; let page = '';
    do { const r = await this.call(`${this.at.db}/families/${fam}/${what}?pageSize=300${page && '&pageToken=' + encodeURIComponent(page)}`); out.push(...(r.documents ?? [])); page = r.nextPageToken ?? ''; } while (page && out.length < 6000);
    return out;
  }
  // Drawers: other places in the same database, each with its own long random address, where a group keeps its games and a person their list of groups. Everything in them is scrambled (vault.ts).
  /** Everything in one, by name. It can be read without signing in, like the family's. */
  async drawer(at: string) { return (await this.list('games', at)).map(d => ({ id: String(d.name ?? '').split('/').pop()!, j: String(d.fields?.j?.stringValue ?? '') })); }
  /** Before the first thing goes in: whoever puts something in has to be known there. A dot will do for a name. */
  async openDrawer(at: string) { const u = this.user; if (u) await this.call(`${this.at.db}/families/${at}/players/${u.uid}`, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await this.token() }, body: JSON.stringify({ fields: { name: { stringValue: '·' }, av: { integerValue: '0' } } }) }); }
  /** Puts one thing in. What's there already can't be changed, so a second time does nothing. */
  async putIn(at: string, id: string, j: string) {
    try { await this.post(`${this.at.db}/families/${at}/games?documentId=${id}`, { fields: { t: { integerValue: '0' }, j: { stringValue: j } } }, { authorization: 'Bearer ' + await this.token() }); }
    catch (e) { if (!(e instanceof CloudError) || e.status !== 409) throw e; }
  }
  /** Everyone in the family who has signed up. */
  async people(): Promise<Someone[]> { const fam = this.fam, l = (await this.list('players')).map(d => ({ name: d.fields?.name?.stringValue ?? '', av: +(d.fields?.av?.integerValue ?? 0) })).filter(p => p.name); if (fam === this.fam) { this.s.set('profiles', l); this.changed(); } return l; }
  get known() { return this.s.get<Someone[]>('profiles') ?? []; }

  // Scores wait on the phone until they can be saved, so nothing is lost if the signal or the sign-in comes later.
  /** Every game this phone knows: what it saw itself, and what it last read from the family. */
  get games() { return joined(this.s.get<Saved[]>('cloudgames'), this.s.get<Saved[]>('games'), this.s.get<Saved[]>('queue')).sort((a, b) => a.t - b.t); }
  /** Remembers games this phone saw. `share`: also save them for the family, when it can. */
  keep(list: Saved[], share: boolean) {
    if (!list.length) return; const old = this.s.get<Saved[]>('games') ?? [], neu = list.filter(g => !old.some(o => o.id === g.id)), own = this.s.get<string[]>('unshared') ?? [], now = share ? list.filter(g => neu.includes(g) || own.includes(g.id)) : [];
    if (neu.length) this.s.set('games', joined(old, neu)); if (!share && neu.length) this.s.set('unshared', [...own, ...neu.map(g => g.id)].slice(-60));
    if (now.length) { if (own.length) this.s.set('unshared', own.filter(id => !now.some(g => g.id === id))); this.queue(now); } if (neu.length || now.length) this.changed();       // also the ones from before the family's key reached the room
  }
  queue(list: Saved[]) { const q = this.s.get<Saved[]>('queue') ?? []; this.s.set('queue', joined(q, list)); void this.flush(); }
  async flush() {
    if (!this.user || !this.fam || this.busy) return;
    this.busy = true; const fam = this.fam; let sent = 0;
    try {
      if (this.user.late && !this.tried) { this.tried = true; await this.keepPic(this.user.name, this.user.av); }        // first: the database takes no scores from someone it doesn't know
      for (let g: Saved | undefined; (g = (this.s.get<Saved[]>('queue') ?? [])[0]);) {          // read afresh each time: a game may finish while another is being saved
        try { await this.post(`${this.at.db}/families/${fam}/games?documentId=${g.id}`, { fields: { t: { integerValue: String(g.t) }, j: { stringValue: JSON.stringify(g) } } }, { authorization: 'Bearer ' + await this.token() }); }
        catch (e) { if (!(e instanceof CloudError) || e.status !== 409) throw e; }                // 409: someone else at the table saved it already
        if (fam !== this.fam) break;
        const id = g.id; this.s.set('queue', (this.s.get<Saved[]>('queue') ?? []).filter(x => x.id !== id)); sent++;
      }
    } catch { /* they stay in the queue */ } finally { this.busy = false; if (sent) this.changed(); }
  }
  get waiting() { return (this.s.get<Saved[]>('queue') ?? []).length; }
  /** Reads the family's games. What was read last time stays if there's no signal. */
  async read() {
    const fam = this.fam; if (!fam) return; await this.flush();
    const l = (await this.list('games', fam)).map(d => { try { return JSON.parse(d.fields.j.stringValue) as Saved; } catch { return null; } }).filter((g): g is Saved => !!g?.id && Array.isArray(g.p));
    if (fam === this.fam) { this.s.set('cloudgames', l); this.changed(); }
  }
}

/** This phone's own. On Claude's computer it talks to a stand-in there, never to the family's. */
export const cloud = new Cloud(cloudAt ?? real, store, safe);
export function useCloud() { useSyncExternalStore(cloud.hear, cloud.version, cloud.version); return cloud; }
