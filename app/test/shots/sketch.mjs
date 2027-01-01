// Sketch and Guess: choosing, drawing with a real pointer, watching it come, guessing, out loud, in teams, and the night's drawings afterwards.
import { game } from '../help/game.mjs';
import { keyboard, under } from '../help/keyboard.mjs';
import { set } from '../help/room.mjs';

// The artist is me in the first round, then somebody else, so both sides of the paper are seen.
const mine = on => `r => { const ask = r.ask.bind(r); r.ask = (...a) => { const y = ask(...a), l = r.logic, e = l.enter; l.enter = (G, step, env) => { const out = e.call(l, G, step, env); if (step === 'choose') G.art = ${on ? `'me'` : `'c1'`}; return out; }; return y; }; }`;
export const scribble = async (p, lines) => { const b = await p.locator('[data-testid=ink]').first().boundingBox(); for (const l of lines) { await p.mouse.move(b.x + l[0] * b.width, b.y + l[1] * b.height); await p.mouse.down(); for (let i = 2; i < l.length; i += 2) { await p.mouse.move(b.x + l[i] * b.width, b.y + l[i + 1] * b.height, { steps: 6 }); } await p.mouse.up(); } };
const HOUSE = [[.2, .8, .2, .45, .8, .45, .8, .8, .2, .8], [.14, .47, .5, .16, .86, .47], [.44, .8, .44, .6, .56, .6, .56, .8]];

const artist = mode => game('sketch', { rest: 700, crowd: 7, cfg: { rounds: 1, mode, secs: 80 }, before: mine(true), steps: 4, as: 'sketch-art-' + mode, watch: false, play: r => r.step === 'choose' ? { w: 0 } : undefined,
  each: async ({ p, name, ok, snap }) => {
    if (name !== 'sketch') return; await scribble(p, HOUSE); await p.waitForTimeout(400); const n = await p.evaluate(() => gn.session.room.G.ops.length); ok('three lines reached the room in order: ' + n, await p.evaluate(() => { const o = gn.session.room.G.ops; return o.length >= 3 && o.every(Boolean) && new Set(o.map(x => x[1])).size === 3; }));
    const ink = () => p.evaluate(() => { const c = document.querySelector('[data-testid=ink] canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 40) n++; return n; }), full = await ink(); ok('the ink is on the paper: ' + full, full > 400);
    const tap = async re => { await p.waitForTimeout(450); await p.locator(`[aria-label="${re}"]`).first().click(); await p.waitForTimeout(120); }, L = await p.evaluate(() => document.documentElement.lang), T = L === 'ar' ? { undo: 'تراجع', clear: 'امسح الورقة', red: 'أحمر', rub: 'ممحاة' } : { undo: 'Undo', clear: 'Clear the paper', red: 'Red', rub: 'Rubber' };
    await tap(T.undo); const two = await ink(); ok('undo takes one line', two > 100 && two < full); await tap(T.clear); ok('clear takes them all', await ink() === 0); await tap(T.undo); ok('and undo brings them back', Math.abs(await ink() - two) < 30);
    await tap(T.red); await scribble(p, [[.3, .3, .7, .3]]); await tap(T.rub); await scribble(p, [[.5, .2, .5, .4]]); await p.evaluate(() => { const r = gn.session.room; if (r.G.mode === 'solo') for (const id of ['c0', 'c3', 'c5']) r.act(id, r.tok, { g: globalThis.word ?? 'x' }); }); await p.waitForTimeout(500); await snap('sketch-drawing-' + (L === 'ar' ? 'ar' : 'en'));
  } });
const guesser = (mode, more = {}) => game('sketch', { rest: 1100, crowd: 7, cfg: { rounds: 1, mode, secs: 80 }, before: mine(false), steps: 4, as: 'sketch-guess-' + mode, play: () => undefined, mid: { sketch: [
  r => { const G = r.G; G.chat = []; for (const [id, g] of [['c0', 'boat'], ['c2', 'قمر'], ['c3', 'a very small teapot']]) r.act(id, r.tok, { g }); G.right.push('c4'); r.touch(); },
  r => { if (r.G.mode !== 'solo') return false; r.G.close.me = 'umbrela'; r.touch(); }, r => { r.G.h = 2; r.G.open = true; delete r.G.close.me; if (r.G.mode !== 'loud') r.G.right.push('me'); r.touch(); }] }, ...more });
/** With the keyboard open at the smallest size, all of the drawing and what's being typed must be in view. */
const keys = async ({ open, ok, dark, width }) => {
  if (width !== 320) return; const L = dark ? 'ar' : 'en', { p, snap } = await open('?relay=ws://127.0.0.1:1', ...set({ L, me: { id: 'me', name: 'Yara', av: 201 } })); await p.getByText(L === 'ar' ? 'العب وحدك' : 'Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S);
  await p.evaluate(`(${mine(false)})(gn.session.room)`); await p.evaluate(() => { const r = gn.session.room; r.ask('sketch', { rounds: 1 }); for (const x of r.players) r.say(x.id, true); if (!r.players.some(x => x.id === 'c1')) r.join({ id: 'c1', name: 'Karim', av: 204 }); r.say('c1', true); r.begin(); r.tick = () => {}; while (r.step !== 'choose') r.advance(); r.G.art = 'c1'; r.G.w = null; r.act('c1', r.tok, { w: 0 }); for (let i = 0; i < 12; i++) { const a = r.logic.bot(r.G, 'c1', r.env, 1); if (a?.op) r.act('c1', r.tok, a); } });
  await p.waitForTimeout(700); await keyboard(p, 308); await p.locator('input').first().focus(); await p.waitForTimeout(400); const bad = await under(p, 308, 'input, [data-testid=ink]'); ok('keyboard: ' + bad.join(' · '), !bad.length); const b = await p.locator('[data-testid=ink]').boundingBox(); ok('the paper is whole and large enough: ' + Math.round(b.width), b.width > 130); await snap('sketch-keys');
};
export default async o => { await artist('solo')(o); await artist('loud')(o); await guesser('solo')(o); await guesser('teams')(o); await guesser('loud')(o); await keys(o); };
