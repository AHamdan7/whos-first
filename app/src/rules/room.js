// The evening itself: who is here, which game is on, the clock and the score.
// Only the master's phone runs a Room. Everyone else is sent pub(), which never contains answers still in play.
import { GAMES, cleanQuiz, onlyVotes } from './games.js';
import { TITLES, SPARE_TITLES } from './content/titles.js';
import { uid, shuffle, norm, isBoth } from './util.js';
import { cleanPlaces, teamList } from './teams.js';
import { seatUp, seatOf, dropSeat } from './seats.js';

export const MAX = 15;
const clean = name => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);
const AWAY = 16000;          // a phone that has been silent this long is not waited for
export const PORTRAITS = { from: 200, n: 40 };      // the pictures people can choose: a whole number, as version 1 and the scores database expect
const PACE = { calm: 1.5, normal: 1, quick: .7 };

export class Room {
  constructor({ hostId, now = () => Date.now(), rnd = Math.random, used = {} }) {
    Object.assign(this, { hostId, now, rnd, used, epoch: 1, seq: 0, nightId: uid(), started: Date.now(), phase: 'lobby', players: [], wish: {}, night: [],
      stats: {}, G: null, count: 0, step: '', stepNo: 0, endAt: 0, dur: 0, left: 0, paused: false, tv: 0, got: [], lock: false, pace: 'calm', last: null, titles: null, fam: null, grp: null, fq: null, have: 0, vq: null, vhave: 0, added: 0, baby: {}, prv: {}, pn: Date.now() % 1e9, owner: hostId, gone: {}, next: [], played: {}, first: [], cfg: {}, was: 'lobby', test: false, teamsOn: false, places: [], tmem: {}, named: {} });
    this.seen = {};
  }
  get on() { return this.players.filter(p => p.on).map(p => p.id); }
  get logic() { return GAMES[this.G?.id]; }
  get tok() { return `${this.epoch}.${this.count}.${this.stepNo}`; }
  get env() {
    const sit = this.G?.sit ?? [];          // `on`: those playing whose phones are awake. `all`: everyone in the room, watching or not
    return { rnd: this.rnd, now: this.now(), on: this.on.filter(id => !sit.includes(id)), all: this.players.map(p => p.id), hostId: this.hostId, easy: !!this.test, used: this.used, left: this.timer(), added: this.added, pace: PACE[this.pace] ?? 1, home: id => this.teamsOn ? this.players.find(p => p.id === id)?.team : undefined,
      stat: (id, k, n) => { const s = this.stats[id] ??= {}; s[k] = (s[k] ?? 0) + n; } };
  }
  touch() { this.seq++; this.onchange?.(); }

  // People
  // `lock` closes the door to people who only have the code (the session does that). Someone with the link can still come in.
  join({ id, name, av, ph }) {
    let p = this.players.find(p => p.id === id); const fresh = !p;
    if (!p) {
      if (this.gone[id]) return 'out';
      if (this.players.length >= MAX) return 'full';
      p = { id, name: '', av: -1, on: true, pts: 0 };
      this.players.push(p);
    }
    const all = Array.from({ length: PORTRAITS.n }, (_, i) => PORTRAITS.from + i), free = all.filter(i => !this.players.some(o => o !== p && o.av === i));
    if (free.includes(av)) p.av = av; else if (!free.includes(p.av)) { const far = i => (Math.floor(i / 8) === Math.floor(av / 8) ? 0 : 100) + Math.abs(i - av); p.av = all.includes(av) ? free.sort((a, b) => far(a) - far(b))[0] : shuffle(free, this.rnd)[0]; }       // taken: the nearest one in the same set of eight
    if (/^[0-9a-f]{16}$/.test(ph)) p.ph = ph; else delete p.ph;
    let n = clean(name) || '…', k = 2; p.said = n; const as = this.named[id]; if (as) { as.from ??= n; if (as.from === n) n = as.to; else delete this.named[id]; }       // the master changed it, until that phone says something else
    const base = n; while (this.players.some(o => o !== p && o.name === n)) n = `${base.slice(0, 13)} ${k++}`;
    // Someone new watches a game that's going, until they tap "Join in".
    p.name = n; p.on = true; if (this.G && fresh && this.step !== 'who') this.G.sit.push(id); this.recall(p); this.seen[id] = this.now();
    this.touch();
    return 'ok';
  }
  /** The master puts somebody's name right. Their phone is told, and keeps it. False if it's nothing, or somebody else's. */
  rename(id, name) {
    const p = this.players.find(p => p.id === id), n = clean(name); if (!p || !n || this.players.some(o => o !== p && norm(o.name) === norm(n))) return false; if (n === p.name) return true;
    this.named[id] = { from: p.said ?? p.name, to: n }; p.name = n; this.recall(p); this.touch(); return true;
  }
  hear(id) {
    const p = this.players.find(p => p.id === id);
    if (!p) return false;
    this.seen[id] = this.now();
    if (!p.on) { p.on = true; this.touch(); }
    return true;
  }
  // Gone for good, rather than just out of sight: they don't keep a place in a game that hasn't begun.
  leave(id) { if (this.step === 'who') for (const l of [this.G.yes, this.G.no]) if (l.includes(id)) l.splice(l.indexOf(id), 1); this.away(id); }
  away(id) { const p = this.players.find(p => p.id === id); if (p?.on) { p.on = false; this.touch(); } }
  remove(id) { const p = this.players.find(p => p.id === id); if (p) this.gone[id] = p.name; this.players = this.players.filter(p => p.id !== id); delete this.wish[id]; delete this.baby[id]; delete this.named[id]; dropSeat(this.G?.seats, id); if (this.G?.pts) delete this.G.pts[id]; for (const l of [this.G?.sit, this.G?.yes, this.G?.no, this.first]) if (l?.includes(id)) l.splice(l.indexOf(id), 1); this.touch(); }

