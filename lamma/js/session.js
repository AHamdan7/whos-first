// One phone's part in the evening: master, guest, big screen, or a practice table with pretend players.
import { Room, newer } from './room.js';
import { Link, Clock, now } from './net.js';
import { uid, shuffle } from './util.js';
import { QUIZ } from './content.js';
import { sampleVotes } from './votes.js';
import { teamList } from './teams.js';
import { seatOf } from './seats.js';
import { pics, okId } from './pics.js';
import { near, wall, BEFORE } from './midnight.js';

export const store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem('lamma-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v === null ? localStorage.removeItem('lamma-' + k) : localStorage.setItem('lamma-' + k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } },
};
const PRETEND = ['Teta', 'Sami', 'Lulu', 'Uncle Z', 'Nour', 'Rami', 'Dana', 'Coco', 'Jad'];

export class Session {
  constructor(paint) { this.paint = paint; this.tab = uid(); this.reset(); }
  reset() { Object.assign(this, { mode: null, code: '', S: null, room: null, link: null, up: true, heard: 0, alive: 0, joined: false, trouble: null, clock: new Clock(), box: new Map(), n: 0, sent: {}, last: null, was: 0, wants: new Map(), waiting: 0, tryout: false, notes: new Map(), note: null, ink: { key: '', ops: [] }, inkNo: 0, lost: 0, said: {} }); }
  get isHost() { return !!this.room; }
  // 1 = the master's phone has gone quiet, 2 = quiet long enough for someone else to take over.
  // Between games the master is often in WhatsApp sending the invite, so everyone waits longer.
  get quiet() {
    if (this.room || !this.S) return 0;
    const s = this.silence, game = this.S.phase === 'game';
    if (this.cut) return 0;
    return s > (game ? 40 : 60) ? 2 : s > (game ? 9 : 20) ? 1 : 0;
  }
  get silence() { return (performance.now() - this.heard) / 1000; }
  // Nothing from the master, and our own test messages aren't coming back either: the trouble is at this end.
  get cut() { return !this.room && !!this.S && this.silence > 9 && performance.now() - this.alive > 7000; }

  begin(mode, me, code) {
    this.stop(); this.mode = mode; this.me = me; this.code = code; this.heard = performance.now(); this.t0 = performance.now();
    this.beat = setInterval(() => this.pulse(), 250);
    if (mode !== 'demo') this.link = new Link(code, me.id, (m, to) => this.hear(m, to), up => { this.up = up; if (up && !this.room) this.hello(); this.paint(); });
  }
  stop() { clearInterval(this.beat); this.link?.close(); this.reset(); }

  // The evening may be open in two tabs on the master's phone. The newest one runs it and the other steps aside.
  claim() { store.set('hostTab', this.tab); this.sole = store.get('hostTab') === this.tab; }
  ousted() {
    const tab = this.room && this.mode === 'host' && this.sole && store.get('hostTab');
    if (!tab || tab === this.tab) return false;
    this.stop(); this.trouble = 'twin'; this.paint(); return true;
  }

