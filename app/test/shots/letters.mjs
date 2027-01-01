// Letter Rush, every step: writing with the keyboard up is looked at too, on the smallest phone.
import { game } from '../help/game.mjs';
import { keyboard, under } from '../help/keyboard.mjs';
export default game('letters', { crowd: 6, cfg: { rounds: 1, cats: ['name', 'animal', 'thing', 'food', 'country', 'city', 'colour'], only: ['B'] }, cut: ['…'], rest: 900, small: ['·'],
  async each({ p, name, role, ok, snap }) {
    if (name !== 'write' || role !== 'player' || p.viewportSize().width !== 320) return; const box = () => p.locator('input'), where = () => box().getAttribute('aria-label');
    await keyboard(p, 308); await box().click(); const first = await where(); await p.keyboard.type('Basma'); await p.waitForTimeout(250); await snap('letters-typing'); const low = await under(p, 308, 'input, [role=button]:not([aria-label*=":"])'); ok('over the keyboard: ' + low.join(' · '), !low.length);
    await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Next moves to another box', await where() !== first && await box().inputValue() === ''); ok('and the keyboard stays', await box().evaluate(e => e === document.activeElement));
    await p.keyboard.type('Zebra'); await p.waitForTimeout(150); ok('a word with another letter is pointed out', await p.getByText(/Start it with|ابدأها/).count() === 1); await box().fill('');
    await p.waitForTimeout(1400); ok('what’s written has reached the master', await p.evaluate(() => Object.values(gn.session.room.G.ans.me).includes('Basma'))); await p.evaluate(() => { gn.session.room.G.ans = {}; }); await keyboard(p, null);
  },
  before: r => { r.test = true; },
  kind: r => r.step === 'check' ? '-' + r.G.ci : '', skip: [],
  play: (r, me) => r.step === 'write' ? { d: { name: 'Basma', animal: 'Bear', thing: 'x', food: 'بامية', country: 'Brazil', city: 'Beirut', colour: 'Blue' } } : undefined });