  letBack(id) { delete this.gone[id]; this.touch(); }

  // Teams. Players choose their own, the master can choose for anyone, and names are remembered for next time.
  setTeams(on, places = this.places) {
    this.teamsOn = !!on; this.places = cleanPlaces(places);
    const ids = teamList(this.places).map(x => x.id);
    for (const p of this.players) { if (!ids.includes(p.team)) p.team = null; this.recall(p); }
    this.touch();
  }
  recall(p) { const want = this.tmem[norm(p.name)]; if (!p.team && want && teamList(this.places).some(x => x.id === want)) p.team = want; }
  setTeam(id, team) {
    const p = this.players.find(p => p.id === id); if (!p || !this.teamsOn || !teamList(this.places).some(x => x.id === team)) return false;
    p.team = team; this.tmem[norm(p.name)] = team; this.touch(); return true;
  }

  // The family quiz stays on the master's phone. Everyone else only hears who wrote it and how long it is.
  // The family votes are kept apart from it, so one never replaces the other.
  setQuiz(x, by, fun) {
    const z = cleanQuiz(fun ? onlyVotes(x) : x); if (!z) return false;
    this[fun ? 'vhave' : 'have'] = 0; this[fun ? 'vq' : 'fq'] = { ...z, by: by ?? null, name: this.players.find(p => p.id === by)?.name ?? z.name }; this.touch(); return true;
  }
  about(q, have) { return q && { by: q.by, name: q.name, n: q.list.length, t: q.t, ...(q.list.filter(x => isBoth(x.q)).length > q.list.length / 2 ? { two: 1 } : {}), pics: q.list.map(x => x.p).filter(Boolean), have, ...(q.done ? { done: 1 } : {}) }; }
  writer() { return this.players.filter(p => this.fq && (p.id === this.fq.by || this.fq.name && norm(p.name) === norm(this.fq.name))).map(p => p.id); }

  // Baby photos: only their scrambled names go round before the game, and nobody is told whose is whose.
  photos() { return Object.entries(this.baby).filter(([id]) => this.players.some(p => p.id === id)).map(([id, x]) => ({ id, ...x })); }
  setBaby(id, x) {
    if (!this.players.some(p => p.id === id)) return false;
    if (!x) delete this.baby[id]; else if (/^[0-9a-f]{16}$/.test(x.p) && /^[\w+/]{22}==$/.test(x.pk)) this.baby[id] = { p: x.p, pk: x.pk }; else return false;
    this.touch(); return true;
  }

