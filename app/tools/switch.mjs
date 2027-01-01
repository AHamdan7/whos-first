// The change-over from version 1 to version 2.
//   npm run switch          says which one the old address opens now
//   npm run switch -- on    the old address (…/lamma/) leads to version 2, with everything after # still there
//   npm run switch -- off   back to version 1. Nobody loses anything: both keep their own things on each phone
// It's one line in lamma/index.html. With …/lamma/?old version 1 opens all the same, and the links it makes then do too.
// In a folder of your own, for a test: node tools/switch.mjs on --dir <folder with lamma's index.html>
import './online.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { git, LIVE, needSaved, REPO, say, stop } from './lib.mjs';

const LINE = `<script>/* the switch */if(!/[?&]old\\b/.test(location.search)){document.documentElement.style.display='none';location.replace('../play/'+location.search+location.hash)}</script>\n`, AFTER = '<meta charset="utf-8">\n';
const args = process.argv.slice(2), at = args.indexOf('--dir'), dir = at < 0 ? '' : args[at + 1], want = args.find(a => a === 'on' || a === 'off'), f = path.join(dir || path.join(REPO, 'lamma'), 'index.html'), live = new URL('../lamma/', process.env.LIVE_URL ?? LIVE).href;
if (at >= 0 && !dir) stop('which folder? Nothing was changed');
const on = s => s.includes(LINE), word = yes => yes ? 'ON: the old address opens version 2' : 'OFF: the old address opens version 1';
const online = async () => { const r = await fetch(`${live}?old&${Date.now()}`, { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status)); return on(await r.text()); };
if (!want) { say('The switch is ' + word(on(readFileSync(f, 'utf8')))); if (!dir) say('Live it’s ' + await online().then(word, () => 'not known: the website didn’t answer')); process.exit(0); }
if (!dir) needSaved();
const was = readFileSync(f, 'utf8'), plain = was.replace(LINE, ''); if (!plain.includes(AFTER) || plain.includes('the switch')) stop('lamma/index.html isn’t as expected. Nothing was changed');
const now = want === 'on' ? plain.replace(AFTER, AFTER + LINE) : plain;
if (now !== was) writeFileSync(f, now); else say('It was already so');
if (dir) { say('The switch is ' + word(want === 'on')); process.exit(0); }
if (now !== was) {
  git('add', '--', 'lamma/index.html'); git('commit', '-q', '-m', (want === 'on' ? 'The old address now opens version 2' : 'The old address opens version 1 again') + (process.env.COMMIT_TRAILER ? `\n\n${process.env.COMMIT_TRAILER}` : ''));
  try { git('push', '-q', 'origin', 'HEAD:main'); } catch (e) { git('reset', '-q', '--hard', 'HEAD~1'); stop('the push didn’t go through. Nothing was changed.\n' + e.stderr); }
}
say('Waiting for it to go live'); for (const from = Date.now(); ;) {
  if (await online().catch(() => null) === (want === 'on')) break;
  if (Date.now() - from > 6 * 60e3) stop('it was sent, but isn’t live after 6 minutes. Look at the Actions page on GitHub, then run this again');
  await new Promise(r => setTimeout(r, 5000));
}
say('The switch is ' + word(want === 'on'));
