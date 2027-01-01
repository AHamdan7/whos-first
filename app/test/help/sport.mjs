// The pictures of a sport: waiting, counting down, playing, done and waiting for the others, the best shot again, and watching. Then somebody plays it for real, with a finger, on one phone:
//   export default sport('archery', { best: 101, path: {…}, live: async ({ p, w, h, ok, ready }) => … });
import { game } from './game.mjs';
import { set } from './room.mjs';
/** Opens a sport alone, past the countdown. */
export async function alone(open, id, { L = 'en', cfg = {}, seed = 77 } = {}) {
  const one = await open('?relay=ws://127.0.0.1:1', ...set({ L, me: { id: 'me', name: 'Yara', av: 201 } })), { p } = one; p.setDefaultTimeout(20000); await p.getByText(L === 'ar' ? 'العب وحدك' : 'Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S);
  await p.evaluate(([id, cfg, seed]) => { const r = gn.session.room; r.rnd = (n => () => (n = n * 48271 % 2147483647) / 2147483647)(seed); r.ask(id, cfg); for (const x of r.players) r.say(x.id, true); r.begin(); }, [id, cfg, seed]); await p.waitForFunction(() => globalThis.sport && gn.session.now() > gn.session.S.g.start + 300, null, { timeout: 60000 }); return one;
}
export const sport = (id, { best, path, sc = 30, live, mid = [], ...more }) => { const of = o => game(id, { crowd: 5, steps: 3, rest: 900, seldom: .5, ...more, ...o, play: () => null, each: async ({ p, name }) => { if (name === 'who') await p.evaluate(() => { delete globalThis.sport; }); else if (name === 'play') await p.waitForFunction(() => globalThis.sport); }, mid: { play: [
  r => { const t = gn.session.now(); r.G.start = t - 9000; r.endAt = r.G.end = t + 9e4; r.touch(); }, ...mid,
  new Function('r', `for (const x of r.players) { const i = r.players.indexOf(x), n = 1 + i; if (x.id === 'c2') continue; r.act(x.id, r.tok, x.id === 'c1' ? { end: ${sc} * 6, n: 6, best: ${best} } : x.id === 'me' ? { end: ${sc} * 4, n: 6, best: 1 } : { sc: ${sc} * i, n }); } r.act('c1', r.tok, { path: ${JSON.stringify(path)} }); r.touch();`),
] } }), pics = of({}), large = of({ large: true, watch: false, crowd: 9, as: id + '-large' }); return async o => { await pics(o); await large(o); if (live && o.width === 390 && o.dark) { const { p } = await alone(o.open, id); await live({ p, w: 390, h: 844, ok: o.ok, ready: () => p.waitForFunction(() => sport.world.phase === 'ready') }); } }; };