  run(room) {
    if (this.mode === 'host') this.claim();
    this.room = room; this.link?.host(true);
    room.onchange = () => { this.take(room.pub()); this.dirty = true; };
    // A drawing goes out stroke by stroke, straight away. Anything a phone misses it asks for again.
    room.onink = i => { this.link?.send('a', { k: 'ink', r: this.inkKey(), i, ops: [room.G.ops[i]] }); this.paint(); };
    room.touch(); this.flush();
  }
  inkKey() { const g = this.room ? this.room.G && { tok: this.room.tok, round: this.room.G.round } : this.S?.g; return g ? g.tok.split('.')[1] + '.' + g.round : ''; }
  get ops() { return this.room ? this.room.G?.ops ?? [] : this.ink.key === this.inkKey() ? this.ink.ops : []; }
  // Everything one phone needs: the evening, plus the note only its owner may read.
  tell(id) { const s = this.room.pub(); this.whisper(s, id); this.link.send('p/' + id, { k: 'st', s }); }
  whisper(s, only) {
    for (const id in s.g?.pv ?? {}) if (id !== this.room.hostId && (only ? id === only : this.said[id] !== s.g.pv[id])) { this.said[id] = s.g.pv[id]; this.link?.send('p/' + id, { k: 'mine', n: s.g.pv[id], v: this.room.prv[id].v }); }
  }
  // My own private note, once it matches what the master says is current. Cards in hand stay on screen while a newer note is on its way.
  read(s = this.S) {
    const g = s?.g; if (!g) return;
    if (this.room) { g.mine = this.room.mine(this.me.id); return; }
    const n = g.pv?.[this.me.id], game = g.tok.split('.')[1], has = this.notes.has(n);
    if (has) this.note = { game, v: this.notes.get(n) };
    g.mine = has || this.note?.game === game && (g.id === 'cards' || g.id === 'words') ? this.note.v : null; g.lost = n !== undefined && !has;
  }
  opts() { return { now, used: store.get('used', {}) }; }
  create(me) {
    const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    this.begin('host', me, code);
    const room = new Room({ ...this.opts(), hostId: me.id }), old = store.get('teams'); if (old) Object.assign(room, { places: old.places ?? [], tmem: old.mem ?? {} }); room.cities = store.get('cities') ?? room.cities; room.join(me); this.fetchQuiz(room); this.run(room);
  }
  resume(me, saved) { this.begin('host', { ...me, id: JSON.parse(saved.dump).hostId }, saved.code); const room = Room.load(saved.dump, this.opts()); this.fetchQuiz(room); this.run(room); }
  // A quiz opened from a link waits on this phone until its owner is running a room.
  fetchQuiz(room = this.room) { for (const fun of [0, 1]) { const z = store.get(fun ? 'fvotes' : 'fquiz'); if (room && this.mode === 'host' && z && (z.t ?? 0) >= (room[fun ? 'vq' : 'fq']?.t ?? 0)) room.setQuiz(z, z.by, fun); } }
  giveQuiz(z, fun) { if (this.room) { store.set(fun ? 'fvotes' : 'fquiz', { ...z, by: this.me.id }); return this.room.setQuiz(z, this.me.id, fun); } const n = ++this.n, msg = { k: fun ? 'votes' : 'quiz', id: this.me.id, n, quiz: z }; this.box.set(n, { msg, at: performance.now(), keep: true }); this.link.send('h', msg); }
  join(me, code, tv = false) { this.begin(tv ? 'tv' : 'guest', me, code); if (!tv) store.set('last', { code, t: Date.now() }); }
  // The writer plays their own quiz against pretend players before anyone else sees it.
  tryQuiz(me, z, fun) { this.practise(me, 4, fun ? null : z); this.tryout = fun ? 'votes' : 'write'; if (fun) this.room.setQuiz({ ...z, name: '' }, null, 1); this.room.start(fun ? 'votes' : 'family'); }
  practise(me, crowd = 6, quiz) {
    this.begin('demo', me, '482913');
    const room = new Room({ ...this.opts(), hostId: me.id }); room.pace = 'normal'; room.join(me);
    this.bots = shuffle(PRETEND).slice(0, crowd).map(name => ({ id: 'bot' + uid(), name }));
    if (quiz) room.setQuiz({ ...quiz, name: '' }, null); else room.setQuiz({ name: this.bots[0].name, secs: 20, t: 1, list: shuffle(QUIZ).slice(0, 5).map(([, q, o]) => ({ q: q[0], o: o.map(x => x[0]) })) }, this.bots[0].id); room.setQuiz(sampleVotes(this.bots[0].name), null, 1); this.run(room);
  }
  rejoinPractice({ dump, me, bots }) { this.begin('demo', me, '482913'); this.bots = bots; this.run(Room.load(dump, this.opts())); }
  takeOver() {
    const room = Room.takeOver(this.S, this.me.id, this.opts());
    if (this.mode !== 'tv') room.join(this.me);
    this.mode = 'host'; this.run(room); this.paint();
  }
  leave() {
    if (this.room && this.mode === 'host') store.set('host', null);
    this.link?.send('h', { k: 'bye', id: this.me.id }); store.set('last', null); this.stop(); this.paint();
  }

