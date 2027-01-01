// The lobby: who's here, inviting, the menu, teams, taking someone out, leaving, and ending the night.
import { btn, gone, room, sees } from '../help/room.mjs';
export default async function ({ open, ok, width }) {
  const R = await room(open), still = p => p.evaluate(() => [...document.querySelectorAll('#root *')].every(e => !/auto|scroll/.test(getComputedStyle(e).overflowY) || e.scrollHeight <= e.clientHeight + 1));
  const alone = async () => {
    const { p, snap } = await R.page('', { me: R.who('Noor') }); await p.getByText('Play on your own').click(); await p.waitForFunction(() => globalThis.gn?.session.S?.players.length === 5); await p.waitForTimeout(700); await snap('pretend');
    await p.goBack(); await sees(p, 'Leave the room?'); await btn(p, 'Leave').click(); await p.getByText('Host a night').waitFor();
  };
  try {
    const solo = alone(); solo.catch(() => {});
    const h = await R.host(); await sees(h.p, 'Send on WhatsApp'); await h.p.waitForTimeout(700); await h.snap('alone'); ok('the master sees their code', (await h.p.locator('#root').innerText()).includes(h.code.slice(0, 3)));
    const [a, c] = await Promise.all([R.join('Yara'), R.join('سلمى', { L: 'ar' })]); await h.p.waitForTimeout(800); await h.snap('three');
    await R.crowd(12, 3); await h.p.waitForFunction(() => gn.session.S.players.length === 15); await h.p.waitForTimeout(900); await h.snap('15'); await c.snap('15-player-ar'); if (width === 390) for (const [x, who] of [[h, 'master'], [a, 'player']]) ok(`15 people fit without scrolling for the ${who}`, await still(x.p));

    await h.p.getByLabel('Menu', { exact: true }).click(); await sees(h.p, 'How long people get'); await h.p.waitForTimeout(450); await h.snap('menu'); await h.p.getByText('End the night', { exact: true }).scrollIntoViewIfNeeded(); await h.snap('menu-end');
    await h.p.getByText('Teams', { exact: true }).click(); const box = h.p.getByLabel('Add a city or house'); await box.waitFor(); await h.p.waitForTimeout(350); for (const n of ['London', 'Dubai']) { await box.fill(n); await btn(h.p, 'Add').click(); await h.p.waitForTimeout(550); } await h.p.getByLabel('One more, London').click(); await h.p.waitForTimeout(300); await h.snap('teams'); await h.p.goBack(); await box.waitFor({ state: 'detached' });
    await sees(a.p, 'Which team are you on?'); await a.p.waitForTimeout(300); await a.snap('team'); await btn(a.p, 'London 2').click(); await gone(a.p, 'Which team are you on?'); ok('a player picks a team with one tap', await h.p.evaluate(() => gn.session.S.players.filter(p => p.team).length) === 1);
    await h.p.getByLabel('Invite', { exact: true }).click(); await sees(h.p, 'Send on WhatsApp'); await h.p.waitForTimeout(450); await h.snap('invite'); await h.p.goBack(); await gone(h.p, 'Send on WhatsApp');
    await a.p.getByLabel('Menu', { exact: true }).click(); await sees(a.p, 'Your name and picture'); await a.p.waitForTimeout(450); await a.snap('menu-player'); ok('the menu says how good the line is', await a.p.getByText('Your connection is good', { exact: true }).count() === 1 && await a.p.getByText(/^1 of 1 lines open · 0\.\d\d seconds/).count() === 1); await a.p.getByText('Your name and picture').click(); await a.p.getByLabel('Your name').fill('Yara B'); await a.p.waitForTimeout(350); await btn(a.p, 'Save').click(); await h.p.waitForFunction(() => gn.session.S.players.some(p => p.name === 'Yara B')); ok('a new name shows on every phone', true);

    await h.p.getByLabel(/^Yara B/).first().click(); await sees(h.p, 'Take Yara B out of the room'); await h.p.waitForTimeout(450); await h.snap('person'); await h.p.getByText('Take Yara B out of the room').click(); await sees(a.p, 'You’re out of the room'); await a.snap('x-out');
    await h.p.waitForTimeout(400); await h.p.getByLabel('Menu', { exact: true }).click(); await h.p.waitForTimeout(450); await h.p.getByText('People', { exact: true }).click(); await h.p.waitForTimeout(350); await btn(h.p, 'Let back in').click(); await h.p.goBack(); await btn(a.p, 'Try again').click(); await sees(a.p, 'You’re in'); ok('let back in, and straight to the seat', true);

    await c.p.goBack(); await sees(c.p, 'هل تغادر الغرفة؟'); await c.p.waitForTimeout(450); await c.snap('leave-ar'); await btn(c.p, 'البقاء').click(); await gone(c.p, 'هل تغادر الغرفة؟'); ok('“back” in a room asks, and Stay stays', await c.p.evaluate(() => gn.session.joined));
    await h.p.getByLabel(/^Yara B/).first().click(); await h.p.waitForTimeout(450); await h.p.getByText('Make Yara B the host').click(); await a.p.waitForFunction(() => gn.session.isMaster); await sees(a.p, 'Choose a game'); await h.p.waitForFunction(() => gn.session.joined && !gn.session.isMaster); ok('the room changes hands', true); await h.p.waitForTimeout(500); await h.snap('handed-over');
    await h.p.getByLabel('Menu', { exact: true }).click(); await h.p.waitForTimeout(450); await h.p.getByText('Run the room again').click(); await h.p.waitForFunction(() => gn.session.isMaster); ok('and whoever opened it can have it back', true); await h.p.waitForTimeout(500);
    await h.p.goBack(); await sees(h.p, 'Leave the room?'); await h.p.waitForTimeout(450); await h.snap('leave-master'); await btn(h.p, 'End the night for everyone').click(); await h.p.getByText('Host a night').waitFor(); await sees(c.p, 'انتهت ليلة الألعاب'); await c.p.waitForTimeout(300); await c.snap('x-ended-ar');
    await btn(c.p, 'إلى الرئيسية').click(); await sees(c.p, 'استضف ليلة ألعاب'); ok('home again, with nothing to go back to', !await c.p.getByText(/^العودة/).count()); await solo;
  } finally { R.close(); }
}
