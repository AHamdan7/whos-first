// A phone that can't draw a sport: it says so kindly, shows the scores, and nobody waits for it.
export const phones = 1;
export default async function ({ open, ok }) {
  const { p, errors } = await open('?relay=ws://127.0.0.1:1', s => { localStorage.setItem('gn2-lang', '"en"'); localStorage.setItem('gn2-me', JSON.stringify(s.me)); const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...r) { return /webgl/.test(k) ? null : get.call(this, k, ...r); }; }, { me: { id: 'me', name: 'Yara', av: 201 } });
  await p.getByText('Play on your own', { exact: true }).click(); await p.waitForFunction(() => globalThis.gn?.session.S); await p.evaluate(() => { const r = gn.session.room; r.ask('archery', {}); for (const x of r.players) r.say(x.id, true); r.begin(); });
  await p.getByText('This phone can’t draw it. Watch here').waitFor({ timeout: 20000 }); await p.getByTestId('standings').waitFor(); await p.waitForFunction(() => gn.session.room.G.p.me?.done === 1); ok('it says so, shows the scores, and isn’t waited for', true); await p.waitForTimeout(500); ok('and isn’t counted as having played', await p.evaluate(() => !gn.session.room.logic.played(gn.session.room.G, 'me'))); ok('nothing else went wrong', errors.every(e => /WebGL/.test(e))); errors.length = 0; await p.screenshot({ path: 'test/shots/out/nodraw-390-dark.png' });
}
