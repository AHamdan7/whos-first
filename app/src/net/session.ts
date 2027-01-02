import { SITE } from '../edition';
import { QUIZ } from '../rules/content/quiz.js';
import { GAMES } from '../rules/games.js';
import { newer, Room as Rules } from '../rules/room.js';
import { seatOf } from '../rules/seats.js';
import { placeKey, teamList } from '../rules/teams.js';
import { norm, shuffle, uid } from '../rules/util.js';
import { sampleVotes } from '../rules/votes.js';
import { before, type Before } from './before';
import { hex } from './bytes';
import { Clock, mono, slept } from './clock';
import { cardOf, linkOf, type Group } from './groups';
import { readInvite } from './invite';
import { onLife, stayAwake } from './life';
import { answer, answerAt, doorOf, knock, knocker, knockOf, newKey, openJson, readAnswer, roomOf, sealJson } from './lock';
import { okPic, pics } from './pics';
import { note as quizPic, toBring, wasPlayed, type Quiz } from './quizbox';
import { random } from './random';
import { Relays } from './relay';
import { Half, Spare } from './spare';
import { store as own } from './store';
import type { GameState, Me, RoomState, Status, Trouble } from './types';
import { RELAYS } from './where';

// One phone's part in the evening. The master's phone runs a Room and tells everyone what they may see; the others send what they do.
//   a        to everyone, from the master: st (the room), hb (still here), ink, pic, end. From anyone: re (a reaction)
//   h        to the master: join, hi, act, look, ops, want, pic, ping, brb, bye, quiz, votes, got, crown
//   p/<id>   to one phone: mine (its own cards), ack, pong, no, want, copy, shard, need, key, crown, echo
type Mode = 'host' | 'guest' | 'demo' | null;
type Store = { get<T>(k: string): T | null; set(k: string, v: unknown): void };
type Ids = { code: string; key: string };
type Options = { store?: Store; relays?: string[]; life?: typeof onLife };
export { SITE }; const LINK = SITE + '#';
export const TAKE_OVER = 8000, KNOCKS = 8000;
const Room = Rules as any;       // plain JavaScript: its own tests look after it
const BOT = 'bot-', NAMES = ['Teta', 'Sami', 'Lulu', 'Nour', 'Rami', 'Dana', 'Jad', 'Maya', 'Ziad', 'Hala', 'Tarek', 'Rima', 'Fadi', 'Salma', 'Omar'];

/** Six digits and a key nobody has used. */
export const newRoom = (): Ids => { const b = random(4); return { code: String(100000 + ((b[0] << 24 | b[1] << 16 | b[2] << 8 | b[3]) >>> 0) % 900000), key: newKey() }; };

export class Session {
  S: RoomState | null = null; room: any = null; mode: Mode = null; self: Me = { id: '', name: '', av: 200 };
  code = ''; key = ''; joined = false; finding = false; catching = false; trouble: Trouble = null; /** Trying out my own quiz. */ tryout = false;
  onReact: ((r: { id: string; k: number }) => void) | null = null; onFam: ((f: any) => void) | null = null; /** A group's own news: from everyone to the master, and back to one of them (groupsync.ts). */ onMore: ((m: any, from: string) => void) | null = null;
  clock = new Clock(); bots: { id: string; name: string }[] = [];
  private store: Store; private relays: string[]; private net: Relays | null = null; private at: { base: string; key: Uint8Array } | null = null;
  private ears = new Set<() => void>(); private beat: any; private tab = uid(); private sole = false; private v = 0;
  private counted = -1; private half = new Half(); private spare = new Spare();
  private box = new Map<number, { msg: any; at: number; slot?: string; keep?: boolean; gap: number }>(); private n = 0; private sent: Record<string, number> = {};
  private lastHeard = 0; private alive = 0; private since = 0; private began = 0; private lostAt = 0; private doubt = 0; private from = 0; private gap = 0; private away = false;
  private notes = new Map<number, any>(); private note: { game: string; v: any } | null = null; private said: Record<string, number> = {};
  private behind = 0; private ink: { key: string; ops: any[] } = { key: '', ops: [] }; private inkNo = 0;
  private wants = new Map<string, number>(); private steady = new Map<string, { since: number; drops: number; on: boolean }>();
  private dirty = false; private unsaved = false; private flushed = 0; private again = 0; private minds = new Map<string, { n: number; at: number }>();
  private me2: { own: Uint8Array; pub: Uint8Array } | null = null; private knocks = new Map<string, number>(); private reacts = new Map<string, number>(); private was = ''; private moves = new Map<string, { r: unknown; had: Set<number>; top: Record<string, number> }>();

  constructor({ store = own, relays = RELAYS, life = onLife }: Options = {}) { this.store = store; this.relays = relays; life(here => this.life(here)); }

