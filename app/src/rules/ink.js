// What a drawing is made of, for the rules and the screens. Ten colours, then the rubber. The paper is EDGE by EDGE.
// It travels as small steps: ['l', line, colour, width, x, y, x, y …], ['u'] takes the last thing back, a line or a clear, ['c'] clears.
export const INKS = 11, RUBBER = 10, EDGE = 500;
export function linesOf(ops) {
  const did = [];
  for (const o of ops ?? []) {
    if (!o) continue;
    if (o[0] === 'u') did.pop(); else if (o[0] === 'c') did.push(null);
    else { const [, n, c, w, ...p] = o, last = did.at(-1); last?.n === n ? last.p.push(...p) : did.push({ n, c, w, p }); }
  }
  return did.slice(did.lastIndexOf(null) + 1);
}
// How many things can still be taken back.
export const undos = ops => (ops ?? []).reduce((a, o, i, l) => !o ? a : o[0] === 'u' ? Math.max(0, a - 1) : o[0] === 'c' || o[1] !== l[i - 1]?.[1] ? a + 1 : a, 0);
// A blind drawing: lists from 0 to 100, each with its colour first if it has one.
export const blind = s => (s ?? []).map((l, n) => ({ n, c: l.length % 2 ? l[0] : 0, w: 1, p: (l.length % 2 ? l.slice(1) : l).map(v => v * EDGE / 100) }));
