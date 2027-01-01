// A made-up family for tests: people who signed up in version 1, two months of games saved in its form, and a photo that knows too much.
import '../load.mjs';
import { KEY } from './firebase.mjs';
const { login } = await import('../../src/net/derive.ts');
export const LINK = '#family-' + KEY, PEOPLE = [['Yara', 3, '1234'], ['Karim', 7, '2222'], ['سلمى', 11, '3333'], ['Abu  Omar', 204, '4444'], ['Farah', 2, '5555'], ['Noor', 9, '6666'], ['زياد', 205, '7777']];
/** Signs everyone up, as version 1 did, and saves `n` nights. The latest is today. */
export async function seed(F, { nights = 6, people = PEOPLE, today = Date.now() } = {}) {
  let n = 0; for (const [name, av, pin] of people) { const l = await login(KEY, name, pin), uid = 'old' + ++n; F.users.set(l.email, { uid, email: l.email, pass: l.password }); F.docs.set(`${KEY}/players/${uid}`, { name: { stringValue: name.replace(/\s+/g, ' ') }, av: { integerValue: String(av) } }); }
  const GAMES = [['quiz', 100], ['cards', 100], ['odd', 50], ['count', 50], ['letters', 100]], at = i => today - (nights - 1 - i) * 12 * 864e5;
  for (let i = 0; i < nights; i++) for (const [k, [game, cap]] of GAMES.entries()) {
    const win = (i + k) % 4, p = people.slice(0, 7 - i % 2).map(([name, av], j) => ({ n: name.replace(/\s+/g, ' '), av: av % 15, s: j === win ? cap : Math.round(cap * (.8 - ((j * 3 + i + k) % 7) * .1)), ...(j === win ? { w: 1 } : {}), ...(i % 2 ? { tm: [['London', 'Beirut'][j % 2], 0] } : {}) })), g = { id: `old${i}-${k}`, night: 'old' + i, t: at(i) + k * 6e5, game, cap, p };
    F.docs.set(`${KEY}/games/${g.id}`, { t: { integerValue: String(g.t) }, j: { stringValue: JSON.stringify(g) } });
  }
}
/** A photo as a phone saves it, with the place written inside, drawn by the browser. */
export async function photo(p, w = 1200, h = 1600) {
  const b = Buffer.from(await p.evaluate(([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#F0B57B'); s.addColorStop(1, '#3E5C76'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#7A4B2E'; g.beginPath(); g.arc(w / 2, h * .4, w * .3, 3.1, 6.3); g.fill(); g.fillStyle = '#E8B08A'; g.beginPath(); g.ellipse(w / 2, h * .43, w * .22, w * .28, 0, 0, 7); g.fill(); g.fillStyle = '#2B2422'; for (const x of [-.08, .08]) { g.beginPath(); g.arc(w * (.5 + x), h * .41, w * .018, 0, 7); g.fill(); } g.lineWidth = w * .012; g.strokeStyle = '#8C3B2E'; g.beginPath(); g.arc(w / 2, h * .45, w * .08, .3, 2.84); g.stroke(); return c.toDataURL('image/jpeg', .9).split(',')[1]; }, [w, h]), 'base64');
  const text = Buffer.from('Exif\0\0GPS 51.5007 N 0.1246 W SECRETPLACE'), head = Buffer.alloc(4); head.writeUInt16BE(0xffe1, 0); head.writeUInt16BE(text.length + 2, 2); return { name: 'me.jpg', mimeType: 'image/jpeg', buffer: Buffer.concat([b.subarray(0, 2), head, text, b.subarray(2)]) };
}