  // For screens
  hear = (f: () => void) => { this.ears.add(f); return () => { this.ears.delete(f); }; };
  version = () => this.v;
  // A line being drawn comes in many small pieces. Only the drawing listens for those: telling the whole screen each time made the ink fall behind the finger.
  private inkEars = new Set<() => void>(); private inkV = 0; hearInk = (f: () => void) => { this.inkEars.add(f); return () => { this.inkEars.delete(f); }; }; inkVersion = () => this.inkV;
  private inked() { this.inkV++; for (const f of this.inkEars) f(); }
  private changed() { this.v++; for (const f of this.ears) f(); }
  get me() { return this.self.id; }
  get isMaster() { return !!this.room; }
  get master() { return this.S?.players.find(p => p.id === this.S!.host) ?? null; }
  get role(): 'player' | 'watcher' { return !this.S?.g || this.S.g.sit.includes(this.me) || !this.S.players.some(p => p.id === this.me) ? 'watcher' : 'player'; }
  get mine() { return this.S?.g?.mine ?? null; }
  get link() { return this.S?.grp ? linkOf(this.S.grp) : LINK + this.code + '.' + this.key; }
  /** The room's clock: the same on every phone, to within about 30 ms. */
  now = () => mono() + this.clock.off;
  /** Seconds since the master's phone was last heard. */
  get silence() { return this.room || !this.S ? 0 : (mono() - this.lastHeard) / 1000; }
  /** How long the master has been quiet while this phone could hear, ms. When everyone lost their line at once, the master gets time to come back too. */
  get alone() { return Math.min(this.silence * 1000, mono() - this.since); }
  /** Nothing from the master, and our own test messages don't come back either: the trouble is at this end. */
  get cut() { return !this.room && !!this.S && this.silence > 5 && mono() - this.alive > 4000; }
  get status(): Status { if (this.mode === 'demo') return 'on'; const up = this.net?.up ?? 0; return !up || this.cut ? 'off' : up < Math.min(2, this.relays.length) || (this.net?.rtt ?? 0) > 1500 || this.silence > 5 ? 'weak' : 'on'; }
  /** For the menu: how many of the relays answer, and how long the quickest takes, in ms. */
  get lines() { return { up: this.net?.up ?? 0, of: this.relays.length, ms: this.net?.rtt ?? 0 }; }
  /** The master's phone has gone quiet: 1 a little, 2 long enough to offer running the room from here. In a game the others take over by themselves. */
  get quiet(): 0 | 1 | 2 { if (this.room || !this.S || this.cut) return 0; const s = this.alone / 1000, game = this.S.phase === 'game'; return s > (game ? 20 : 45) ? 2 : s > (game ? 4 : 12) ? 1 : 0; }

