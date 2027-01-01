// Secret Words, from four places: guessing, giving the clue, the other side, and with four sides on the table.
import { game } from '../help/game.mjs';
import { keyboard, under } from '../help/keyboard.mjs';
const win = r => { const G = r.G; G.left = 99; G.key.forEach((k, i) => { if (k === G.turn && G.open[i] === null) r.act(r.logic.team(G)[0], r.tok, { pick: i }); }); };
const seat = (giver, first) => `(r => { const G = r.G; if (r.step !== 'clue' || G.sat) return r.step === 'guess' ? '-' + Math.min(G.picks, 1) : ''; G.sat = 1; const i = G.seats.findIndex(s => s.who.includes('me')), s = G.seats[i]; if (!s) return ''; G.turn = ${first} ? i : (i + 1) % G.seats.length; s.cap = s.who.find(x => x !== 'me'); s.giver = ${giver} ? 'me' : s.who.find(x => x !== 'me' && x !== s.cap) ?? s.cap; r.touch(); return ''; })`;
const press = re => `(() => { [...document.querySelectorAll('[role=button],button')].find(e => ${re}.test(e.textContent)).click(); })`;
const clue = r => r.step === 'clue' ? r.G.seats[r.G.turn].giver === 'me' ? { clue: 'Ocean', n: 2 } : undefined : undefined;
const own = r => r.G.key.findIndex((k, i) => k === r.G.turn && r.G.open[i] === null);
const tips = `(r => { const G = r.G, at = [0, 1, 2, 3].map(i => G.open[i] === null ? i : 7); r.logic.team(G).forEach((id, n) => r.act(id, r.tok, { tip: at[n % 2] })); r.touch(); })`, good = `(r => { const G = r.G, i = (${own})(r); r.act(r.logic.team(G)[0], r.tok, { pick: i }); })`, bad = `(r => { const G = r.G, i = G.key.findIndex((k, j) => k !== G.turn && k >= 0 && G.open[j] === null); r.act(r.logic.team(G)[0], r.tok, { pick: i }); })`;
// Writing the clue on the smallest phone: every word can still be read while the keyboard is up, and the clue goes with as many words as were marked. Its picture isn't taken with `snap`: the cards are small then, and mostly to be read.
async function typing({ p, name, ok }) {
  if (name !== 'clue-mid' || p.viewportSize().width !== 320 || await p.locator('input').count() === 0) return;
  await p.locator('input').fill('Two words'); ok('two words can’t be a clue', /One word only|كلمة واحدة فقط/.test(await p.locator('[data-testid=now]').innerText()));
  await p.locator('input').fill(await p.evaluate(() => gn.session.S.g.grid[3][0])); ok('nor a word on the table', /on the table|على الطاولة/.test(await p.locator('[data-testid=now]').innerText()));
  await p.locator('input').fill('Ocean'); await keyboard(p, 308); await p.waitForTimeout(300); await p.screenshot({ path: `test/shots/out/words-typing-${await p.evaluate(() => document.documentElement.lang)}-320.png` }); const low = await under(p, 308, 'input, #root [aria-label*=","]'); ok('over the keyboard: ' + low.join(' · '), !low.length); await keyboard(p, null);
}
const one = game('words', { crowd: 7, cfg: { sides: 2 }, kind: seat(false, true), play: clue, mid: { guess: [tips, good, win] }, steps: 9, cut: ['team', 'الفريق'], rest: 800 });
const giver = game('words', { as: 'words-giver', crowd: 7, cfg: { sides: 2, who: 'cap' }, kind: seat(true, true), play: () => ({ nothing: 1 }), mid: { clue: [press('/Show me|أرني/'), `(() => { [...document.querySelectorAll('[role=button]')].filter(e => /Red team|الفريق الأحمر|Blue team|الفريق الأزرق/.test(e.getAttribute('aria-label') ?? '') && getComputedStyle(e).width).slice(0, 2).forEach(e => e.click()); })`], guess: [tips] }, steps: 5, watch: false, cut: ['team', 'الفريق'], rest: 700, each: typing });
const four = game('words', { as: 'words-four', crowd: 14, cfg: { sides: 4, who: 'cap' }, kind: seat(false, true), mid: { guess: [tips, bad] }, steps: 6, watch: false, small: [''], cut: ['team', 'الفريق'], rest: 700 });
export default async a => { await one(a); await giver(a); await four(a); };