  // Games
  /** Can this game be started with what's here: a quiz, or enough baby photos? */
  has(id) { return id === 'family' ? !!this.fq : id === 'votes' ? !!this.vq : id === 'baby' ? this.photos().length > (this.test ? 0 : 1) : !!GAMES[id]; }
  /** Asks everyone who's playing. The game begins when they've all answered, or when the time is up and there are enough. */
  ask(id, cfg = {}) {
    const key = id === 'votes' ? 'family' : id, logic = GAMES[key]; if (!this.players.length || !this.has(id)) return false;
    if (this.phase !== 'game') this.was = this.phase;
    this.count++; this.cfg = cfg; this.phase = 'game';
    this.G = { id: key, ...(id === 'votes' ? { fun: 1 } : {}), round: 1, of: 1, pts: {}, in: {}, sit: [], yes: [], no: id === 'family' ? this.writer() : [], min: logic.min ?? 1, max: logic.max ?? MAX, ...(this.played[id] ? { again: 1 } : {}) };
    this.go('who'); return true;
  }
  get name() { return this.G?.fun ? 'votes' : this.G?.id; }
  // One person's answer. The writer of a quiz can't play their own.
  say(id, yes) {
    const { G } = this, [a, b] = yes ? [G.yes, G.no] : [G.no, G.yes]; if (yes && this.name === 'family' && this.writer().includes(id) || a.includes(id)) return false;
    a.push(id); if (b.includes(id)) b.splice(b.indexOf(id), 1); this.touch(); this.asked(); return true;
  }
  asked() {
    const { G } = this, left = this.endAt - this.now(), set = ms => { this.endAt = this.now() + ms; this.dur = ms; this.tv++; this.touch(); };
    if (this.paused || G.yes.length < G.min) return;
    if (this.on.every(id => G.yes.includes(id) || G.no.includes(id))) { if (!this.endAt || left > 1100) set(1000); } else if (!this.endAt) set(8000);      // the time ran out before, and now there are enough
  }
  /** Everyone has said, or the master won't wait: draws up the sides and begins. Too many? The first to tick in play, and the others are first in the next one. */
  begin() {
    const { G } = this; if (this.step !== 'who' || G.yes.length < G.min) return false;
    const line = [...this.first.filter(id => G.yes.includes(id)), ...G.yes.filter(id => !this.first.includes(id))], ids = line.slice(0, G.max), full = line.slice(G.max);
    if (!this.deal(this.name, this.cfg, ids, full)) { this.cancel(); return false; }
    this.first = full; this.go(this.G.seats?.some(s => s.who.length > 1) ? 'intro' : this.logic.first); return true;
  }
  /** Starts at once with everyone in, and nobody asked. For tests; the shelf uses ask(). */
  start(id, cfg = {}) {
    if (!GAMES[id === 'votes' ? 'family' : id] || !this.players.length || (id === 'family' || id === 'votes') && !this.has(id)) return;
    this.count++; if (this.deal(id, cfg, this.players.map(p => p.id).filter(x => id !== 'family' || !this.writer().includes(x)))) { this.phase = 'game'; this.go('intro'); }
  }
  deal(id, cfg, ids, full = []) {
    // The votes run on the family quiz.
    const fun = id === 'votes', key = fun ? 'family' : id, logic = GAMES[key];
    if (key === 'family') { const quiz = fun ? this.vq : this.fq; if (!quiz) return false; cfg = { quiz, read: cfg.read, secs: cfg.secs, gap: cfg.gap }; }
    if (key === 'baby') { const photos = this.photos().filter(x => !cfg.lack?.includes(x.p)); if (photos.length < (this.test ? 1 : 2)) return false; cfg = { ...cfg, photos }; }
    this.wish = {}; this.titles = null; this.played[id] = (this.played[id] ?? 0) + 1;
    this.G = { id: key, round: 1, ...(this.test ? { test: 1 } : {}), pts: {}, in: {}, sit: this.players.map(p => p.id).filter(x => !ids.includes(x)), ...(full.length ? { full } : {}) };
    Object.assign(this.G, logic.init(cfg, this.env), fun ? { fun: 1 } : {});
    const how = logic.seats?.(cfg); this.how = how && { ...how, want: cfg.sides | 0, mix: !!cfg.mix }; if (how) this.G.seats = this.sides(this.how.mix, this.step === 'who');
    return true;
  }
  // Sides, from the people playing. `all`: also those who ticked in and whose phone has just gone to sleep.
  sides(mix, all) { return seatUp({ players: this.players.filter(p => !this.G.sit.includes(p.id)).map(p => all ? { ...p, on: true } : p), places: this.places, teamsOn: this.teamsOn }, { ...this.how, mix }, this.rnd); }
  /** Someone watching comes in, if the game knows where to put them and there's room. */
  enter(id) {
    const { G, logic } = this, p = this.players.find(p => p.id === id);
    if (!p || !G || this.step === 'who' || !logic.late || !G.sit.includes(id) || this.name === 'family' && this.writer().includes(id) || this.players.length - G.sit.length >= (logic.max ?? MAX)) return false;
    if (logic.late(G, p, this.env) === false) return false;
    G.sit = G.sit.filter(x => x !== id); if (G.full) G.full = G.full.filter(x => x !== id); this.touch(); return true;
  }
  /** Stops before it has begun, as if it had never been asked. */
  cancel() { this.G = null; this.step = ''; this.endAt = 0; this.paused = false; this.phase = this.was; this.tv++; this.touch(); }
  /** From the results back to the lobby. */
  lobby() { if (this.phase === 'board' || this.phase === 'final') { this.phase = 'lobby'; this.touch(); } }
  go(step) {
    const { G, logic } = this;
    G.step = step; this.step = step; this.stepNo++; this.got = []; this.paused = false; this.tv++; this.added = 0;
    const base = step === 'who' ? (G.again ? 15000 : 30000) : step === 'intro' ? (G.seats?.some(s => s.who.length > 1) ? 45000 : 20000) : logic.enter(G, step, this.env);
    this.dur = Math.round(base * (logic.paced.includes(step) ? PACE[this.pace] ?? 1 : 1));
    this.endAt = this.dur ? this.now() + this.dur : 0;
    this.touch();
  }
  advance() {
    const { G, logic } = this;
    if (!G) return;
    if (G.step === 'who') { if (!this.begin() && this.G) { this.endAt = this.dur = 0; this.tv++; this.touch(); } return; }          // too few: it waits, with no clock
    if (G.step === 'intro') return this.go(logic.first);
    const n = logic.next(G, this.env);
    if (n !== 'round') return this.go(n);
    if (G.round >= G.of) return this.finishGame();
    G.round++; this.go(logic.first);
  }
  act(id, tok, a) {
    if (!a || typeof a !== 'object' || !this.players.some(p => p.id === id)) return false;
    if (this.phase !== 'game') {
      if (a.baby !== undefined) return this.setBaby(id, a.baby);
      if (typeof a.team === 'string') return this.setTeam(id, a.team);
      if (a.like && (GAMES[a.like] || a.like === 'votes')) { this.wish[id] === a.like ? delete this.wish[id] : this.wish[id] = a.like; this.touch(); return true; }
      return false;
    }
    if (tok !== this.tok) return false;
    if (this.step === 'who') return typeof a.in !== 'number' ? false : this.say(id === this.hostId && this.players.some(p => p.id === a.who) ? a.who : id, !!a.in);
    if (a.next) { if (id !== this.hostId || !this.logic.tap?.includes(this.step)) return false; this.skip(); return true; }        // "Next question"
    const sits = this.G.sit.includes(id); if (sits && a.join) return this.enter(id);
    if (sits && !(id === this.hostId && this.step !== 'intro' && this.logic.master?.(this.G, a))) return false;      // the master may be watching, and still has the job of moving it on
    // While the rules are on screen, sides can be reshuffled by the master, and anyone can offer to give the clues or be captain.
    if (this.G.step === 'intro' && this.G.seats) {
      const s = this.G.seats[seatOf(this.G.seats, id)];
      if (a.mix && id === this.hostId) { this.G.seats = this.sides(a.mix > 1, true); this.touch(); return true; }
      if (s && (a.role === 'giver' || a.role === 'cap')) { s[a.role] = id; this.touch(); return true; }
    }
    let r = this.G.step === 'intro' ? (a.ok ? 'in' : false) : this.logic.act(this.G, id, a, this.env);
    if (!r) return false;
    // Only people who really took part are counted. Looking on, or a phone left lying there, never earns a 0.
    if (!sits && this.G.step !== 'intro' && (this.logic.played?.(this.G, id) ?? true)) this.G.in[id] = 1;
    const inn = !sits && (r === 'in' || r.in), fresh = inn && !this.got.includes(id);
    if (fresh) this.got.push(id);
    if (r.cut && this.endAt) { const e = this.now() + r.cut; if (e < this.endAt) { this.endAt = e; this.dur = r.cut; this.tv++; } }
    if (r.go) this.go(r.go);
    else if (fresh || r.cut || !(a.d || a.s || a.op || this.logic.quiet?.(a))) this.touch();   // drafts don't need announcing
    if (a.op) this.onink?.(a.i);
    this.early();
    return true;
  }
  // Nobody waits for the clock once every phone that is awake has answered.
  early() {
    if (this.phase !== 'game' || this.paused) return; if (this.step === 'who') return this.asked();
    if (!this.endAt || !this.got.length) return;
    const last = this.G.step !== 'intro' && this.logic.grace || 800;
    if (this.on.every(id => this.got.includes(id) || this.G.sit.includes(id)) && this.endAt - this.now() > last + 100 && this.cut !== this.tok) { this.cut = this.tok; this.endAt = this.now() + last; this.dur = last; this.tv++; this.touch(); }
  }
  tick() {
    const t = this.now();
    for (const p of this.players) if (p.on && p.id !== this.hostId && t - (this.seen[p.id] ?? 0) > AWAY) { p.on = false; this.touch(); }
    this.early();
    const did = this.phase === 'game' && !this.paused && this.logic.tick?.(this.G, this.env); if (did?.go) this.go(did.go); else if (did) this.touch();
    if (this.phase === 'game' && !this.paused && this.endAt && t >= this.endAt) this.advance();
  }
  // The clock has moved: a game that keeps times of its own moves them too, before anyone is told.
  shift() { this.logic?.shift?.(this.G, this.env); }
  pause() {
    if (this.phase !== 'game') return;
    if (this.paused) { this.endAt = this.left ? this.now() + this.left : 0; this.paused = false; this.shift(); }
    else { this.left = this.endAt ? Math.max(0, this.endAt - this.now()) : 0; this.paused = true; }
    this.tv++; this.touch();
  }
  more(ms = 30000) {
    if (this.phase !== 'game') return;
    this.added += ms;
    if (this.paused) { if (this.left) this.left += ms; } else if (this.endAt) this.endAt = Math.max(this.now(), this.endAt) + ms;
    this.dur = Math.max(this.dur, this.paused ? this.left : this.endAt - this.now()); this.tv++; this.touch();
  }
  skip() { if (this.phase === 'game') { if (this.paused) this.pause(); this.advance(); } }
  finishGame() {
    const { G, logic } = this;
    if (!G) return; if (G.step === 'who' || G.step === 'intro') return this.cancel();
    // Ended early, points so far are kept: `early` says which step would have added them up.
    const sum = logic.early?.[G.step]; if (sum) { G.step = sum; logic.enter(G, sum, this.env); }
    logic.stats?.(G, this.env);
    const max = Math.max(0, ...Object.values(G.pts)), gain = {};
    if (max > 0) for (const p of this.players) if (G.pts[p.id]) { gain[p.id] = Math.round(G.pts[p.id] / max * logic.cap); p.pts += gain[p.id]; }
    const win = Object.keys(gain).filter(id => G.pts[id] === max);
    for (const id of win) this.env.stat(id, 'win', 1);
    this.last = { id: this.name, gain, win, in: this.players.map(p => p.id).filter(id => !G.sit.includes(id)), ...(max > 0 && !win.length ? { pc: 1 } : {}) };
    const alone = G.seats?.some(s => !s.who.length) && G.seats.flatMap(s => s.who).length < 2;       // practice against the computer never counts
    if (G.seats?.some(s => s.who.length > 1) && win.length) { const w = G.seats.filter(s => s.who.some(id => win.includes(id))); if (w.length < G.seats.length) this.last.side = w.map(s => s.n); }
    if (G.id === 'baby') this.baby = {};
    const own = G.id === 'family' && G.round >= G.of && !this.test && this[G.fun ? 'vq' : 'fq']; if (own) own.done = 1;      // played to the end: another one may take its place
    const teams = this.teamsOn ? teamList(this.places) : [], tm = {};
    for (const p of this.players) { const x = teams.find(x => x.id === p.team); if (x) tm[p.id] = [x.c, x.n]; }
    if (max > 0) this.night.push({ id: G.id, gain, win, cap: logic.cap, t: Date.now(), in: this.players.map(p => p.id).filter(id => G.in[id] || gain[id]), ...(this.test || G.test || alone ? { x: 1 } : {}), ...(Object.keys(tm).length ? { tm } : {}) });
    this.G = null; this.step = ''; this.endAt = 0; this.paused = false; this.phase = 'board'; this.tv++;
    this.touch();
  }
  finish() {
    if (this.G) this.finishGame();
    const free = shuffle(this.players, this.rnd), titles = {}, ALL = Object.assign({}, ...Object.values(GAMES).map(g => g.titles), TITLES), keys = shuffle(Object.keys(ALL), this.rnd);
    // Best at something gets that title, once each. Everyone else draws a silly one, so nobody leaves without.
    for (const k of keys) {
      const best = free.filter(p => !titles[p.id] && this.stats[p.id]?.[k] > 0).sort((a, b) => this.stats[b.id][k] - this.stats[a.id][k])[0];
      const top = Math.max(0, ...this.players.map(p => this.stats[p.id]?.[k] ?? 0));
      if (best && this.stats[best.id][k] >= top) titles[best.id] = ALL[k];
    }
    const spare = shuffle(SPARE_TITLES, this.rnd);
    for (const p of free) titles[p.id] ??= spare.pop();
    this.titles = titles; this.phase = 'final'; this.touch();
  }
  again() { this.players.forEach(p => p.pts = 0); Object.assign(this, { night: [], stats: {}, played: {}, last: null, titles: null, phase: 'lobby', nightId: uid(), started: Date.now() }); this.touch(); }