  // Coming in and leaving
  private begin(mode: Mode, me: Me, ids: Ids) {
    this.stop(); this.mode = mode; this.self = { ...me }; this.code = ids.code; this.began = this.lastHeard = mono(); slept();
    this.beat = setInterval(() => this.pulse(), 200);
    if (mode === 'demo') return;
    this.net = new Relays(this.relays, () => { this.line(); this.changed(); }); stayAwake(true);
    if (ids.key) this.enter(ids.key);
  }
  /** Everything needed once the key is known: where to listen, and the door for people who only have the code. */
  private enter(key: string) {
    this.key = key; this.at = roomOf(key); const { base } = this.at, net = this.net!;
    net.listen(base + '/a', b => this.open(b, 'a')); net.listen(base + '/p/' + this.me, b => this.open(b, 'p')); net.listen(doorOf(this.code), b => this.knocked(b));
    if (this.room) net.listen(base + '/h', b => this.open(b, 'h'));
  }
  private stop() {
    clearInterval(this.beat); this.net?.close(); this.net = null; stayAwake(false);
    Object.assign(this, { S: null, room: null, mode: null, code: '', key: '', at: null, joined: false, finding: false, looking: false, catching: false, trouble: null, tryout: false, clock: new Clock(), bots: [], box: new Map(), sent: {}, lastHeard: 0, alive: 0, lostAt: 0, doubt: 0, gap: 0, away: false,
      notes: new Map(), note: null, said: {}, ink: { key: '', ops: [] }, inkNo: 0, behind: 0, wants: new Map(), steady: new Map(), dirty: false, unsaved: false, flushed: 0, again: 0, minds: new Map(), me2: null, knocks: new Map(), half: new Half(), spare: new Spare(), was: '' });
  }
  /** Opens a group's room: always the same one, so nobody needs a new link. Its houses are the teams, and everyone is in theirs already.
   *  Each evening has to be newer than the last to a phone that slept through the week, so it starts counting from the clock. */
  openFor(me: Me, g: Group) {
    this.begin('host', me, g); this.clock.keep();
    const room = new Room({ ...this.opts(), hostId: me.id }), home = (h?: string) => h && g.houses.some(x => placeKey(x) === placeKey(h)) ? placeKey(h) + '|1' : null;
    Object.assign(room, { grp: cardOf(g), epoch: Math.round(Date.now() / 1000) - 1.75e9, teamsOn: g.houses.length > 0, places: g.houses.map(c => ({ c, k: 1 })), tmem: Object.fromEntries([...g.people.map(p => [norm(p.name), home(p.h)]), [norm(me.name), home(g.mine)]].filter(([, x]) => x)) });
    room.join(me); this.run(room);
  }
  /** Opens a room, with this phone as its master. */
  create(me: Me) {
    this.begin('host', me, newRoom()); this.clock.keep();
    const room = new Room({ ...this.opts(), hostId: me.id }), old = this.store.get<any>('teams'); if (old) Object.assign(room, { places: old.places ?? [], tmem: old.mem ?? {} });
    room.join(me); this.fetchQuiz(room); this.run(room);
  }
  /** Comes into a room, with the six digits or a whole invite link. */
  join(me: Me, where: string | Ids, looking = false) {
    const ids = typeof where === 'string' ? readInvite(where) ?? { code: where, key: '' } : where;
    const t = this.store.get<{ n: number; until: number }>('tries');
    if (!ids.key && t && t.until > Date.now()) { this.stop(); this.trouble = 'wait'; return this.changed(); }
    this.begin('guest', me, ids); stayAwake(!looking); this.finding = !ids.key; this.looking = looking; if (ids.key && !looking) this.remember();
    if (this.finding) { this.me2 = knocker(); this.net!.listen(answerAt(doorOf(ids.code), this.me2.pub), b => this.answered(b)); }
    this.changed();
  }
  /** Looks in at a room without sitting down: who's there, and whose night it is. `sit()` joins it. */
  look(me: Me, where: string | Ids) { this.join(me, where, true); }
  looking = false; /** How long it has been looking, ms. */ get waited() { return mono() - this.began; }
  sit(me: Me) { if (!this.looking) return; this.self = { ...me }; this.looking = false; stayAwake(true); this.sent.hi = 0; if (this.at) { this.remember(); this.hello(); } this.changed(); }
  private remember() { this.store.set('last', { code: this.code, key: this.key, t: Date.now(), by: this.master?.name }); }
  /** How long a phone with six wrong codes in a row still has to wait, in seconds. */
  get waitFor() { return Math.max(0, Math.ceil(((this.store.get<any>('tries')?.until ?? 0) - Date.now()) / 1000)); }
  /** The room this phone was in not long ago, if there is one. */
  get before(): Before | null { return before(this.store); }
  /** Back to it, in the same seat. */
  back(me: Me) {
    const b = this.before, h = b?.host && this.store.get<any>('host'); if (!b) return false;
    if (!h) { this.join(me, b); return true; }
    this.begin('host', { ...me, id: JSON.parse(h.dump).hostId }, h); this.clock.keep(); this.wonder(mono());
    const room = Room.load(h.dump, this.opts()); room.join(this.self); this.fetchQuiz(room); this.run(room); return true;
  }
  /** Pretend players, to try a game alone. */
  practise(me: Me, crowd = 5, set?: (room: any, bots: { id: string; name: string }[]) => void) {
    this.begin('demo', me, { code: '', key: '' }); this.clock.keep();
    const room = new Room({ ...this.opts(), hostId: me.id }); room.pace = 'normal'; room.test = true; room.join(me);
    this.bots = shuffle(NAMES).slice(0, crowd).map((name: string) => ({ id: BOT + uid(), name })); this.bots.forEach(b => room.join(b as any));
    const tell = ([, q, o]: any) => ({ q: q.join(' · '), o: o.map((x: string[]) => x[0] === x[1] ? x[0] : x.join(' · ')) });
    room.setQuiz({ name: this.bots[0]?.name, t: 1, list: shuffle((QUIZ as any[]).filter(([, q, o]) => q.join(' · ').length <= 160 && o.every((x: string[]) => x.join(' · ').length <= 70))).slice(0, 5).map(tell) }, this.bots[0]?.id ?? null); this.readyVotes(room);      // something to play with in the two games that need it
    set?.(room, this.bots); this.run(room);
  }
  /** My quiz, as the family will see it: I play it with four pretend players. */
  tryQuiz(me: Me, z: Quiz, fun = false) { this.practise(me, 4, room => room.setQuiz({ ...z, name: '' }, null, fun)); this.tryout = true; this.room.start(fun ? 'votes' : 'family', { read: 5, secs: 30, gap: 0 }); }
  /** Votes for when nobody has written any. */
  readyVotes(room = this.room) { return !!room?.setQuiz(sampleVotes(''), null, true); }
  /** Pretend players in a real room, so a few people can try a game that needs more. While any are here nothing counts. */
  pretend(n: number) {
    const r = this.room; if (!r) return; if (!this.bots.length) r.trying = r.test;       // turned on by hand: it stays on after they've gone
    while (this.bots.length > n) { const b = this.bots.pop()!; r.remove(b.id); delete r.gone[b.id]; }
    const free = shuffle(NAMES).filter((x: string) => !r.players.some((p: any) => p.name === x));
    while (this.bots.length < n) { const b = { id: BOT + uid(), name: free.pop()! }; if (r.join(b) !== 'ok') break; this.bots.push(b); }
    r.test = this.mode === 'demo' || this.bots.length > 0 || !!r.trying; r.touch();
  }
  private opts() { return { now: this.now, used: this.store.get<any>('used') ?? {} }; }
  /** This room is over for this phone: nothing of it is kept, baby photos least of all. */
  private forget() { this.store.set('last', null); const my = this.store.get<any>('baby'); if (my) { pics.drop(my.p); this.store.set('baby', null); } this.babies([]); }
  /** Baby photos leave this phone as soon as the room has no more use for them. Which ones it holds is noted, so they go even if the page was closed in the middle. */
  private babies(now: string[]) {
    const was = this.store.get<string[]>('babies') ?? [], my = this.store.get<any>('baby')?.p; for (const p of was) if (!now.includes(p) && p !== my) pics.drop(p);
    if (now.join() !== was.join()) this.store.set('babies', now.length ? now : null);
  }
  /** The photo of me as a baby that's waiting for the game, if there is one. */
  baby(): { p: string; pk: string } | null { const x = this.store.get<any>('baby'); return x && x.code === this.code ? x : null; }
  /** Leaves for good. If this phone was the master's, the steadiest other phone takes over, with everything as it is. */
  leave() {
    if (this.room && this.mode === 'host') { const to = this.room.next.find((id: string) => this.room.on.includes(id)); if (to) this.crown(to); this.store.set('host', null); }
    else this.send('h', { k: 'bye', id: this.me });
    this.forget(); this.stop(); this.changed();
  }
  /** Stops looking for a room. What's known about the last one stays. */
  drop() { this.stop(); this.changed(); }
  /** The master ends the night for everybody. */
  end() { if (!this.room) return; this.send('a', { k: 'end', epoch: this.room.epoch }); this.store.set('host', null); this.forget(); this.stop(); this.trouble = 'ended'; this.changed(); }
  /** Changes my name or picture, in the room too. */
  /** The family key, from someone who has it to a room that doesn't. Only the master reads it. */
  giveFam(f: string) { if (this.joined && !this.room) this.send('h', { k: 'fam', id: this.me, f }); }
  /** Something for `onMore` on the other side: the master names who, anyone else means the master. */
  more(m: object, to = '') { if (this.joined) this.send(this.room ? 'p/' + to : 'h', { k: 'more', id: this.me, m }); }
  update(me: Partial<Me>) { Object.assign(this.self, me); if (this.room) this.room.join(this.self); else if (this.mode) this.hello(); this.changed(); }
  /** It isn't a room for here. */
  refuse() { this.stop(); this.trouble = 'none'; this.changed(); }
  /** Forget what went wrong, and go back to the start. */
  clear() { this.trouble = null; this.changed(); }

  // The app went out of sight, or came back.
  private life(here: boolean) {
    if (!this.mode || this.mode === 'demo') return;
    if (!here) { if (this.room) this.save(); else this.send('h', { k: 'brb', id: this.me }); this.away = true; return; }
    this.away = false; this.net?.wake(); this.return(slept());
  }
  private return(ms: number) {
    const t = mono();
    if (this.room) { if (ms > 2500) { this.gap += ms; this.wonder(t); this.send('a', { k: 'who', id: this.me }); } return; }
    this.lastHeard = Math.max(this.lastHeard, t - 500); if (!this.S || this.away && ms > 3000) return;
    this.catching = true; this.began = t; this.clock.again(); this.hi(); this.ping(); this.changed();
  }
  // This phone ran the room and was away. Is somebody else running it now? Nobody can act until that's clear, and nobody loses the time.
  private wonder(t: number) { if (!this.doubt) this.from = t; this.doubt = Math.max(this.doubt, t + 1500); }
  // A line came up: say hello at once rather than at the next beat.
  private line() { if (!this.net?.up) return; if (this.finding) this.sent.knock = 0; else if (this.room) { this.dirty = true; if (this.doubt) this.send('a', { k: 'who', id: this.me }); } else { this.sent.hi = 0; this.sent.ping = 0; } }

