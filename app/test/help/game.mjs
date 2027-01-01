// Draws every step of a game, for someone playing and someone watching, in both languages, and looks for what goes wrong most: no line saying
// what to do, text cut off, things outside the screen or too small to tap. Use it from test/shots/<game>.mjs:
//   export default game('count', { crowd: 5, cfg: {}, play: (room, me) => … });
import { set } from './room.mjs';

/** What's wrong with the screen as it is now. `small`: names of things that may be under 44, with the reason in the set. `cut`: text that may end in "…". */
export const faults = (p, { small = [], cut = [], off = [] } = {}) => p.evaluate(({ small, cut, off }) => {
  const out = [], names = gn.session.S.players.map(x => x.name), seen = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.opacity !== '0'; };
  const now = [...document.querySelectorAll('[data-testid=now]')].filter(seen); if (now.length !== 1) out.push(`${now.length} lines say what to do`); else if (now[0].getBoundingClientRect().top > 190) out.push('the line is too low');
  for (const e of document.querySelectorAll('button,a,[role=button],[role=link],[role=radio],[role=switch],[role=checkbox],[role=tab],input,textarea')) {
    if (!seen(e)) continue; const r = e.getBoundingClientRect(), n = (e.getAttribute('aria-label') ?? e.textContent ?? '').slice(0, 40); let box = e.parentElement; while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY + getComputedStyle(box).overflowX)) box = box.parentElement;
    if ((r.width < 43.5 || r.height < 43.5) && !small.some(x => n.includes(x)) && e.tagName !== 'INPUT') out.push(`${n} is ${Math.round(r.width)} by ${Math.round(r.height)}`);
    if (!box && (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1 || r.left < -1) && !off.some(x => n.includes(x))) out.push(`${n} is off the screen`);
  }
  for (const e of document.querySelectorAll('#root *')) {
    if (e.children.length && ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const t = e.textContent.trim(); if (!t || !seen(e) || names.some(n => t.includes(n)) || cut.some(x => t.includes(x))) continue;
    const c = getComputedStyle(e); if ((c.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 4) || (c.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1)) out.push(`“${t.slice(0, 40)}” is cut off`);
  }
  if (document.documentElement.scrollWidth > innerWidth) out.push('wider than the screen');
  return [...new Set(out)];
}, { small, cut, off });

/** `crowd`: how many others. `cfg`: its settings. `before(room)`: what it needs first. `steps`: how many steps to go through at most.
 *  `large`: with the largest text, on the small phones only; give it a name of its own with `as`.
 *  `kind(room)`: a few letters more for the name of a step, when a game has several sorts of round: each is then looked at.
 *  `play`: what this person does at each step, or null for what a pretend player would. `rest`: also waits this long, for movement to end. `each({ p, step, snap, ok })`: more to look at. */
export const game = (id, { crowd = 5, cfg = {}, before, steps = 14, play, rest = 500, small, cut, off, each, watch = true, me = { id: 'me', name: 'Yara', av: 201 }, mid = {}, skip = [], kind = () => '', large = false, as = id } = {}) => async function ({ open, ok, dark, width }) {
  if (large && width !== 320) return;
  await Promise.all((watch ? ['player', 'watcher'] : ['player']).map(async role => {
    const L0 = dark === (width > 350) ? 'en' : 'ar', { p, snap } = await open('?relay=ws://127.0.0.1:1', ...set({ L: L0, me, large })), done = new Map(); p.setDefaultTimeout(8000); if (role === 'watcher' && width === 390) await p.setViewportSize({ width: 390, height: 664 });       // as tall as it is in a phone's browser, with its bars showing
    await p.getByText(L0 === 'ar' ? 'العب وحدك' : 'Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S);
    // A room that stands still: the pretend players answer when they're told to, and a step lasts until it's been looked at.
    await p.evaluate(`(async () => { const s = gn.session, r = s.room; while (s.bots.length) r.remove(s.bots.pop().id); r.gone = {}; const A = ['Karim', 'سلمى', 'Abdulrahman Aziz', 'Farah', 'زياد', 'Lina', 'Omar', 'Noor', 'Sami', 'Huda', 'Rami', 'Dana', 'Tala', 'Jad'];
      for (let i = 0; i < ${crowd}; i++) r.join({ id: 'c' + i, name: A[i], av: 200 + (i + 2) % 6 }); r.on.forEach(id => r.seen[id] = 1e15); r.tick = () => {}; r.rnd = (n => () => (n = n * 48271 % 2147483647) / 2147483647)(77); await (${before ?? (() => {})})(r); r.ask(${JSON.stringify(id)}, ${JSON.stringify(cfg)}); })()`);
    const look = async (name, more) => {
      for (const L of [L0, L0 === 'en' ? 'ar' : 'en']) { await p.evaluate(l => gn.lang(l), L); await p.waitForTimeout(L === L0 ? rest : 160); const bad = await faults(p, { small, cut, off }); ok(`${role} ${name} ${L}: ${bad.join(' · ')}`, !bad.length); await p.screenshot({ path: `test/shots/out/${as}-${role}-${name}-${L}-${width}-${dark ? 'dark' : 'light'}.png` }); }
      await p.evaluate(l => gn.lang(l), L0); await each?.({ p, role, name, ok, snap, ...more });
    };
    await look('who'); await p.evaluate(role => { const r = gn.session.room; for (const x of r.players) r.say(x.id, x.id !== 'me' || role === 'player'); r.begin(); }, role);
    for (let n = 0; n < steps; n++) {
      const at = await p.evaluate(() => gn.session.room.phase === 'game' ? gn.session.room.step : ''); if (!at) break; const key = at + await p.evaluate(`(${kind})(gn.session.room)`), k = (done.get(key) ?? 0) + 1; done.set(key, k);
      if (k === 1 && !skip.includes(at)) {
        await look(key);
        if (role === 'player') { const did = await p.evaluate(`(() => { const r = gn.session.room, was = r.tok, a = (${play ?? (() => undefined)})(r, 'me') ?? r.logic.bot?.(r.G, 'me', r.env, 9); if (!a || r.step === 'intro' && !a.ok) { if (r.step === 'intro') return r.act('me', r.tok, { ok: 1 }); return false; } const early = r.early; r.early = () => {}; const y = r.act('me', r.tok, a); r.early = early; return y && r.tok === was; })()`); if (did) await look(key + '-after'); }
        for (const f of [].concat(mid[at] ?? [])) { if (await p.evaluate(`(${f})(gn.session.room, 'me')`) !== false) await look(key + '-mid'); }
      }
      // The others answer, and it moves on.
      await p.evaluate(at => { const r = gn.session.room, early = r.early; r.early = () => {}; for (const x of r.players) for (let i = 0; i < 9 && r.phase === 'game' && r.step === at && x.id !== 'me' && !r.got.includes(x.id) && !r.G.sit.includes(x.id); i++) { const a = at === 'intro' ? { ok: 1 } : r.logic.bot?.(r.G, x.id, r.env, i + 1); if (a) r.act(x.id, r.tok, a); else break; } r.early = early; if (r.phase === 'game' && r.step === at) r.advance(); }, at);
      await p.waitForTimeout(60);
    }
    if (role === 'player') { await p.evaluate(() => { const r = gn.session.room; if (r.phase === 'game') r.finishGame(); }); await look('results'); }
    ok(`${role} saw ${done.size} steps: ${[...done.keys()].join(', ')}`, done.size > 0);
  }));
};