  // The newest copy of the evening, with the timer turned into this phone's own clock.
  take(s) {
    const old = this.S?.g;
    if (s.g?.timed) {
      const end = performance.now() + s.g.left;
      s.g.end = old && old.tok === s.g.tok && old.tv === s.g.tv ? Math.min(old.end, end) : end;
    }
    if (s.g?.tok !== old?.tok) { for (const [k, v] of this.box) if (!v.keep) this.box.delete(k); this.sent = {}; }
    const had = this.S?.baby?.pics ?? [], my = store.get('baby');
    this.S = s; this.read(s);
    // Baby photos are forgotten as soon as the game is over.
    if (s.g?.id === 'baby' && my) store.set('baby', null);
    if (s.g?.id !== 'baby') for (const p of had) if (!s.baby?.pics.includes(p) && p !== my?.p) pics.drop(p);
    this.paint();
  }
  addBaby(x) { const old = store.get('baby'); store.set('baby', x && { ...x, code: this.code }); if (old && old.p !== x?.p) pics.drop(old.p); this.act({ baby: x }); this.paint(); }
  hello() { if (this.mode === 'guest') this.link.send('h', { k: 'join', id: this.me.id, name: this.me.name, av: this.me.av }); else this.link.send('h', { k: 'look', id: this.me.id }); }