  // The door: someone with only the code asks for the key. The master answers; if that phone is away, one of the steady ones does.
  private knocked(b: Uint8Array) {
    const pub = knockOf(b), S = this.S; if (!pub || !S || S.lock || !this.key || !this.room && !this.joined) return;
    const id = hex(pub), t = mono(), first = this.knocks.get(id) ?? t; this.knocks.set(id, first); if (this.knocks.size > 60) this.knocks.delete(this.knocks.keys().next().value!);
    const turn = S.next.indexOf(this.me); if (!this.room && (turn < 0 || t - first < 2900 + turn * 1000)) return;
    const a = answer(pub, this.key); if (a) this.net?.send(answerAt(doorOf(this.code), pub), a);
  }
  private answered(b: Uint8Array) {
    if (!this.finding || !this.me2) return; const key = readAnswer(this.me2.own, this.me2.pub, b); if (!key) return;
    this.net!.unlisten(answerAt(doorOf(this.code), this.me2.pub)); this.finding = false; this.me2 = null; this.store.set('tries', null);
    this.enter(key); if (!this.looking) this.remember(); this.hello(); this.changed();
  }
  private noRoom() {
    const heard = this.net!.up > 0, t = this.store.get<any>('tries'), n = (t?.n ?? 0) + 1; this.stop();
    if (heard) this.store.set('tries', { n: n % 6, until: n >= 6 ? Date.now() + 30000 : 0 });
    this.trouble = heard ? 'none' : 'signal'; this.changed();
  }

  // Sending and receiving
  private send(to: string, m: object, one = false) { if (this.net && this.at) this.net.send(this.at.base + '/' + to, sealJson(this.at.key, { ...m, t: Math.round(this.now() * 10) / 10 }), one); }
  private open(b: Uint8Array, to: 'a' | 'h' | 'p') { const m = this.at && openJson(this.at.key, b); if (m && typeof m.k === 'string') this.room ? this.asHost(m, to) : this.asGuest(m, to); }

  private run(room: any) {
    if (this.mode === 'host') { this.store.set('hostTab', this.tab); this.sole = true; }
    this.bots = room.players.filter((p: any) => p.id.startsWith(BOT)).map(({ id, name }: any) => ({ id, name })); for (const b of this.bots) room.hear(b.id);
    this.room = room; this.joined = true; this.half.drop(); this.catching = false; if (this.at) this.net!.listen(this.at.base + '/h', b => this.open(b, 'h'));
    room.onchange = () => { this.take(room.pub()); this.dirty = true; };
    // A drawing goes out stroke by stroke, straight away. Anything a phone misses it asks for again.
    room.onink = (i: number) => { this.send('a', { k: 'ink', r: this.inkKey(), i, ops: [room.G.ops[i]] }); this.inked(); };
    room.touch(); this.flush();
  }
  // The evening may be open in two tabs on the master's phone. The newest runs it and the other steps aside.
  private ousted() { const tab = this.room && this.mode === 'host' && this.sole && this.store.get<string>('hostTab'); if (!tab || tab === this.tab) return false; this.stop(); this.trouble = 'twin'; this.changed(); return true; }
  private inkKey() { const g = this.room ? this.room.G && { tok: this.room.tok, round: this.room.G.round } : this.S?.g; return g ? g.tok.split('.')[1] + '.' + g.round : ''; }
  /** The drawing so far, in Sketch and Guess. */
  get ops(): any[] { return this.room ? this.room.G?.ops ?? [] : this.ink.key === this.inkKey() ? this.ink.ops : []; }

  // Everything one phone needs: the evening, plus the note only its owner may read.
  private tell(id: string) { const s = this.room.pub(); this.whisper(s, id); this.send('p/' + id, { k: 'st', s }); }
  private whisper(s: RoomState, only?: string) {
    const pv = s.g?.pv ?? {};
    for (const id in pv) if (id !== this.room.hostId && (only ? id === only : this.said[id] !== pv[id])) { this.said[id] = pv[id]; this.send('p/' + id, { k: 'mine', n: pv[id], v: this.room.prv[id].v }); }
  }
  // My own private note, once it matches what the master says is current. Cards in hand stay on screen while a newer note is on its way.
  private read(s = this.S) {
    const g = s?.g; if (!g) return;
    if (this.room) { g.mine = this.room.mine(this.me); return; }
    const n = g.pv?.[this.me], game = g.tok.split('.')[1], has = this.notes.has(n);
    if (has) this.note = { game, v: this.notes.get(n) };
    g.mine = has || this.note?.game === game && (g.id === 'cards' || g.id === 'words') ? this.note!.v : null; g.lost = n !== undefined && !has;
  }
  // The newest copy of the evening.
  private take(s: RoomState) {
    const old = this.S?.g, my = this.store.get<any>('baby');
    if (s.g?.tok !== old?.tok) for (const [k, v] of this.box) if (!v.keep) this.box.delete(k);
    this.S = s; this.read(s); this.quizDone(s);
    if (s.g?.id === 'baby' && my) this.store.set('baby', null);                     // baby photos are forgotten as soon as the game is over
    this.babies(s.baby?.pics ?? []);
    this.changed();
  }
  private hello() { this.send('h', this.looking ? { k: 'look', id: this.me } : { k: 'join', ...this.self }); }
  private peer(ms: number) { if (this.every('look', ms)) this.send('h', { k: 'look', id: this.me }); }
  private hi() { if (this.S) this.send('h', { k: 'hi', id: this.me, seq: this.S.seq, epoch: this.S.epoch }); }
  private ping() { this.send('h', { k: 'ping', id: this.me, t0: mono() }); }

