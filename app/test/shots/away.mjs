// Leaving the app in the middle of a throw: it must wait, then carry on. One kind of phone is enough.
export const phones = 1;
export default async function ({ open, ok }) {
  const { p } = await open('?gallery'); await p.getByText('Roll a ball').waitFor();
  const away = hidden => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  await p.getByText('Roll a ball').click(); await p.getByText('Rolling').waitFor({ timeout: 20000 }); await p.waitForTimeout(400); await away(true); await p.waitForTimeout(8000);
  ok('the ball waits while the app is out of sight', await p.getByText('Rolling').isVisible()); await away(false);
  await p.getByText(/ down$/).waitFor({ timeout: 30000 }); const rate = +(await p.getByText(/pictures a second/).innerText()).match(/(\d+) pictures/)[1]; ok('and carries on after', rate > 2 && rate < 130);
}