  hear(m, to) {
    if (this.room) return this.hearAsHost(m, to);
    if (m.k === 'st' && m.s && Array.isArray(m.s.players) && newer(m.s, this.S)) {
      this.heard = performance.now(); this.take(m.s);
      if (this.mode === 'guest') { const p = m.s.players.find(p => p.id === this.me.id); if (p) { this.joined = true; this.trouble = null; } else this.hello(); }
    } else if (m.k === 'hb') {
      if (this.S && m.epoch < this.S.epoch) return;
      this.heard = performance.now(); this.inkNo = m.no ?? 0;
      if (!this.S || m.epoch !== this.S.epoch || m.seq > this.S.seq) this.link.send('h', { k: 'look', id: this.me.id });
    } else if (m.k === 'echo') this.alive = performance.now();
    else if (m.k === 'ack') this.box.delete(m.n);
    else if (m.k === 'mine' && to !== 'a') { this.notes.set(m.n, m.v); if (this.notes.size > 12) this.notes.delete(this.notes.keys().next().value); if (this.S?.g) { this.read(); this.paint(); } }
    else if (m.k === 'ink' && Array.isArray(m.ops)) { if (this.ink.key !== m.r) this.ink = { key: m.r, ops: [] }; m.ops.forEach((o, k) => { if (o && m.i + k < 1000) this.ink.ops[m.i + k] = o; }); this.paint(); }
    else if (m.k === 'pic') { if ((this.S?.quiz?.pics.includes(m.p) || this.S?.votes?.pics.includes(m.p) || this.S?.baby?.pics.includes(m.p)) && !pics.get(m.p) && pics.put(m.p, m.c)) this.paint(); }
    else if (m.k === 'want' && Array.isArray(m.ids)) { for (const p of m.ids.slice(0, 2)) if (okId(p) && pics.get(p)) this.link.send('h', { k: 'pic', id: this.me.id, p, c: pics.get(p) }, true); }
    else if (m.k === 'pong') this.clock.add(m.t0, m.th);
    else if (m.k === 'no') { const why = m.why; if (why === 'out' || !this.joined) { this.stop(); store.set('last', null); this.trouble = why; this.paint(); } }
  }
  hearAsHost(m, to) {
    const { room, link } = this;
    if (to === 'a') {                             // someone else is running this evening
      const s = m.k === 'st' ? m.s : m.k === 'hb' ? { epoch: m.epoch, host: m.host, seq: 1e9 } : null;
      if (!s || s.host === room.hostId) return;
      if (newer(s, { epoch: room.epoch, host: room.hostId, seq: 0 })) { this.room = null; this.mode = 'guest'; link.host(false); store.set('host', null); this.S = null; this.hello(); this.paint(); }
      else this.dirty = true;
      return;
    }
    const id = String(m.id ?? '').slice(0, 20); if (!id) return;
    if (m.k === 'join') { const r = room.join({ id, name: m.name, av: m.av }); r === 'ok' ? this.dirty = true : link.send('p/' + id, { k: 'no', why: r }); }
    else if (m.k === 'look') this.tell(id);
    else if (m.k === 'ops') link.send('p/' + id, { k: 'ink', r: this.inkKey(), i: m.from | 0, ops: this.ops.slice(m.from | 0, (m.from | 0) + 100) });
    else if (m.k === 'hi') { room.hear(id); if (m.seq !== room.seq || m.epoch !== room.epoch) this.tell(id); }
    else if (m.k === 'act') { room.hear(id); room.act(id, m.tok, m.a); this.unsaved = true; link.send('p/' + id, { k: 'ack', n: m.n }); }
    else if (m.k === 'quiz' || m.k === 'votes') { const fun = m.k === 'votes'; if (room.players.some(p => p.id === id) && room.setQuiz(m.quiz, id, fun)) store.set(fun ? 'fvotes' : 'fquiz', { ...m.quiz, by: id }); link.send('p/' + id, { k: 'ack', n: m.n }); }
    else if (m.k === 'pic') { if (room.players.some(p => p.id === id) && (room.fq?.list.some(q => q.p === m.p) || room.vq?.list.some(q => q.p === m.p) || room.baby[id]?.p === m.p) && !pics.get(m.p) && pics.put(m.p, m.c, true)) this.paint(); }
    else if (m.k === 'want' && Array.isArray(m.ids)) { this.waiting = performance.now(); for (const p of m.ids.slice(0, 4)) if (okId(p) && !this.wants.has(p) && pics.get(p)) this.wants.set(p, 0); }
    else if (m.k === 'ping') link.send('p/' + id, { k: 'pong', t0: m.t0, th: now() });
    else if (m.k === 'fam') { if (!room.fam) this.onFam?.(m.f); }
    else if (m.k === 'bye') room.away(id);
  }
  // Sends a move and keeps resending until the master's phone confirms it. `slot` replaces an older unsent draft.
  act(a, slot) {
    const tok = this.S?.g?.tok ?? '';
    if (this.room) { this.unsaved = true; return this.room.act(this.me.id, tok, a); }
    if (this.mode === 'tv') return;
    const n = ++this.n, msg = { k: 'act', id: this.me.id, n, tok, a };
    if (slot) for (const [k, v] of this.box) if (v.slot === slot) this.box.delete(k);
    this.box.set(n, { msg, at: performance.now(), slot }); this.link.send('h', msg);
  }
  kick(id) { this.link?.send('p/' + id, { k: 'no', why: 'out' }); this.room?.remove(id); }