  private asGuest(m: any, to: string) {
    const t = mono();
    if (m.k === 're') return this.reacted(m);
    if (m.k === 'st' && Array.isArray(m.s?.players) && newer(m.s, this.S)) {
      if (this.S && m.s.epoch !== this.S.epoch) this.clock.again();
      this.lastHeard = t; this.clock.guess(m.t); this.catching = false; this.behind = 0; this.take(m.s);
      if (this.looking) return;
      if (this.S!.players.some(p => p.id === this.me)) { if (!this.joined) { this.joined = true; this.changed(); } this.trouble = null; } else this.hello();
    } else if (m.k === 'hb') {
      if (this.S && m.epoch < this.S.epoch) return;
      this.lastHeard = t; this.clock.guess(m.t); this.inkNo = m.no ?? 0;
      if (!this.S || m.epoch !== this.S.epoch || m.seq > this.S.seq) { this.behind = t; this.peer(350); } else if (this.catching) { this.catching = false; this.changed(); }
    } else if (m.k === 'end') { if (!this.S || m.epoch >= this.S.epoch) { this.forget(); this.stop(); this.trouble = 'ended'; this.changed(); } }
    else if (m.k === 'ink' && Array.isArray(m.ops)) { if (this.ink.key !== m.r) this.ink = { key: m.r, ops: [] }; m.ops.forEach((o: any, k: number) => { if (o && m.i + k < 1000) this.ink.ops[m.i + k] = o; }); this.inked(); }
    else if (m.k === 'pic') { if (this.pictures().includes(m.p) && !pics.get(m.p)) pics.put(m.p, m.c, this.S!.players.some(p => p.ph === m.p)); }
    if (to !== 'p') return;
    if (m.k === 'more') { if (this.joined) this.onMore?.(m.m, m.id); return; }
    if (m.k === 'echo') { if (t - Math.max(this.alive, this.lastHeard) > 5000) this.since = t; this.alive = t; }
    else if (m.k === 'ack') this.box.delete(m.n);
    else if (m.k === 'mine') { this.notes.set(m.n, m.v); if (this.notes.size > 12) this.notes.delete(this.notes.keys().next().value!); if (this.S?.g) { this.read(); this.changed(); } }
    else if (m.k === 'want' && Array.isArray(m.ids)) { for (const p of m.ids.slice(0, 2)) if (okPic(p) && pics.get(p)) this.send('h', { k: 'pic', id: this.me, p, c: pics.get(p) }, true); }
    else if (m.k === 'pong') this.clock.add(m.t0, m.th);
    else if (m.k === 'copy' || m.k === 'shard') { const r = this.half.take(m); if (r) this.send('h', { ...r, id: this.me }); }
    else if (m.k === 'need') { const s = this.half.shard; if (s && s.gen === m.gen && s.holder === m.id && this.silence * 1000 > TAKE_OVER - 500) this.send('p/' + m.id, { k: 'key', gen: s.gen, key: s.key }); }
    else if (m.k === 'key') { const parts = this.alone > TAKE_OVER - 500 && this.half.open(m.gen, m.key); if (parts) { if (parts.count === this.S?.g?.tok.split('.')[1]) this.carryOn(parts); else this.half.copy = null; } }      // a copy of the game before this one is no use: then the scores are kept, and this game ends
    else if (m.k === 'crown' && m.parts) this.carryOn(m.parts, false);
    else if (m.k === 'no') { if (m.why === 'out' || !this.joined) { this.stop(); this.forget(); this.trouble = m.why; this.changed(); } }
  }
  private asHost(m: any, to: string) {
    const { room } = this, id = String(m.id ?? '').slice(0, 20);
    if (m.k === 're') return this.reacted(m);
    if (to === 'a') {
      if (m.k === 'who') { if (id !== this.me && !this.doubt) this.flush(); return; }
      const s = m.k === 'st' ? m.s : m.k === 'hb' && m.epoch ? { epoch: m.epoch, host: m.host, seq: 1e9 } : null;
      if (!s || s.host === room.hostId) return;
      if (newer(s, { epoch: room.epoch, host: room.hostId, seq: 0 })) this.stepDown(); else this.dirty = true;      // someone else is running this evening
      return;
    }
    if (!id || this.doubt) return;
    const reply = (x: object) => this.send('p/' + id, x);
    if (m.k === 'ping') reply({ k: 'pong', t0: m.t0, th: this.now() });
    else if (m.k === 'join') { const r = room.join({ id, name: m.name, av: m.av, ph: m.ph }); if (r === 'ok') { this.dirty = true; this.tell(id); } else reply({ k: 'no', why: r }); }
    else if (m.k === 'look') this.tell(id);
    else if (m.k === 'ops') reply({ k: 'ink', r: this.inkKey(), i: m.from | 0, ops: this.ops.slice(m.from | 0, (m.from | 0) + 100) });
    else if (m.k === 'hi') { if (!room.hear(id)) { if (!room.gone[id]) this.tell(id); } else if (m.seq !== room.seq || m.epoch !== room.epoch) this.tell(id); }
    else if (m.k === 'act') { room.hear(id); if (this.fresh(id, m)) { room.act(id, m.tok, m.a); this.unsaved = true; } reply({ k: 'ack', n: m.n }); }
    else if (m.k === 'got') this.spare.heard(id, m);
    else if (m.k === 'quiz' || m.k === 'votes') { const fun = m.k === 'votes'; if (room.players.some((p: any) => p.id === id) && room.setQuiz(m.quiz, id, fun)) this.store.set(fun ? 'fvotes' : 'fquiz', { ...m.quiz, by: id }); reply({ k: 'ack', n: m.n }); }
    else if (m.k === 'pic') { const o = this.owners().find(x => x.p === m.p); if (o && !pics.get(m.p) && room.players.some((p: any) => p.id === id)) { pics.put(m.p, m.c, true); if (!room.players.some((p: any) => p.ph === m.p)) quizPic(m.p); this.changed(); } }
    else if (m.k === 'want' && Array.isArray(m.ids)) { for (const p of m.ids.slice(0, 4)) if (okPic(p) && !this.wants.has(p) && pics.get(p)) this.wants.set(p, 0); }
    else if (m.k === 'more') { if (room.players.some((p: any) => p.id === id)) this.onMore?.(m.m, id); }
    else if (m.k === 'fam') { if (!room.fam) this.onFam?.(m.f); }
    else if (m.k === 'bye') room.leave(id);
    else if (m.k === 'brb') room.away(id);
    else if (m.k === 'crown') { if (id === room.owner) this.crown(id); }
  }
  /** Each move counts once, and an older one of its kind never undoes a newer one, however late it arrives. Numbers begin again when a page is opened again. */
  private fresh(id: string, m: any) {
    let x = this.moves.get(id); if (!x || x.r !== m.r) this.moves.set(id, x = { r: m.r, had: new Set(), top: {} });
    if (x.had.has(m.n) || m.s && m.n < (x.top[m.s] ?? 0)) return false;
    x.had.add(m.n); if (x.had.size > 200) x.had.delete(x.had.values().next().value!); if (m.s) x.top[m.s] = m.n; return true;
  }
  private reacted(m: any) { const k = m.r | 0, t = mono(), id = String(m.id); if (k < 0 || k > 5 || !this.S?.players.some(p => p.id === id) || t - (this.reacts.get(id) ?? -1e9) < 800) return; this.reacts.set(id, t); this.onReact?.({ id, k }); }
  /** A quick reaction, 0 to 5. Once a second at most. */
  react(k: number) { const t = mono(); if (t - (this.sent.re ?? -1e9) < 1000) return false; this.sent.re = t; this.send('a', { k: 're', id: this.me, r: k }); this.reacts.delete(this.me); this.reacted({ id: this.me, r: k }); return true; }

