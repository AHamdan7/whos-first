// For picture sets that need a room: real pages on a private relay. `open` and `snap` come from tools/shots.mjs.
import { FRIENDS } from '../../tools/lib.mjs';
import { relay } from '../sim/relay.mjs';
const IN = FRIENDS ? 'gnf-' : 'gn2-';
/** Runs before the page: a language, the largest text, and who this phone belongs to. */
export const set = ({ L = 'en', large = 0, me = null, more = {} } = {}) => [s => {
  localStorage.setItem(s.IN + 'lang', JSON.stringify(s.L)); if (s.me && !localStorage.getItem(s.IN + 'me')) localStorage.setItem(s.IN + 'me', JSON.stringify(s.me)); for (const k in s.more) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s.more[k]));
  if (s.large) document.addEventListener('readystatechange', () => { document.documentElement.style.fontSize = '24px'; }, { once: true });
}, { L, large, me, more, IN }];
export const NAMES = ['Karim', 'Yara', 'سلمى', 'Abdulrahman Aziz', 'Farah', 'Omar', 'Noor', 'زياد', 'Lina', 'Sami', 'Huda', 'Rami', 'Dana', 'Tala', 'Jad'];
/** Counts the taps a person makes from now on: `await taps(p)` starts, `await tapped(p)` says how many. */
export const taps = p => p.evaluate(() => { globalThis.taps = 0; globalThis.tapping ??= addEventListener('click', e => { if (e.isTrusted) globalThis.taps++; }, true) ?? 1; }), tapped = p => p.evaluate(() => globalThis.taps);
export const btn = (p, name) => p.getByRole('button', { name, exact: true }), sees = (p, text, o) => p.getByText(text, { exact: true }).first().waitFor(o), gone = (p, text) => p.getByText(text, { exact: true }).first().waitFor({ state: 'detached' });
/** From the first page of a phone with no groups: an evening with a code only. */
export const tonight = async (p, L) => { await p.getByText(L === 'ar' ? 'استضف ليلة ألعاب' : 'Host a night', { exact: true }).click(); await p.getByRole('button', { name: L === 'ar' ? /^الليلة فقط/ : /^Just tonight/ }).click(); };
export async function room(open) {
  const r = await relay(); let n = 0; const R = {
    relay: r, at: (rest = '') => `?relay=${r.url}${rest}`, hash: l => l.slice(l.indexOf('#')),
    /** A page that hasn't done anything yet. */
    page: async (rest = '', o) => { const x = await open(R.at(rest), ...set(o), { fresh: o?.fresh }); x.p.setDefaultTimeout(9000); return x; },
    who: (name, av) => ({ id: 'w' + String(++n).padStart(3, '0'), name, av: av ?? 200 + (n - 1) % 6 }),
    /** A master with a room open, through the buttons. */
    async host(name = 'Karim', o = {}) { const x = await R.page('', { ...o, me: R.who(name) }); await tonight(x.p, o.L); await x.p.waitForFunction(() => globalThis.gn?.session.S); x.link = await x.p.evaluate(() => gn.session.link); x.code = await x.p.evaluate(() => gn.session.code); R.master = x; return x; },
    /** Someone who comes by link, with one tap. */
    async join(name, o = {}) { const x = await R.page(R.hash(R.master.link), { ...o, me: R.who(name) }); await x.p.getByRole('button', { name: o.L === 'ar' ? 'انضم' : 'Join', exact: true }).click(); await x.p.waitForFunction(() => globalThis.gn?.session.joined); return x; },
    /** Fills the room with people who have no screen. */
    crowd: (k, from = 1) => R.master.p.evaluate(([list, n]) => { const r = gn.session.room; list.forEach((name, i) => { const id = 'c' + i; r.join({ id, name, av: 200 + (n + i) % 40 }); }); setInterval(() => list.forEach((_, i) => r.hear('c' + i)), 2000); }, [NAMES.slice(from, from + k), from]),
    /** Runs something on the master's own room. */
    run: (f, arg) => R.master.p.evaluate(`(${f})(gn.session.room, ${JSON.stringify(arg) ?? 'undefined'})`),
    close: () => r.close(),
  };
  return R;
}
