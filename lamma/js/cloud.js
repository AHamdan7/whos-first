// Logins and shared scores, kept in the family's own Firebase project. Plain web requests, no library.
// A name and PIN become a made-up address and a long password, so Google's own guess limits protect the PIN.
import { FIREBASE } from './cloud-config.js';
import { store } from './session.js';

const fb = new URLSearchParams(location.search).get('fb'), local = ['localhost', '127.0.0.1'].includes(location.hostname) && fb !== null;
const { apiKey, projectId, family } = local ? { apiKey: 'demo', projectId: 'demo-lamma', family: fb } : FIREBASE;
const AUTH = local ? 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1' : 'https://identitytoolkit.googleapis.com/v1';
const TOKEN = local ? 'http://127.0.0.1:9099/securetoken.googleapis.com/v1' : 'https://securetoken.googleapis.com/v1';
const DB = `${local ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1/projects/${projectId}/databases/(default)/documents`;
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

export const cloud = {
  on: !!(apiKey && projectId && family), busy: false,
  get user() { return this.fam && store.get('user'); },
  // The family's key: long, random and secret. It arrives by the family link, or from someone at the table who has it.
  // A phone never makes one up, and only the key matching the fingerprint counts, so the scores can't end up in two places.
  get fam() { return store.get('famok') === family ? store.get('fam') : null; },
  async adopt(f) {
    if (!this.on || typeof f !== 'string' || !/^[0-9a-f]{32}$/.test(f) || hex(await crypto.subtle.digest('SHA-256', enc.encode(f))) !== family) return false;
    if (this.fam === f) return true;
    const was = store.get('fam');
    if (was && was !== f) {                                  // this phone was in a family of its own: bring its scores along, then log in again
      store.set('oldfam', was); store.set('queue', this.join(store.get('queue', []), store.get('cloudgames', [])));
      for (const k of ['user', 'profiles', 'cloudgames']) store.set(k, null);
    }
    store.set('fam', f); store.set('famok', family); this.carry(); return true;
  },
  // Heard from the table. A wrong key is only checked once.
  async heard(f) { if (!f || f === this.fam || f === this.wrong) return false; const ok = await this.adopt(f); if (!ok) this.wrong = f; return ok; },
  join: (a, b) => [...new Map([...a, ...b].map(g => [g.id, g])).values()].slice(-600),
  // Scores saved online under the old family. Tried again next time if there's no signal now.
  async carry() {
    const old = store.get('oldfam'); if (!old || !this.fam) return;
    try { const l = await this.readGames(old); store.set('queue', this.join(store.get('queue', []), l)); store.set('oldfam', null); await this.flush(); } catch (e) { console.warn('old scores not moved yet', e.detail ?? e.message); }
  },

  async ids(name, pin) {
    const n = name.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(), id = hex(await crypto.subtle.digest('SHA-256', enc.encode(this.fam + '|' + n))).slice(0, 32);
    const k = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
    return { email: `p${id}@lamma.example`, password: hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(id), iterations: 60000 }, k, 256)) };
  },
  async call(url, opt = {}) {
    let r; try { r = await fetch(url, opt); } catch { throw new Error('offline'); }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const m = String(j.error?.message ?? r.status);
    throw Object.assign(new Error(/EMAIL_EXISTS/.test(m) ? 'taken' : /INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m) ? 'pin' : /TOO_MANY/.test(m) ? 'wait' : 'other'), { status: r.status, detail: m });
  },
  post(url, body, headers = {}) { return this.call(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }); },
  async sign(kind, name, pin) {
    const r = await this.post(`${AUTH}/accounts:${kind}?key=${apiKey}`, { ...(await this.ids(name, pin)), returnSecureToken: true });
    return { uid: r.localId, name, refresh: r.refreshToken, token: r.idToken, until: Date.now() + (r.expiresIn - 120) * 1000 };
  },
  async signUp(name, av, pin) { const u = await this.sign('signUp', name, pin); store.set('user', { ...u, av }); await this.saveProfile(name, av); return this.flush(); },
  async logIn(name, av, pin) { const u = await this.sign('signInWithPassword', name, pin); store.set('user', { ...u, av }); await this.saveProfile(name, av); return this.flush(); },
  logOut() { store.set('user', null); },
  async token() {
    const u = this.user; if (!u) throw new Error('out');
    if (u.until > Date.now()) return u.token;
    const r = await this.post(`${TOKEN}/token?key=${apiKey}`, { grant_type: 'refresh_token', refresh_token: u.refresh });
    store.set('user', { ...u, token: r.id_token, refresh: r.refresh_token, until: Date.now() + (r.expires_in - 120) * 1000 });
    return r.id_token;
  },
  async saveProfile(name, av) {
    const u = this.user; if (!this.on || !u) return;
    const put = async n => this.call(`${DB}/families/${this.fam}/players/${u.uid}`, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await this.token() },
      body: JSON.stringify({ fields: { name: { stringValue: name }, av: { integerValue: String(n) } } }) });
    // Older database rules only know the 15 dishes. Then save a dish for now, and try the real picture again next time.
    let late = false;
    try { await put(av); } catch (e) { if (e.status !== 403 || av < 15) throw e; await put(av % 15); late = true; }
    if (this.user?.uid === u.uid) store.set('user', { ...this.user, name, av, late });       // unless they logged out meanwhile
  },
  // A new picture for the logged-in person. Never gets in the way of playing.
  async keepPic(name, av) {
    const u = this.user, low = s => s.trim().toLowerCase(); if (!u || low(u.name) !== low(name) || u.av === av && !u.late) return;
    store.set('user', { ...u, av, late: true });
    try { await this.saveProfile(u.name, av); } catch (e) { console.warn('picture not saved yet', e.detail ?? e.message); }
  },
  async list(what, fam = this.fam) {
    const out = []; let page = '';
    do { const r = await this.call(`${DB}/families/${fam}/${what}?pageSize=300${page && '&pageToken=' + encodeURIComponent(page)}`); out.push(...(r.documents ?? [])); page = r.nextPageToken ?? ''; } while (page && out.length < 6000);
    return out;
  },
  async profiles() { const fam = this.fam, l = (await this.list('players')).map(d => ({ name: d.fields?.name?.stringValue ?? '', av: +(d.fields?.av?.integerValue ?? 0) })).filter(p => p.name); if (fam === this.fam) store.set('profiles', l); return l; },

  // Results wait on the phone until they can be saved, so nothing is lost if the signal or the login comes later.
  queue(g) { const q = store.get('queue', []); if (!q.some(x => x.id === g.id)) store.set('queue', [...q, g].slice(-600)); return this.flush(); },
  async flush() {
    if (!this.on || !this.user || !this.fam || this.busy) return;
    if (this.user.late && !this.tried) { this.tried = true; this.keepPic(this.user.name, this.user.av); }
    this.busy = true; const fam = this.fam;
    try {
      for (let g; (g = store.get('queue', [])[0]);) {          // read afresh each time: a game may finish while another is saving
        try { await this.post(`${DB}/families/${fam}/games?documentId=${g.id}`, { fields: { t: { integerValue: String(g.t) }, j: { stringValue: JSON.stringify(g) } } }, { authorization: 'Bearer ' + await this.token() }); }
        catch (e) { if (e.status !== 409) throw e; }                    // 409: already saved
        if (fam !== this.fam) break;                                     // moved family meanwhile: it still has to be saved there
        store.set('queue', store.get('queue', []).filter(x => x.id !== g.id));
      }
    } catch (e) { console.warn('scores not saved yet', e.detail ?? e.message); } finally { this.busy = false; }
  },
  async readGames(fam) { return (await this.list('games', fam)).map(d => { try { return JSON.parse(d.fields.j.stringValue); } catch { return null; } }).filter(g => g?.id && Array.isArray(g.p)); },
  async games() { const fam = this.fam, l = await this.readGames(fam); if (fam === this.fam) store.set('cloudgames', l); return l; },
};
