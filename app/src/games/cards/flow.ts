import { useEffect, useReducer, useRef } from 'react';
import type { GameState } from '../../net/types';
import { feel } from '../../ui';
import { rest, type Mark, type Place, type Spot, type Tile } from '../../ui/table';

export type Card = { i: number; c: number; v: number | string };
const FACE: Record<string, string> = { nap: 'skip', turn: 'rev', two: '+2', any: 'any', four: '+4' };
/** A card as the table draws it. `lead`: for a card of any colour, the one that was chosen. */
export const tile = (x: Card, lead?: number): Tile => ({ id: x.i, sign: x.c as Tile['sign'], v: FACE[x.v] ?? String(x.v), lead: x.c === 4 ? lead : undefined });
/** A card in the air. Without `card` it's seen from the back; `up` is already face up when it leaves. */
export type Flight = { id: string; seat: number; to: Spot; from: Spot; delay: number; ms: number; card?: Tile; up?: boolean; /** When it should have landed. */ by: number };
type Was = { no: number; round: number; step: string; top: number; count: number[]; called: boolean[]; told: string };
const PLAY = 320, EACH = 90, no = (tok: string) => +tok.split('.')[2];
export const DEAL = (seats: number, size: number) => Math.min(EACH, 2200 / Math.max(1, seats * size));
const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';

