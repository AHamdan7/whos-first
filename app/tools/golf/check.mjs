// Plays every hole thousands of ways: can it be done, in how few, how do people do, and is there anywhere a ball can't get away from?
//   node tools/golf/check.mjs [hole] [--quick]
import '../../test/load.mjs';
import { pathToFileURL } from 'node:url';
import { rng } from '../../src/rules/util.js';
const { HOLES, MOST } = await import('../../src/rules/courses/golf.js'), { Green, FULL, inside, within } = await import('../../src/games/golf/green.ts');
export const near = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
/** One stroke from somewhere, at a moment. */
export function stroke(h, x, y, a, p, ms = 0) { let t = ms; const g = new Green(h, () => t); g.place(x, y); g.putt(Math.cos(a) * FULL * p, Math.sin(a) * FULL * p); for (let i = 0; i < 2400 && ['roll', 'pipe'].includes(g.state); i++) { t += 1000 / 120; g.step(1 / 120); } if (!Number.isFinite(g.x) || !inside(h.edge, g.x, g.y)) throw Error(`${h.id}: a ball got out, from ${x}, ${y} at ${a}, ${p}`); return g; }
const POWERS = [.16, .25, .35, .45, .55, .68, .82, 1], spot = (x, y) => Math.round(x / 4) + ',' + Math.round(y / 4);
/** How many strokes it is from everywhere a ball can stop, found backwards from the cup. */
export function map(h, turns = 60) {
  const at = new Map([[spot(...h.tee), h.tee]]), to = new Map(), q = [h.tee]; let wet = 0, tries = 0;
  while (q.length && at.size < 420) { const [x, y] = q.shift(), k = spot(x, y), l = new Set(); for (let i = 0; i < turns; i++) for (const p of POWERS) { const g = stroke(h, x, y, i / turns * 6.2832 + .013, p, (i * 977 + p * 5000) % 9000); tries++; if (g.state === 'in') l.add('in'); else if (g.state === 'wet') wet++; else { const s = spot(g.x, g.y); l.add(s); if (!at.has(s)) { at.set(s, [g.x, g.y]); q.push([g.x, g.y]); } } } to.set(k, l); }
  const best = new Map(); for (let n = 1; n < 9; n++) for (const [k, l] of to) if (!best.has(k) && (l.has('in') || n > 1 && [...l].some(s => (best.get(s) ?? 99) < n))) best.set(k, n); return { at, best, wet: wet / tries, stuck: [...to.keys()].filter(k => !best.has(k)) };
}
/** Somebody plays it. They look at a few ways to hit it, as people do, pick the one that seems best, and then don't hit it quite like that. */
export function person(h, far, seed, { turns, off, hard, late }) {
  const rnd = rng(seed), did = []; let [x, y] = h.tee, n = 0, t = rnd() * 9000; const worth = g => g.state === 'in' ? -1 : g.state === 'wet' ? 9 : far(g.x, g.y);
  while (n < MOST) { let top = null; const from = rnd(); for (let i = 0; i < turns; i++) for (const p of [.25, .4, .6, .85]) { const a = (i + from) / turns * 6.2832, k = p * (.9 + rnd() * .2), when = t + (h.gate ? 1000 + rnd() * 3500 : 0), g = stroke(h, x, y, a, k, when), w = worth(g); if (!top || w < top.w) top = { w, a, k, when }; } const way = [top.a + near(rnd) * off, Math.min(1, Math.max(.08, top.k * (1 + near(rnd) * hard))), top.when + near(rnd) * late], g = stroke(h, x, y, ...way); did.push(way); n++; t += 6000; if (g.state === 'in') return Object.assign([n], { did }); if (g.state === 'wet') n++; else { x = g.x; y = g.y; } } return [MOST];
}
/** How far it is to the cup from anywhere, going round the walls and not through them. */
export function ways(h) { const S = 2, d = new Map(), key = (i, j) => i * 100 + j, ok = (x, y) => inside(h.edge, x, y) && !(h.walls ?? []).some(w => inside(w, x, y)) && !within(h.water, x, y); const c = [Math.round(h.cup[0] / S), Math.round(h.cup[1] / S)], q = [c]; d.set(key(...c), 0); if (h.pipe) q.pipe = 1; while (q.length) { q.sort((a, b) => d.get(key(...a)) - d.get(key(...b))); const [i, j] = q.shift(), v = d.get(key(i, j)); const go = (a, b, more) => { const k = key(a, b); if (ok(a * S, b * S) && (d.get(k) ?? 1e9) > v + more) { d.set(k, v + more); q.push([a, b]); } }; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) go(i + a, j + b, Math.hypot(a, b) * S * (within(h.sand, (i + a) * S, (j + b) * S) ? 2 : 1)); if (h.pipe && Math.hypot(i * S - h.pipe.out[0], j * S - h.pipe.out[1]) < 2.5) go(Math.round(h.pipe.in[0] / S), Math.round(h.pipe.in[1] / S), 1); } return (x, y) => { let v = 1e9; for (const a of [0, 1]) for (const b of [0, 1]) v = Math.min(v, d.get(key(Math.floor(x / S) + a, Math.floor(y / S) + b)) ?? 1e9); return v === 1e9 ? 200 : v; }; }
/** Strokes that finish each hole at par or better, kept in ways.json so the tests can play them in no time. `node tools/golf/check.mjs --ways` */
if (process.argv.includes('--ways')) { const out = {}; for (const h of HOLES) { const far = ways(h); for (let s = 1; s < 60 && !out[h.id]; s++) { const r = person(h, far, s, { turns: 60, off: .018, hard: .06, late: 90 }); if (r.did && r[0] <= h.par) out[h.id] = r.did; } if (!out[h.id]) throw Error('no way found for ' + h.id); } (await import('node:fs')).writeFileSync(new URL('./ways.json', import.meta.url), JSON.stringify(out) + '\n'); console.log(Object.entries(out).map(([k, v]) => k + ' ' + v.length).join(', ')); process.exit(0); }
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const only = process.argv[2]?.startsWith('--') ? null : process.argv[2], n = process.argv.includes('--quick') ? 12 : 40; let bad = 0;
  for (const h of HOLES) {
    if (only && h.id !== only) continue; const t0 = Date.now(), m = map(h, process.argv.includes('--quick') ? 36 : 60), best = m.best.get(spot(...h.tee)), far = ways(h), mean = o => { const l = Array.from({ length: n }, (_, i) => person(h, far, i + 1, o)[0]); return [l.reduce((a, b) => a + b, 0) / n, l.filter(x => x === 1).length, l.filter(x => x >= MOST).length]; }, a = mean({ turns: 24, off: .07, hard: .16, late: 260 }), b = mean({ turns: 60, off: .018, hard: .06, late: 90 });
    const ok = best && best <= h.par && !m.stuck.length; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', h.id.padEnd(8), `par ${h.par} · best ${best} · careful ${b[0].toFixed(1)} (${b[1]} in one) · beginner ${a[0].toFixed(1)} (${a[1]} in one, ${a[2]} gave up) of ${n} · in the water ${(m.wet * 100).toFixed(0)}% · ${m.at.size} places to stop, stuck: ${m.stuck.join(' ') || 'none'} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  process.exit(bad ? 1 : 0);
}
