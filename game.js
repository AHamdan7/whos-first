// The rules of the game. No network and no screen in here, so it can be tested on its own.
// Only the phone running the game (the "host") changes this state; everyone else receives copies.
export const MAX = 10;
export const uid = () => Math.random().toString(36).slice(2, 10);

export function newGame(id) {
  return { epoch: 1, seq: 0, hostId: id, clk: uid(), round: 1, heat: 0, phase: 'open', openAt: 0,
    only: null, queue: [], out: [], players: [], secs: 0, ansAt: 0, winner: null };
}

export function join(s, { id, name, snd }) {
  let p = s.players.find(p => p.id === id);
  if (!p) {
    if (s.players.length >= MAX) return false;
    const used = s.players.map(p => p.col);
    let col = 0; while (used.includes(col)) col++;
    p = { id, col, pts: 0, on: true }; s.players.push(p);
  }
  p.name = name; p.snd = snd; p.on = true;
  return true;
}

export function removePlayer(s, id, now) {
  const was = current(s)?.id;
  s.players = s.players.filter(p => p.id !== id);
  s.queue = s.queue.filter(q => q.id !== id);
  s.out = s.out.filter(o => o !== id);
  if (s.only) { s.only = s.only.filter(o => o !== id); if (!s.only.length) s.only = null; }
  if (s.phase === 'answer' && was === id) advance(s, now);
}

// Tie-break taps (a later heat) go ahead of what is left of the earlier queue.
const sort = s => s.queue.sort((a, b) => b.heat - a.heat || a.t - b.t);

export function buzz(s, { id, round, heat, t, err }, now) {
  if (round !== s.round || heat !== s.heat || s.phase === 'done') return false;
  if (!s.players.some(p => p.id === id)) return false;
  if (s.out.includes(id) || s.queue.some(q => q.id === id)) return false;
  if (s.only && !s.only.includes(id)) return false;
  // A tap can't come from the future or from before the buzzers opened.
  t = Math.min(now, Math.max(s.openAt, t));
  s.queue.push({ id, t, err: Math.max(0, Math.min(500, err)), heat });
  sort(s);
  if (s.phase === 'open') s.phase = 'checking';
  return true;
}

// Called shortly after the first tap, once slower connections have had time to deliver theirs.
export function settle(s, now) {
  if (s.phase === 'checking') { s.phase = 'answer'; s.ansAt = now; }
}

const waiting = s => s.queue.filter(q => !s.out.includes(q.id));
export const current = s => s.phase === 'answer' ? waiting(s)[0] ?? null : null;

// How close two taps must be before the clocks can't honestly separate them (ms).
export const margin = (a, b) => Math.max(15, Math.min(120, a.err + b.err));

export function tied(s) {
  const c = current(s);
  if (!c) return [];
  const ids = waiting(s).filter(q => q.heat === c.heat && q.t - c.t <= margin(c, q)).map(q => q.id);
  return ids.length > 1 ? ids : [];
}

function advance(s, now) {
  s.only = null;
  if (waiting(s).length) { s.phase = 'answer'; s.ansAt = now; }
  else if (s.players.length && s.players.every(p => s.out.includes(p.id))) s.phase = 'done';
  else { s.phase = 'open'; s.openAt = now; }
}

export function judge(s, right, now) {
  const c = current(s);
  if (!c) return;
  if (right) {
    s.winner = c.id; s.phase = 'done'; s.only = null;
    s.players.find(p => p.id === c.id).pts++;
  } else { s.out.push(c.id); advance(s, now); }
}

export function tiebreak(s, openAt) {
  const ids = tied(s);
  if (!ids.length) return;
  s.queue = s.queue.filter(q => !ids.includes(q.id));
  s.only = ids; s.heat++; s.phase = 'open'; s.openAt = openAt;
}

export function next(s, now) {
  Object.assign(s, { round: s.round + 1, heat: 0, phase: 'open', openAt: now, only: null, queue: [], out: [], winner: null });
}

// Is `x` a newer copy of the game than `s`?
export function newer(x, s) {
  if (!s) return true;
  if (x.epoch !== s.epoch) return x.epoch > s.epoch;
  if (x.hostId !== s.hostId) return x.hostId > s.hostId;
  return x.seq >= s.seq;
}

// States arrive over a public relay, so force every field to the type we expect.
const num = (v, d = 0) => Number.isFinite(v) ? v : d;
const str = (v, n) => String(v ?? '').slice(0, n);
const ids = v => Array.isArray(v) ? v.slice(0, MAX).map(x => str(x, 12)) : [];
export const cleanPlayer = p => ({ id: str(p?.id, 12), name: str(p?.name, 14).trim() || 'Player', snd: Math.abs(num(p?.snd) | 0) % 10 });
export function cleanState(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.players) || !Array.isArray(x.queue)) return null;
  return {
    epoch: num(x.epoch), seq: num(x.seq), hostId: str(x.hostId, 12), clk: str(x.clk, 12), round: num(x.round), heat: num(x.heat),
    phase: ['open', 'checking', 'answer', 'done'].includes(x.phase) ? x.phase : 'open', openAt: num(x.openAt),
    only: x.only ? ids(x.only) : null, out: ids(x.out), secs: num(x.secs), ansAt: num(x.ansAt), winner: x.winner ? str(x.winner, 12) : null,
    queue: x.queue.slice(0, MAX).map(q => ({ id: str(q?.id, 12), t: num(q?.t), err: num(q?.err), heat: num(q?.heat) })),
    players: x.players.slice(0, MAX).map(p => ({ ...cleanPlayer(p), col: Math.abs(num(p?.col) | 0) % MAX, pts: num(p?.pts) | 0, on: !!p?.on })),
  };
}