  /** Sends a move, and keeps sending it until the master has it. `slot` replaces an older one of the same kind that hasn't arrived. */
  act(a: object, slot?: string) {
    const tok = this.S?.g?.tok ?? '';
    if (this.room) { this.unsaved = true; return void this.room.act(this.me, tok, a); }
    const n = ++this.n, msg = { k: 'act', id: this.me, n, r: this.tab, ...(slot ? { s: slot } : {}), tok, a };
    if (slot) for (const [k, v] of this.box) if (v.slot === slot) this.box.delete(k);
    this.box.set(n, { msg, at: mono(), slot, gap: 400 }); this.send('h', msg);
  }
  kick(id: string) {
    const r = this.room, k = this.bots.findIndex(b => b.id === id); if (!r) return; if (k < 0) this.send('p/' + id, { k: 'no', why: 'out' }); r.remove(id); if (k < 0) return;
    this.bots.splice(k, 1); delete r.gone[id]; if (!this.bots.length && this.mode !== 'demo') { r.test = !!r.trying; r.touch(); }       // the last pretend player has gone: from the next game on it counts
  }

  // Who runs the room
  /** Gives the room to someone else, in the middle of a game if need be. Their phone says so to everyone, and then this one steps down. */
  crown(id: string) { if (!this.room || id === this.me) return; const give = () => this.room?.players.some((p: any) => p.id === id && p.on) && this.send('p/' + id, { k: 'crown', parts: { ...this.room.parts(), ...(this.room.G?.ops ? { 'G.ops': JSON.stringify(this.room.G.ops) } : {}) } }); give(); setTimeout(give, 700); }
  /** Whoever opened the room can have it back. */
  askCrown() { this.send('h', { k: 'crown', id: this.me }); }
  private stepDown() { this.room = null; this.mode = 'guest'; if (this.at) this.net?.unlisten(this.at.base + '/h'); this.store.set('host', null); this.store.set('last', { code: this.code, key: this.key, t: Date.now() }); this.S = null; this.spare.stop(); this.doubt = this.gap = 0; this.clock.again(); this.lastHeard = mono(); this.joined = false; this.hello(); this.ping(); this.changed(); }
  private carryOn(parts: Record<string, string>, away = true) {
    const ops = this.ink.key === this.inkKey() ? [...this.ink.ops] : undefined; this.clock.keep();
    const room = Room.carry(parts, this.me, this.opts(), { ms: away ? this.silence * 1000 : 0, ops, away }); this.mode = 'host'; room.join(this.self); this.run(room); this.changed();
  }
  /** Runs the room from this phone. Scores are kept; a game that was still going ends. For when nobody has the spare copy. */
  takeOver() { if (!this.S || this.room) return; this.clock.keep(); const room = Room.takeOver(this.S, this.me, this.opts()); room.next = []; this.mode = 'host'; room.join(this.self); this.run(room); this.changed(); }
  private watch() {
    const S = this.S!, q = this.alone; if (S.phase !== 'game' || this.cut || q < TAKE_OVER || mono() - this.alive > 3000 || this.away) return;
    if (this.half.copy && this.every('need', 600)) this.send('p/' + this.half.copy.keeper, { k: 'need', id: this.me, gen: this.half.copy.gen });
    const turn = S.next.indexOf(this.me); if (turn >= 0 && q > TAKE_OVER + 9000 + turn * 4000) this.takeOver();       // without the spare copy the game is lost, so the phone with its key gets time to come back first
  }
  // The phones that have been here longest without dropping out, best first.
  private rank() {
    const { room } = this, t = mono();
    for (const p of room.players) { const s = this.steady.get(p.id) ?? { since: t, drops: 0, on: p.on }; if (s.on && !p.on) s.drops++; if (!s.on && p.on) s.since = t; s.on = p.on; this.steady.set(p.id, s); }
    const now = room.players.filter((p: any) => p.on && p.id !== room.hostId && !this.bots.some(b => b.id === p.id)).map((p: any) => p.id as string), score = (id: string) => { const s = this.steady.get(id)!; return s.drops * 1e7 + s.since - (room.next.includes(id) ? 30000 : 0); };
    const next = now.sort((a: string, b: string) => score(a) - score(b)).slice(0, 3);
    if (next.join() !== room.next.join()) { room.next = next; room.touch(); }
  }