  flush() {
    if (!this.room) return;
    this.dirty = false; this.lastFlush = performance.now();
    const s = this.room.pub(); this.whisper(s); this.link?.send('a', { k: 'st', s });
    this.save();
  }
  // The master's phone keeps a copy, half-typed answers included, so a refresh loses nothing.
  save() { this.unsaved = false; if (this.ousted()) return; if (this.room && this.mode === 'host') { store.set('host', { code: this.code, t: Date.now(), dump: this.room.dump() }); store.set('used', this.room.used); if (this.room.places.length) store.set('teams', { places: this.room.places, mem: Object.fromEntries(Object.entries(this.room.tmem).slice(-60)) }); } }
  pulse() {
    const t = performance.now(), gap = t - (this.last ?? t); this.last = t;
    if (gap > 3000) { this.heard += gap; this.room?.slept(gap - 250); }       // this phone was asleep, not the others
    if (this.room && (gap > 3000 || t - (this.looked ?? 0) > 1000)) { this.looked = t; if (this.ousted()) return; }
    const every = (k, ms) => t - (this.sent['~' + k] ?? (this.sent['~' + k] = -1e9)) >= ms && (this.sent['~' + k] = t, true);
    if (this.room) {
      if (this.mode === 'demo') this.play(t);
      this.room?.tick(); if (this.room && every('nye', 250)) this.midnight();
      if (this.mode !== 'tv') this.carry(every);
      if (this.dirty && t - (this.lastFlush ?? 0) > 60) this.flush();
      else if (this.unsaved && every('save', 800)) this.save();
      else if (every('hb', 2000)) this.link?.send('a', { k: 'hb', epoch: this.room.epoch, host: this.room.hostId, seq: this.room.seq, no: this.ops.length });
      return;
    }
    for (const b of this.box.values()) if (t - b.at > 1200) { b.at = t; this.link.send('h', b.msg); }
    if (every('hi', this.joined ? 4000 : 1800)) this.joined && this.S ? this.link.send('h', { k: 'hi', id: this.me.id, seq: this.S.seq, epoch: this.S.epoch }) : this.hello();
    // A private note or a piece of the drawing got lost on the way: ask again.
    const g = this.S?.g; if (!g?.lost) this.lost = t; else if (t - this.lost > 450 && every('note', 900)) this.link.send('h', { k: 'look', id: this.me.id });
    if (g?.id === 'sketch' && (g.step === 'sketch' || g.step === 'reveal')) { const ops = this.ops, hole = ops.findIndex(o => !o), from = hole < 0 ? ops.length : hole; if ((hole >= 0 || from < Math.max(g.no ?? 0, this.inkNo)) && every('ops', 800)) this.link.send('h', { k: 'ops', id: this.me.id, from }); }
    this.babySit(every);
    // Fetch the pictures ahead of time, the one on screen first.
    const gone = pics.missing([...(this.S?.quiz?.pics ?? []), ...(this.S?.votes?.pics ?? []), ...(this.S?.baby?.pics ?? [])]);
    if (gone.length && every('want', 2500)) { const cur = this.S.g?.p; this.link.send('h', { k: 'want', id: this.me.id, ids: [...gone.filter(p => p === cur), ...gone.filter(p => p !== cur)].slice(0, 4) }); }
    if (this.S?.g?.id === 'buzz' && every('ping', this.clock.samples.length < 5 ? 500 : 3000)) this.link.send('h', { k: 'ping', id: this.me.id, t0: now() });
    if (this.S && this.silence > 4 && every('echo', 2000)) this.link.send('p/' + this.me.id, { k: 'echo' });
    const q = this.cut ? -1 : this.quiet; if (q !== this.was) { this.was = q; this.paint(); }
  }
  // My baby photo didn't reach the master, or the master changed: offer it again.
  babySit(every) { const x = store.get('baby'); if (x && x.code === this.code && this.S && this.S.phase !== 'game' && !this.S.baby?.pics.includes(x.p) && this.mode !== 'tv' && every('baby', 4000)) this.act({ baby: { p: x.p, pk: x.pk } }, 'baby'); }
  // The game waits while a city counts down to midnight, then carries on by itself.
  midnight() {
    const { room } = this, on = near(room.cities, wall.now()), now = !!on && on.left <= BEFORE;
    if (now && !this.nye && room.phase === 'game' && !room.paused) { this.held = room.tok; room.pause(); }
    if (!now && this.nye && this.held) { if (room.paused && room.tok === this.held) room.pause(); this.held = null; }
    this.nye = now;
  }
  // The master's phone collects pictures from the writer, then hands them round one at a time, slower while a game is on.
  carry(every) {
    const { room, link } = this, faces = room.photos(), sets = [['fq', 'have'], ['vq', 'vhave']].map(([k, n]) => ({ k, n, q: room[k], ids: room[k]?.list.map(q => q.p).filter(Boolean) ?? [] }));
    if (!sets.some(x => x.ids.length) && !faces.length) return;
    for (const { k, n, q, ids } of sets) {
      const gone = pics.missing(ids), have = ids.length - gone.length;
      if (q && have !== room[n]) { room[n] = have; room.touch(); }
      if (link && gone.length && q.by && q.by !== room.hostId && every('ask' + k, 2500)) link.send('p/' + q.by, { k: 'want', ids: gone.slice(0, 2) });
    }
    if (!link) return;
    const face = faces.find(x => x.id !== room.hostId && !pics.get(x.p)); if (face && every('face', 1500)) link.send('p/' + face.id, { k: 'want', ids: faces.filter(x => x.id === face.id).map(x => x.p) });
    const t = performance.now(); for (const [p, at] of this.wants) if (at && t - at > 2000) this.wants.delete(p);
    const p = [...this.wants].find(([, at]) => !at)?.[0];
    if (p && every('hand', room.phase === 'game' ? 900 : 450)) { this.wants.set(p, t); link.send('a', { k: 'pic', p, c: pics.get(p) }, true); }
  }
  // Pretend players: they arrive one by one, think for a bit, then answer.
  play(t) {
    const { room, bots } = this, next = bots.find(b => !room.players.some(p => p.id === b.id));
    if (next && t - this.t0 > 500 * (bots.indexOf(next) + 1)) room.join({ ...next, av: undefined });
    for (const b of bots) room.hear(b.id);
    if (room.teamsOn && (room.phase === 'lobby' || room.phase === 'board')) for (const p of room.players) if (!p.team && bots.some(b => b.id === p.id) && room.places.length && Math.random() < .04) { const n = id => room.players.filter(o => o.team === id).length; room.setTeam(p.id, teamList(room.places).sort((a, b) => n(a.id) - n(b.id))[0].id); }
    for (const b of bots) {
      if (room.phase === 'lobby' || room.phase === 'board') { if (!room.wish[b.id] && Math.random() < .01) room.act(b.id, '', { like: shuffle(['letters', 'quiz', 'draw', 'forecast', 'blink'])[0] }); continue; }
      if (room.phase !== 'game' || room.got.includes(b.id)) continue;
      const k = room.tok + b.id, m = this.minds ??= new Map(), mind = m.get(k) ?? { n: 0, at: t + 1200 + Math.random() * (room.G.step === 'intro' ? 2500 : 6500) };
      m.set(k, mind); if (m.size > 300) m.delete(m.keys().next().value);
      if (t < mind.at) continue;
      mind.n++; mind.at = t + 1100 + Math.random() * 1200;
      let a = room.G.step === 'intro' ? { ok: 1 } : room.logic.bot(room.G, b.id, room.env, mind.n);
      // On the same side as a real person, pretend players only suggest. The person decides.
      const s = seatOf(room.G.seats, b.id), G = room.G;
      if (a && G.seats && s >= 0 && s === seatOf(G.seats, this.me.id) && G.seats[s].giver !== this.me.id && G.id === 'words') { if (a.pick >= 0) a = { tip: a.pick }; else if (a.stop) a = null; }
      if (a && G.id === 'cards' && s === seatOf(G.seats, this.me.id)) a = a.play !== undefined ? { tip: a.play } : null;
      if (a) room.act(b.id, room.tok, a);
    }
  }
}
