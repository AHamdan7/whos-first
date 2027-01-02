// npm run sim [-- <part>] [--no-build]: pretend phones playing together over a private relay on this machine. Every part runs side by side.
// `night` is the whole evening, all 24 games with 15 phones: about eight minutes, so it only runs when it's asked for by name. So is `tour-web`, all of them on four real pages.
// Parts whose name starts with `friends-` are the friends' Layali: EDITION=friends npm run sim.
// Parts are in test/sim. Most need no browser (phones.mjs); those with a `web` in their name open the built website on real pages.
import { globSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { APP, buildWeb, DIST, FRIENDS, say } from './lib.mjs';
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), tools = ['phones', 'pages', 'relay'];
const parts = globSync('test/sim/*.mjs', { cwd: APP }).map(f => path.basename(f, '.mjs')).filter(n => !tools.includes(n) && n.startsWith('friends-') === FRIENDS && (only.length ? only.some(o => n.startsWith(o)) : n !== 'night' && n !== 'tour-web')).sort();
if (!parts.length) { say('No part called ' + only); process.exit(1); }
if (parts.some(n => n.includes('web')) && !args.includes('--no-build')) await buildWeb(DIST);
const from = Date.now(), bad = (await Promise.all(parts.map(n => new Promise(ok => {
  const p = spawn('node', [`test/sim/${n}.mjs`], { cwd: APP, stdio: ['ignore', 'pipe', 'pipe'], timeout: n === 'night' || n === 'tour-web' ? 1500000 : 110000 }); let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
  p.on('close', code => { const lines = out.trim().split('\n'); say((code ? lines.filter(l => !l.startsWith('ok')) : lines.slice(-1)).map(l => (code ? `${n}: ` : '') + l).join('\n') + (code === null ? ` (stopped: it took too long)` : '')); ok(code ? n : null); });
})))).filter(Boolean);
say(bad.length ? 'Failed: ' + bad.join(', ') : `All good in ${((Date.now() - from) / 1000).toFixed(0)} s`); process.exit(bad.length ? 1 : 0);