/** Turns what has changed since the last message into things that travel. `order` is the seat at each place, mine first. A phone that missed something goes straight to how it is now. */
export function useFlow(g: GameState, p: Place | null, order: number[], watch: boolean, now: () => number, say: { slow: string; caught: string; bluff: string; fair: string; last: string; skip: string; rev: string; take(n: number): string }) {
  const [, draw] = useReducer((n: number) => n + 1, 0), f = useRef({ air: [] as Flight[], heap: [] as Tile[], marks: [] as Mark[], was: null as Was | null, g: null as GameState | null, sent: null as { id: number } | null, wait: 0, gap: EACH, deal: false, n: 0 }).current;
  const spot = (seat: number) => order.indexOf(seat), id = () => `${g.round}.${++f.n}`, plus = (n: number) => `\u2066+${n}\u2069`;
  const fly = (x: Omit<Flight, 'id' | 'by'>) => { f.air.push({ ...x, id: id(), by: Date.now() + x.delay + x.ms }); };
  const mark = (seat: number, delay: number, m: Partial<Mark>) => { if (!watch && spot(seat) === 0 && m.tone === 'bad') setTimeout(() => feel('bad'), delay); f.marks.push({ id: id(), seat, delay, ...m }); };

  if (p && f.g !== g) {
    const was = f.was, me: Was = { no: no(g.tok), round: g.round, step: g.step, top: g.top.i, count: g.count, called: g.called, told: JSON.stringify(g.last) ?? '' }, n = g.seats!.length, last = g.last, top = tile(g.top, g.col < 4 ? g.col : undefined);
    f.g = g; f.was = me;
    // Cards going from the middle to someone. Mine are drawn by the hand itself, because it knows what they are.
    const end = (i: number, have: number): Spot => i ? p.fan(i, 5)[Math.min(4, Math.max(0, have))] : p.cards(Math.max(1, have + 1)).spots[Math.max(0, have)];
    const take = (seat: number, many: number, from: number) => { const i = spot(seat); if (i > 0 || i === 0 && watch) for (let j = 0; j < Math.min(many, 12); j++) fly({ seat, from: p.deck, to: end(i, g.count[seat] - many + j), delay: from + j * EACH, ms: 340 }); };
    const begins = g.step === 'deal' && (!was || was.round !== g.round || was.step !== 'deal'), deal = begins && !hidden() && g.dur - (g.end - now()) < 1000;
    if (!begins && g.step !== 'deal') Object.assign(f, { deal: false, wait: 0, gap: EACH });
    if (deal) {
      // Round the table, a card each, then one face up in the middle.
      const size = Math.max(1, Math.min(...g.count)), gap = DEAL(n, size); Object.assign(f, { air: [], heap: [], marks: [], sent: null, deal: true, wait: 120, gap: gap * n });
      for (let r = 0; r < size; r++) for (let k = 0; k < n; k++) if (k || watch) fly({ seat: order[k], from: p.deck, to: k ? end(k, r) : p.cards(size).spots[r], delay: 120 + (r * n + k) * gap, ms: 340 });
      const t = 320 + size * n * gap; fly({ seat: -1, card: top, from: p.deck, to: rest(p, top.id), delay: t, ms: PLAY });
      if (last?.hit) { take(last.hit[0], last.hit[1], t + PLAY); mark(last.hit[0], t + PLAY, { text: say.take(last.hit[1]), tone: 'bad' }); } else if (last?.skip !== undefined) mark(last.skip, t + PLAY, { icon: 'skip', text: say.skip, tone: 'bad' });
    } else if (begins || !was || hidden() || me.no - was.no > 2 || me.no < was.no || was.round !== g.round || was.count.length !== n) Object.assign(f, { air: [], heap: [top], marks: [], sent: null });
    else {
      const put = was.top !== g.top.i, told = me.told !== was.told, played = told && last?.k === 'play' ? last.s : -1; let t = 0;
      if (put) {
        t = PLAY - 20; if (f.sent?.id === g.top.i) f.sent = null;
        else { const i = spot(last?.s ?? -1), fan = i > 0 ? p.fan(i, 5) : null; fly({ seat: -1, card: top, from: fan ? fan[2] : i === 0 ? { x: p.cx, y: p.handY, turn: 0, scale: p.hand } : p.deck, to: rest(p, top.id), delay: 0, ms: PLAY, up: i === 0 && !watch }); }
      }
      g.count.forEach((c: number, s: number) => { const more = c - was.count[s] + (s === played ? 1 : 0); if (more > 0) take(s, more, t); });
      if (told && last) {
        if (last.hit) mark(last.hit[0], t, { text: say.take(last.hit[1]), tone: 'bad' }); else if (last.skip !== undefined) mark(last.skip, t, { icon: 'skip', text: say.skip, tone: 'bad' }); else if (last.k === 'play' && g.pend && g.step === 'turn') mark(g.turn, t, { text: plus(g.pend), tone: 'bad' });
        if (last.k === 'caught' || last.k === 'bluff') mark(last.s, 0, { text: `${say[last.k as 'caught']} ${plus(last.n)}`, tone: 'bad' }); if (last.k === 'honest') mark(last.s, 0, { text: `${say.fair} ${plus(last.n)}`, tone: 'bad' }); if (last.k === 'slow') mark(last.s, 0, { text: say.slow });
      }
      if (put && played >= 0 && g.top.v === 'turn' && n > 2) mark(played, t, { icon: 'again', text: say.rev });
      (g.called as boolean[]).forEach((y, s) => { if (y && !was.called[s]) mark(s, t, { text: say.last }); });
      f.wait = t;
    }
  }
  // Nothing on its way: what's on the pile is what the master says.
  if (p && !f.sent && !f.air.some(x => x.card)) { const l = f.heap.at(-1), lead = g.col < 4 ? g.col : undefined; if (l?.id !== g.top.i) f.heap = [...f.heap.filter(x => x.id !== g.top.i).slice(-4), tile(g.top, lead)]; else if (l!.sign === 4 && l!.lead !== lead) f.heap = [...f.heap.slice(0, -1), tile(g.top, lead)]; }

  const land = (id: string) => { const x = f.air.find(x => x.id === id); if (!x) return; f.air = f.air.filter(y => y !== x); if (x.card) f.heap = [...f.heap.filter(y => y.id !== x.card!.id), x.card].slice(-5); draw(); };
  const gone = (id: string) => { f.marks = f.marks.filter(m => m.id !== id); draw(); };
  /** My own card leaves at once; the master's answer comes after. If it never does, the card comes back. */
  const send = (x: Card, from: Spot, lead?: number) => { if (!p) return; f.sent = { id: x.i }; fly({ seat: -1, card: tile(x, lead), from, to: rest(p, x.i), delay: 0, ms: PLAY, up: true }); feel('deal'); draw(); const mine = f.sent; setTimeout(() => { if (f.sent === mine) { f.sent = null; f.heap = f.heap.filter(y => y.id !== x.i); f.air = f.air.filter(y => y.card?.id !== x.i); draw(); } }, 4000); };
  // A browser that was asleep may never say that something landed.
  const end = f.air.reduce((m, x) => Math.max(m, x.by), 0); useEffect(() => { if (!end) return; const w = setTimeout(() => { for (const x of [...f.air]) if (x.by <= Date.now() - 400) land(x.id); }, Math.max(0, end - Date.now()) + 600); return () => clearTimeout(w); }, [end]);
  return { air: f.air, heap: f.heap, marks: f.marks, sent: f.sent?.id ?? null, wait: f.wait, gap: f.gap, deal: f.deal, land, gone, send, /** Cards this seat has for now, without those still on their way. */ shown: (s: number) => Math.max(0, g.count[s] - f.air.filter(x => x.seat === s).length) };
}