  // The master's phone was frozen for a while (screen off, or in another app): nobody loses that time.
  slept(ms) {
    for (const id in this.seen) this.seen[id] += ms;
    if (this.phase === 'game' && !this.paused && this.endAt) { this.endAt += ms; this.tv++; this.shift(); }
    this.touch();
  }
  timer() { return this.paused ? this.left : this.endAt ? Math.max(0, this.endAt - this.now()) : 0; }
  pub() {
    const s = { epoch: this.epoch, host: this.hostId, owner: this.owner, next: this.next, seq: this.seq, phase: this.phase, lock: this.lock, pace: this.pace, nightId: this.nightId, started: this.started,
      players: this.players.map(({ id, name, av, ph, on, pts, team }) => ({ id, name, av, ...(ph ? { ph } : {}), on, pts, ...(this.teamsOn && team ? { team } : {}), ...(this.named[id] ? { named: 1 } : {}) })), teams: this.teamsOn && this.places.length ? this.places : null, wish: this.wish, night: this.night, last: this.last, stats: this.stats, out: this.gone, titles: this.titles, fam: this.fam, ...(this.grp ? { grp: this.grp } : {}), played: this.played, first: this.first, quiz: this.about(this.fq, this.have), votes: this.about(this.vq, this.vhave), test: this.test };
    if (this.G) s.g = { ...(this.G.step === 'who' ? { yes: this.G.yes, no: this.G.no, min: this.G.min, max: this.G.max, again: !!this.G.again, note: this.logic.note?.(this.cfg, this.G.yes.length) ?? undefined, way: this.logic.way?.(this.cfg) } : this.G.step === 'intro' ? { cats: this.G.cats, capped: this.G.who === 'cap' } : this.logic.view(this.G, this.env)), id: this.G.id, round: this.G.round, of: this.G.of, step: this.G.step,
      tok: this.tok, tv: this.tv, left: this.timer(), end: this.paused ? 0 : this.endAt, dur: this.dur, timed: !!this.dur, paused: this.paused, got: this.got, sit: this.G.sit, late: !!this.logic.late && this.step !== 'who' && !this.G.shut, ...(this.G.full ? { full: this.G.full } : {}), ...(this.G.fun ? { fun: 1 } : {}), ...(this.G.seats ? { seats: this.G.seats } : {}), ...(this.logic.secret ? { pv: this.notes() } : {}) };
    const b = this.photos(); if (b.length) s.baby = { pics: b.map(x => x.p).sort() };
    return s;
  }
  // What only this player may know: their side's cards, the word to draw, whose secret words are whose.
  mine(id) { if (!this.G || this.G.step === 'intro' || this.G.step === 'who') return null; return this.logic[this.G.sit.includes(id) ? 'peek' : 'secret']?.(this.G, id, this.env) ?? null; }
  // Private notes are numbered, and everyone hears only the numbers, so a phone can tell when it has missed its own.
  notes() {
    const out = {};
    for (const { id } of this.players) {
      const v = this.mine(id), j = (this.logic.hush ? this.tok : '') + JSON.stringify(v);
      if (this.prv[id]?.j !== j) this.prv[id] = { j, v: JSON.parse(JSON.stringify(v)), n: ++this.pn };
      out[id] = this.prv[id].n;
    }
    return out;
  }
  // Survives the master refreshing the page.
  dump() { const { now, rnd, onchange, onink, seen, prv, ...rest } = this; return JSON.stringify({ ...rest, left: this.timer() }); }
  static load(text, opts) {
    const d = JSON.parse(text), r = new Room({ ...opts, hostId: d.hostId });
    Object.assign(r, d); r.used = opts?.used ?? d.used;
    if (r.G) { r.G.in ??= {}; r.G.sit ??= []; } r.baby ??= {};
    for (const p of r.players) r.seen[p.id] = r.now();
    if (r.G && !r.paused && r.endAt) { r.endAt = r.now() + Math.max(3000, d.left); r.shift(); }
    r.epoch++;
    return r;
  }
  // Another phone takes over because the master's went quiet. Scores carry on; the unfinished game is dropped.
  // The jump of 20 means the old master's phone gives way when it wakes up, even if it refreshes a few times.
  static takeOver(s, hostId, opts) {
    const r = new Room({ ...opts, hostId });
    Object.assign(r, { epoch: s.epoch + 20, seq: s.seq + 1, nightId: s.nightId, started: s.started, lock: s.lock, pace: s.pace, night: s.night ?? [], stats: s.stats ?? {}, last: s.last, titles: s.titles, fam: s.fam ?? null, grp: s.grp ?? null, played: s.played ?? {}, first: s.first ?? [], owner: s.owner ?? hostId, test: !!s.test, gone: { ...s.out }, teamsOn: !!s.teams, places: s.teams ?? [], tmem: Object.fromEntries(s.players.filter(p => p.team).map(p => [norm(p.name), p.team])),
      players: s.players.map(p => ({ ...p, on: p.on && (p.id !== s.host || p.id === hostId) })), phase: s.phase === 'game' ? (s.night?.length ? 'board' : 'lobby') : s.phase });
    for (const p of r.players) { r.seen[p.id] = r.now(); if (p.named) r.named[p.id] = { to: p.name }; delete p.named; }       // a name the last host put right
    return r;
  }
  // The whole evening in small pieces, so that only what changed has to be sent to the phone that keeps the spare copy (src/net/spare.ts).
  // The drawing in Sketch and Guess is left out: every phone has it already.
  parts() {
    const { now, rnd, onchange, onink, seen, prv, G, ...rest } = this, out = {}, put = (k, v) => { const j = JSON.stringify(v); if (j !== undefined) out[k] = j; };
    for (const k in rest) put(k, rest[k]);
    if (G) for (const k in G) if (k !== 'ops') put('G.' + k, G[k]);
    return out;
  }
  // Another phone carries on with everything as it was: cards, turns, scores. `ms` is how long nobody was running it, and nobody loses that time.
  static carry(parts, hostId, opts, { ms = 0, ops, away = true } = {}) {
    const r = new Room({ ...opts, hostId }), G = {};
    for (const k in parts) k.startsWith('G.') ? G[k.slice(2)] = JSON.parse(parts[k]) : r[k] = JSON.parse(parts[k]);
    const old = r.hostId; r.hostId = hostId; r.epoch += 20; r.seq++; r.used = { ...r.used, ...opts?.used };
    r.G = Object.keys(G).length ? G : null; if (r.G && ops) r.G.ops = ops;
    for (const p of r.players) { if (p.id === old && away) p.on = false; r.seen[p.id] = r.now(); }
    if (r.G && !r.paused && r.endAt) { r.endAt = Math.max(r.endAt + ms, r.now() + 2000); r.tv++; r.shift(); }
    return r;
  }
}
// Is `x` at least as new as `s`?
export const newer = (x, s) => !s || (x.epoch !== s.epoch ? x.epoch > s.epoch : x.host !== s.host ? x.host > s.host : x.seq >= s.seq);
