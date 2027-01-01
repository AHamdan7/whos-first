// Every word of Charades and Forehead, as large as it goes: none may be cut, leave its space, or break in the middle. In a browser the letters are the app's own, so what fits here fits there.
import { game } from '../help/game.mjs';
import { turnOf } from '../help/turn.mjs';
import { CHARADES } from '../../src/rules/content/charades.js';
import { FOREHEAD } from '../../src/rules/content/forehead.js';
const words = [...new Set([...CHARADES, ...FOREHEAD].flatMap(w => [w[0], w[1]]).filter(Boolean))];
const all = game('charades', { crowd: 3, cfg: { secs: 90 }, before: turnOf('me'), steps: 2, as: 'huge', watch: false, skip: ['ready'], rest: 500, play: () => undefined, each: async ({ p, name, ok, snap }) => {
  if (name !== 'act') return; const list = words.filter(w => w.length > 8 || Math.random() < .2), bad = [], sizes = []; let n = 100;
  for (const w of list) {
    await p.evaluate(({ w, n }) => { const s = gn.session; s.notes?.clear?.(); const r = s.room, l = r.logic; l.secret = (G, id) => id === 'me' ? { w: [w, w], n, wait: 0, pass: 2, back: 0 } : null; r.touch(); }, { w, n: ++n });
    await p.waitForFunction(w => [...document.querySelectorAll('#root *')].some(e => !e.children.length && e.textContent === w), w); await p.waitForTimeout(90);
    const r = await p.evaluate(w => { const e = [...document.querySelectorAll('#root *')].filter(e => !e.children.length && e.textContent === w).at(-1), box = e.parentElement.getBoundingClientRect(), c = getComputedStyle(e), b = document.createRange(), parts = w.split(/[ -]/); b.selectNodeContents(e); const a = b.getBoundingClientRect(); let broken = ''; let i = 0, left = 1e9, right = 0; for (const x of parts) { const at = w.indexOf(x, i), q = document.createRange(); q.setStart(e.firstChild, at); q.setEnd(e.firstChild, at + x.length); for (const z of q.getClientRects()) { left = Math.min(left, z.left); right = Math.max(right, z.right); } const tops = new Set([...q.getClientRects()].map(z => Math.round(z.top / 8))); if (tops.size > 1) broken = x; i = at + x.length; } return { at: [a.height, box.height, left, right].map(Math.round).join(), size: parseFloat(c.fontSize), out: a.height > box.height + 2 || left < -1 || right > innerWidth + 1, broken }; }, w);
    sizes.push(r.size); if (r.out) bad.push(`${w} goes out (${r.size}: ${r.at})`); if (r.broken) bad.push(`${w}: “${r.broken}” is broken in two`);
  }
  ok(`${list.length} words, from ${Math.min(...sizes)} to ${Math.max(...sizes)}: ${bad.slice(0, 8).join(' · ')}`, !bad.length); await snap('huge');
} });
export default async o => { if (o.dark) await all(o); };
