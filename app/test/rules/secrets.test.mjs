// What everyone is sent never depends on a secret. Each game is played by pretend people; at every step each secret in the master's copy is changed, one at a time,
// and what goes out to everyone has to stay exactly the same. (Photos, hands and words to act go to one phone each: test/sim.)
import assert from 'node:assert/strict';
import test from 'node:test';
import { GAMES } from '../../src/rules/games.js';
import { Room } from '../../src/rules/room.js';
import { CHARADES } from '../../src/rules/content/charades.js';
// `#` is any number, `who` a person, `now` the question on the table.
const ANSWER = ['c', 'list.now', 'list.other', 'pick'], HAND = ['hands', 'deck', 'dare.had'], SECRET = {
  quiz: { ask: ANSWER }, proverb: { ask: ANSWER }, family: { read: [...ANSWER, 'o'], ask: ANSWER }, forecast: { ask: ['pick', 'n', 'list'] }, blink: { look: ['asks', 'q', 'o', 'c'], ask: ['c', 'scene', 'pick'] }, count: { ask: ['pick', 'nums', 'total'] }, odd: { hold: ['hits'] },
  baby: { ask: ['list.now.id', 'list.other', 'c', 'pick'] }, letters: { write: ['ans'], hold: ['ans'] }, draw: { draw: ['art', 'list.other'], hold: ['art'], vote: ['vote', 'votes'] }, sketch: { choose: ['opts', 'word'], sketch: ['opts', 'word'] }, buzz: { open: ['q', 'list', 'host', 'line'], answer: ['q.#.e', 'list'] },
  charades: { ready: ['w', 'last'], act: ['w', 'done.#.w'] }, forehead: { go: ['w', 'done.#.w'] }, cards: { deal: HAND, turn: HAND }, cards9: { tables: ['t0.hands', 't0.deck', 't1.hands', 't1.deck'], final: ['t2.deck'] }, words: { clue: ['key'], guess: ['key'] },
};
const QUIZ = [{ q: 'One?', o: ['a1', 'b1', 'c1'] }, { q: 'Two', k: 'tf', a: 1 }, { q: 'Three', k: 'num', a: 43, note: 'nn' }, { q: 'V', k: 'vote', o: ['x', 'y'] }, { q: 'W', k: 'vote', who: 1 }], copy = x => JSON.parse(JSON.stringify(x));
const leaves = (o, at = [], out = []) => { if (o && typeof o === 'object') for (const k in o) leaves(o[k], [...at, k], out); else if (o !== null) out.push(at); return out; };
for (const [id, steps] of Object.entries(SECRET)) test(id + ' keeps its secrets', () => {
  const tried = {}; for (let go = 0; go < 8 && Object.keys(steps).some(s => !tried[s]); go++) play(id, steps, tried);
  // Every one of these moments was really played
  for (const s in steps) assert.ok(Object.keys(tried[s] ?? {}).length, `${id} never came to ${s}, or has none of ${steps[s]}`);
});
function play(id, steps, tried) {
  let t = 1e9; const r = new Room({ hostId: 'p0', now: () => t }), ids = Array.from({ length: id === 'cards9' ? 10 : 6 }, (_, i) => 'p' + i), g = id.replace('9', '');
  ids.forEach(x => r.join({ id: x, name: 'N' + x, av: 200 })); r.setQuiz({ name: 'Z', t: 1, secs: 20, list: QUIZ }, null); for (const x of ids) r.setBaby(x, { p: '0123456789abcde' + x[1], pk: 'A'.repeat(21) + x[1] + '==' });
  r.start(g, { bots: 0 }); const done = new Set();
  for (let n = 0; n < 5000 && r.phase === 'game'; n++) {
    t += 250; ids.forEach(x => r.hear(x)); r.tick(); if (!r.G || r.G.step === 'intro') continue;
    for (const x of ids) if (r.G && !r.got.includes(x) && Math.random() < .12) { const a = GAMES[g].bot?.(r.G, x, r.env, n); if (a) r.act(x, r.tok, a); } if (!r.G) break;
    const hide = steps[r.G.step], k = r.tok + r.got.length + '.' + leaves(r.G).length; if (!hide || done.has(k)) continue; done.add(k);
    const env = { ...r.env, rnd: () => .5 }, sent = G => JSON.stringify(GAMES[g].view(G, env)), was = sent(copy(r.G)), open = r.G.open;
    for (const at of leaves(r.G)) {
      const name = at.map(q => /^\d+$/.test(q) ? '#' : /^p\d+$/.test(q) ? 'who' : q).join('.').replace(/^list\.#/, +at[1] === r.G.round - 1 ? 'list.now' : 'list.other'), own = hide.find(h => name === h || name.startsWith(h + '.') || h === 'list' && name.startsWith('list.')); if (!own || /^t\d$/.test(at[0]) && r.G[at[0]].step === 'over' || own === 'key' && open[at[1]] !== null) continue;
      const G = copy(r.G); let o = G; for (const q of at.slice(0, -1)) o = o[q]; const v = o[at.at(-1)]; if (own === 'key') { const j = Object.keys(G.key).find(j => open[j] === null && G.key[j] !== v); if (!j) continue; [o[at.at(-1)], G.key[j]] = [G.key[j], v]; } else if (g === 'charades' && typeof v === 'number') o[at.at(-1)] = CHARADES.findIndex((w, i) => i !== v && w[2] === CHARADES[v]?.[2]);       // everyone may know what kind of word it is
      else o[at.at(-1)] = typeof v === 'number' ? v + 1 : typeof v === 'string' ? v + 'Z' : !v; (tried[r.G.step] ??= {})[own] = 1;
      let now = was; try { now = sent(G); } catch { /* it can't be shown at all */ } assert.equal(now, was, `${id}, ${r.G.step}: everyone is sent something that depends on ${name}`);
    }
  }
}
