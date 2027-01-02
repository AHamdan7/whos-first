// npm run publish:web: builds the website into play/ (npm run publish:friends: the friends' Layali, into layali/), looks for anything private, pushes, and waits until it's live.
// COMMIT_TRAILER, if set, is added to the end of the commit message.
import './online.mjs';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { APP, buildWeb, copyName, FOLDER, FRIENDS, git, LIVE, needSaved, REPO, run, say, stop } from './lib.mjs';
import { lookIn, lookInFolder } from './private.mjs';

const OUT = path.join(APP, 'dist-web'), PLAY = path.join(REPO, FOLDER), LIST = path.join(PLAY, 'build.json'), live = process.env.LIVE_URL ?? LIVE;
const files = dir => existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join('/')).sort() : [];
const read = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const sha = b => createHash('sha256').update(b).digest('hex'), wait = ms => new Promise(r => setTimeout(r, ms));

needSaved();
let commit;
for (let go = 1; ; go++) {
  commit = copyName(); say(`Building copy ${commit}`);
  rmSync(OUT, { recursive: true, force: true }); const kb = await buildWeb(OUT, { clean: true }); say(`First download: ${kb} KB`);
  const bad = lookInFolder(OUT); if (bad.length) stop('the build has private things in it. Nothing was sent.\n  ' + bad.join('\n  '));
  if (!replace(files(OUT))) { say('Nothing has changed since the last time'); break; }
  git('add', '-A', '--', FOLDER);
  const sent = lookIn(git('diff', '--cached', '--name-only', '--diff-filter=d', '-z').split('\0').filter(Boolean).map(f => path.join(REPO, f)));
  if (sent.length) { git('reset', '-q', '--hard', 'HEAD'); stop('private things in what would be sent. Nothing was sent.\n  ' + sent.join('\n  ')); }
  git('commit', '-q', '-m', `${FRIENDS ? 'Friends’ website' : 'Website'}: copy ${commit}` + (process.env.COMMIT_TRAILER ? `\n\n${process.env.COMMIT_TRAILER}` : ''));
  try { git('push', '-q', 'origin', 'HEAD:main'); break; } catch (e) {
    git('reset', '-q', '--keep', 'HEAD~1');                                // take back only our own commit, which was just the build
    if (!/rejected|fetch first|non-fast-forward/.test(String(e.stderr))) stop('the push didn’t go through. Nothing was sent.\n' + e.stderr);
    if (go === 3) stop('others kept getting there first. Nothing was sent. Try again in a minute');
    say('Another chat got there first. Taking their work and building again');
    const before = sha(readFileSync(path.join(APP, 'package-lock.json'))); git('fetch', '-q', 'origin', 'main'); git('merge', '-q', '--ff-only', 'origin/main');
    if (sha(readFileSync(path.join(APP, 'package-lock.json'))) !== before) await run('npm', ['ci', '--no-audit', '--no-fund']);
  }
}
rmSync(OUT, { recursive: true, force: true });
await untilLive();

/** Swaps the new build into play/. The last build's numbered files stay for one more round: someone may still have that page open. */
function replace(fresh) {
  const last = read(LIST), now = { commit, files: fresh };
  if (last && last.commit === commit && String(last.files) === String(fresh)) return false;
  const keep = new Set((last?.files ?? []).filter(f => /^(_expo|assets)\//.test(f) && !fresh.includes(f)));
  for (const f of files(PLAY)) if (!keep.has(f)) rmSync(path.join(PLAY, f));
  mkdirSync(PLAY, { recursive: true }); cpSync(OUT, PLAY, { recursive: true }); writeFileSync(LIST, JSON.stringify(now, null, 1) + '\n');
  return true;
}

async function untilLive() {
  say('Waiting for it to go live'); const from = Date.now(), get = async f => { const r = await fetch(`${live}${f}?${Date.now()}`, { cache: 'no-store' }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; };
  for (;;) {
    const there = await get('build.json').then(b => b && JSON.parse(b), () => null);
    if (there?.commit === commit) break;
    if (Date.now() - from > 6 * 60e3) stop('it was sent, but isn’t live after 6 minutes. Look at the Actions page on GitHub, then run this again');
    await wait(5000);
  }
  const wrong = (await Promise.all(files(PLAY).map(async f => { const b = await get(f).catch(() => null); return b && sha(b) === sha(readFileSync(path.join(PLAY, f))) ? '' : f; }))).filter(Boolean);
  if (wrong.length) stop('live, but these files aren’t right yet. Run this again in a minute:\n  ' + wrong.join('\n  '));
  say(`Live after ${((Date.now() - from) / 1000).toFixed(0)} s, every file checked: ${live}`);
}