  // Quizzes and baby photos
  /** A quiz opened from a link waits on this phone until its owner is running a room. */
  private fetchQuiz(room = this.room) { for (const fun of [0, 1]) { const z = this.store.get<any>(fun ? 'fvotes' : 'fquiz'); if (room && this.mode === 'host' && z && (z.t ?? 0) >= (room[fun ? 'vq' : 'fq']?.t ?? 0)) room.setQuiz(z, z.by, fun); } }
  giveQuiz(z: any, fun = false) {
    for (const [k, v] of this.box) if (v.msg.k === (fun ? 'votes' : 'quiz')) this.box.delete(k);      // the newest only
    if (this.room) { this.store.set(fun ? 'fvotes' : 'fquiz', { ...z, by: this.me }); return this.room.setQuiz(z, this.me, fun); }
    const n = ++this.n, msg = { k: fun ? 'votes' : 'quiz', id: this.me, n, quiz: z }; this.box.set(n, { msg, at: mono(), keep: true, gap: 1000 }); this.send('h', msg); return true;
  }
  /** Somebody's quiz, from a link or a file, for the room this phone is running. */
  useSent(z: Quiz, fun: boolean) { if (this.mode === 'host') this.store.set(fun ? 'fvotes' : 'fquiz', { ...z, by: null }); return !!this.room?.setQuiz(z, null, fun); }
  /** The quiz the room has is mine: I gave it, or sent it before I came. */
  owns(at: { by?: string | null; name: string } | null | undefined) { return !!at && (at.by === this.me || !at.by && !!at.name && norm(at.name) === norm(this.self.name)); }
  /** The writer is open: what's being typed doesn't go anywhere yet. */
  writing = false;
  // A quiz written on this phone comes along by itself. It waits while somebody else's hasn't been played, and while mine isn't finished.
  private quizSit() {
    const S = this.S; if (this.writing || !S || S.phase === 'game' || this.mode === 'demo' || !this.every('quiz', 2000)) return;
    for (const fun of [false, true]) { const at = fun ? S.votes : S.quiz, own = this.owns(at); if (at && !at.done && !own) continue; const z = toBring(fun, this.store); if (z && !(own && at!.t >= z.t)) this.giveQuiz(z, fun); }
  }
  // Played to the end: it doesn't come along to the next evening.
  private quizDone(s: RoomState) {
    if (this.mode === 'demo') return;
    for (const fun of [false, true]) { const at = fun ? s.votes : s.quiz, k = fun + ':' + at?.t; if (!at?.done || this.past.has(k)) continue; this.past.add(k); if (this.room) this.store.set(fun ? 'fvotes' : 'fquiz', null); if (this.owns(at)) wasPlayed(fun, at.t, this.store); }
  }
  private past = new Set<string>();
  addBaby(x: { p: string; pk: string } | null) { const old = this.store.get<any>('baby'); this.store.set('baby', x && { ...x, code: this.code }); if (old && old.p !== x?.p) pics.drop(old.p); this.act({ baby: x }, 'baby'); this.changed(); }
  // My baby photo didn't reach the master, or the master changed: offer it again.
  private babySit() { const x = this.store.get<any>('baby'); if (x && x.code === this.code && this.S && this.S.phase !== 'game' && !this.S.baby?.pics.includes(x.p) && this.every('baby', 4000)) this.act({ baby: { p: x.p, pk: x.pk } }, 'baby'); }

  // Pictures go round by themselves: the master collects each from whoever has it, then hands them out one at a time, slower during a game.
  private owners(): { p: string; id: string | null }[] { const r = this.room, of = (q: any) => (q?.list ?? []).filter((x: any) => x.p).map((x: any) => ({ p: x.p, id: q.by })); return [...r.players.filter((p: any) => p.ph).map((p: any) => ({ p: p.ph, id: p.id })), ...of(r.fq), ...of(r.vq), ...r.photos().map((x: any) => ({ p: x.p, id: x.id }))]; }
  private pictures(): string[] { const S = this.S; return S ? [...S.players.map(p => p.ph).filter(Boolean) as string[], ...S.quiz?.pics ?? [], ...S.votes?.pics ?? [], ...S.baby?.pics ?? []] : []; }
  private carry() {
    const { room } = this, all = this.owners();
    for (const [k, n] of [['fq', 'have'], ['vq', 'vhave']]) { const ids = (room[k]?.list ?? []).map((q: any) => q.p).filter(Boolean), have = ids.length - pics.missing(ids).length; if (room[k] && have !== room[n]) { room[n] = have; room.touch(); } }
    if (!this.net || !all.length) return;
    const gone = all.filter(x => x.id && x.id !== room.hostId && !pics.get(x.p)), first = gone.length ? gone[(this.sent.turn = (this.sent.turn ?? 0) + 1) % gone.length] : null;
    if (first && this.every('fetch', 900)) this.send('p/' + first.id, { k: 'want', ids: gone.filter(x => x.id === first.id).slice(0, 2).map(x => x.p) });
    const t = mono(); for (const [p, at] of this.wants) if (at && t - at > 2000) this.wants.delete(p);
    const p = [...this.wants].find(([, at]) => !at)?.[0];
    if (p && this.every('hand', room.phase === 'game' ? 900 : 350)) { this.wants.set(p, t); this.send('a', { k: 'pic', p, c: pics.get(p) }, true); }
  }

  private flush() {
    if (!this.room || this.doubt) return;
    this.dirty = false; this.flushed = mono(); this.again = 1;
    const s = this.room.pub(); this.whisper(s); this.send('a', { k: 'st', s }); this.save();
  }
  // The master's phone keeps a copy, half-typed answers included, so closing the app loses nothing.
  private save() {
    this.unsaved = false; if (this.ousted() || !this.room || this.mode !== 'host') return;
    this.store.set('host', { code: this.code, key: this.key, t: Date.now(), dump: this.room.dump() }); this.store.set('used', this.room.used);
    if (this.room.places.length) this.store.set('teams', { places: this.room.places, mem: Object.fromEntries(Object.entries(this.room.tmem).slice(-60)) });
  }
  private every(k: string, ms: number) { const t = mono(); if (t - (this.sent[k] || -1e9) < ms) return false; this.sent[k] = t; return true; }

