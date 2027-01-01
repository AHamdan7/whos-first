// The first screen and the test lane. Tasks 03, 05 and 06 replace this with the real screens and every game.
export default async function ({ open, ok }) {
  const { p, snap } = await open();
  await p.getByText('Roll a ball').waitFor(); await p.waitForTimeout(1700); await snap('first');
  ok('the card game moves by itself', /plays|takes|turn|forgot|wins/.test(await p.locator('#root').innerText()));
  await p.getByText('Roll a ball').click(); await p.getByText('Rolling').waitFor({ timeout: 20000 }); await p.waitForTimeout(600); await snap('rolling');
  await p.getByText(/ down$/).waitFor({ timeout: 30000 }); await snap('rolled'); ok('the ball reaches the pins', !await p.getByText('0 down').isVisible());
  await p.goBack(); await p.getByText('Roll a ball').waitFor(); ok('the phone’s own back button works', p.url().endsWith('/play/'));
  await p.getByText('Roll a ball').click(); await p.getByLabel('Back').click(); await p.getByText('Roll a ball').waitFor(); ok('the back button on the screen works', true);
  await p.getByText('Roll a ball').click(); await p.getByText('Rolling').waitFor(); await p.reload(); await p.getByText('Roll a ball').waitFor(); ok('opens again from a refresh', true);
  const go = (await open('go.html#01234567-89ab-cdef-0123-456789abcdef/76543210-89ab-cdef-0123-456789abcdef')); await go.snap('go');
  ok('the page for Expo Go has its button', await go.p.getByText('Open in Expo Go').getAttribute('href') === 'exp://u.expo.dev/01234567-89ab-cdef-0123-456789abcdef/group/76543210-89ab-cdef-0123-456789abcdef');
  const odd = await open('go.html#https://example.com/x'); ok('and no button for anything else', !await odd.p.getByText('Open in Expo Go').isVisible());
}