  private pulse() {
    const gap = slept(), t = mono(); if (gap > 3000) this.return(gap);
    if (this.away && !this.room) return;            // a browser may let a hidden page run on. The master's keeps the game going; anyone else said "back soon"
    if (this.finding) { if (t - this.began > KNOCKS) return this.noRoom(); if (this.net!.up && this.every('knock', 1000)) this.net!.send(doorOf(this.code), knock(this.me2!.pub)); return; }
    if (this.room) return this.hostPulse(t);
    for (const b of this.box.values()) if (t - b.at > b.gap) { b.at = t; b.gap = Math.min(1000, b.gap + 300); this.send('h', b.msg); }      // soon the first time, then once a second
    if (this.joined && this.S) { if (this.every('hi', 4000)) this.hi(); if (this.every('last', 60000)) this.remember(); } else if (this.every('hi', this.looking && (this.S || t - this.began > 20000) ? 6000 : 1000)) this.hello();
    if (this.every('ping', this.clock.list.length < 8 ? 250 : 20000)) this.ping();
    if (this.catching && t - this.began > 2000) { this.catching = false; this.changed(); }
    if (!this.S) return;
    // A private note, or a piece of the drawing, got lost on the way: ask again.
    const g = this.S.g; if (!g?.lost) this.lostAt = t; else if (t - this.lostAt > 400) this.peer(700);
    if (this.behind && t - this.behind > 250) this.peer(350);
    if (g?.id === 'sketch' && (g.step === 'sketch' || g.step === 'reveal')) { const ops = this.ops, hole = ops.findIndex(o => !o), from = hole < 0 ? ops.length : hole; if ((hole >= 0 || from < Math.max(g.no ?? 0, this.inkNo)) && this.every('ops', 800)) this.send('h', { k: 'ops', id: this.me, from }); }
    this.babySit(); this.quizSit();
    const gone = pics.missing(this.pictures()).filter(p => p !== this.self.ph);       // fetched ahead of time, the one on screen first
    if (gone.length && this.every('want', 2000)) this.send('h', { k: 'want', id: this.me, ids: [...gone.filter(p => p === g?.p), ...gone.filter(p => p !== g?.p)].slice(0, 4) });
    if (this.silence > 2.5 && this.every('echo', 1000)) this.send('p/' + this.me, { k: 'echo' });
    this.watch();
    const w = this.status + this.quiet; if (w !== this.was) { this.was = w; this.changed(); }
  }
  private hostPulse(t: number) {
    const { room } = this;
    if (this.every('tab', 1000) && this.ousted()) return;
    // Just back from being away: someone may have taken over, so ask and listen before carrying on.
    if (this.doubt) { const real = room.players.some((p: any) => p.on && p.id !== this.me && !this.bots.some(b => b.id === p.id)); if (!this.net?.up && (real || t - this.from < 6000)) { this.doubt = Math.max(this.doubt, t + 800); return; } if (t < this.doubt) return; this.doubt = 0; const ms = this.gap + t - this.from; this.gap = 0; if (ms > 0) room.slept(ms); this.dirty = true; }
    if (this.bots.length) this.play(t);
    room.tick(); if (!this.room) return;
    this.carry(); this.quizSit();
    if (this.every('rank', 1000) || room.G && room.count !== this.counted) { this.counted = room.count; this.rank(); if (this.net) room.G ? this.spare.beat(room.parts(), room.next, (id, m) => this.send('p/' + id, m)) : this.spare.stop(); }
    // Whatever changed goes out at once, and twice more a moment later in case it was lost.
    if (this.dirty && t - this.flushed > 50) this.flush();
    else if (this.again && t - this.flushed > 300 * this.again ** 2) { this.again = this.again < 2 ? 2 : 0; this.send('a', { k: 'st', s: room.pub() }); }
    else if (this.unsaved && this.every('save', 800)) this.save();
    else if (this.every('hb', 1000)) this.send('a', { k: 'hb', epoch: room.epoch, host: room.hostId, seq: room.seq, no: this.ops.length });
  }
  // Pretend players think for a bit, then answer.
  private play(t: number) {
    const { room, bots } = this; for (const b of bots) room.hear(b.id);
    if (room.teamsOn && room.phase !== 'game') for (const p of room.players) if (!p.team && bots.some(b => b.id === p.id) && room.places.length && Math.random() < .04) { const n = (id: string) => room.players.filter((o: any) => o.team === id).length; room.setTeam(p.id, teamList(room.places).sort((a: any, b: any) => n(a.id) - n(b.id))[0].id); }
    for (const b of bots) {
      if (room.phase !== 'game' || room.got.includes(b.id) || room.paused) continue;
      const k = room.tok + b.id, lazy = room.G.step === 'intro' || room.G.step === 'who', mind = this.minds.get(k) ?? { n: 0, at: t + 900 + Math.random() * (lazy ? 1500 : 6000) };
      this.minds.set(k, mind); if (this.minds.size > 300) this.minds.delete(this.minds.keys().next().value!);
      if (t < mind.at) continue;
      mind.n++; mind.at = t + 1000 + Math.random() * 1200;
      let a = room.G.step === 'intro' ? { ok: 1 } : room.G.step === 'who' ? { in: 1 } : (GAMES as any)[room.G.id].bot?.(room.G, b.id, room.env, mind.n);
      // On the same side as a real person, pretend players only suggest. The person decides.
      const s = seatOf(room.G.seats, b.id), G = room.G, ours = G.seats && s >= 0 && s === seatOf(G.seats, this.me);
      if (a && ours && G.seats[s].giver !== this.me && G.id === 'words') { if (a.pick >= 0) a = { tip: a.pick }; else if (a.stop) a = null; }
      if (a && ours && G.id === 'cards') a = a.play !== undefined ? { tip: a.play } : null;
      if (a) room.act(b.id, room.tok, a);
    }
  }
}
export type { GameState, Me, RoomState };
