// What the other commands share.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createGzip, gzipSync } from 'node:zlib';

export const APP = path.resolve(import.meta.dirname, '..'), REPO = path.resolve(APP, '..');
/** Which Layali these commands are about: the family's, or with `EDITION=friends` in front the friends' (src/edition.ts). Each has its own address, its own folder here, and its own build. */
export const FRIENDS = process.env.EDITION === 'friends', FOLDER = FRIENDS ? 'layali' : 'play', DIST = path.join(APP, FRIENDS ? 'dist-friends' : 'dist');
export const BASE = '/whos-first/' + FOLDER, LIVE = 'https://ahamdan7.github.io' + BASE + '/';
export const git = (...a) => execFileSync('git', a, { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
export const say = (...a) => console.log(...a);
export const stop = why => { console.error('\nStopped: ' + why); process.exit(1); };

/** Runs a command quietly, and shows what it said only if it fails. */
export const run = (cmd, args, { cwd = APP, env = {} } = {}) => new Promise((ok, no) => {
  const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = '';
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
  p.on('error', no); p.on('close', code => code ? no(Object.assign(new Error(`${cmd} ${args.join(' ')} failed\n${out}${err}`), { out, err })) : ok(out));
});

const TYPES = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', ttf: 'font/ttf', ico: 'image/x-icon', webmanifest: 'application/manifest+json' };
/** Serves a built website the way GitHub Pages does: under the same address, squeezed, and "not found" for anything missing. */
export const serve = (dir, port = 0) => new Promise(ok => {
  const srv = http.createServer((q, r) => {
    const at = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (at === BASE) return r.writeHead(301, { location: BASE + '/' }).end();
    const f = at.startsWith(BASE + '/') ? path.join(dir, path.normalize(at.slice(BASE.length)).replace(/\/$/, '/index.html')) : '';
    if (!f || !existsSync(f) || !statSync(f).isFile()) return r.writeHead(404).end('not found');
    const ext = path.extname(f).slice(1), squeeze = !['png', 'webp'].includes(ext);
    r.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': 'max-age=600', ...(squeeze ? { 'content-encoding': 'gzip' } : {}) });
    squeeze ? createReadStream(f).pipe(createGzip()).pipe(r) : createReadStream(f).pipe(r);
  }).listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${srv.address().port}${BASE}/`, close: () => srv.close() }));
});

export const FIRST_KB = 300;
/** Builds the website into `dir`, with the drawing engine's own file beside it. `clean` takes 15 s longer and is a must for publishing:
 *  otherwise the builder remembers the last copy's name and date, and the page says the wrong ones. */
export async function buildWeb(dir, { clean = false } = {}) {
  copyFileSync(path.join(APP, 'node_modules/canvaskit-wasm/bin/full/canvaskit.wasm'), path.join(APP, 'public/canvaskit.wasm'));
  await run('npx', ['expo', 'export', '--platform', 'web', '--output-dir', dir, ...(clean ? ['--clear'] : [])], { env: { CI: '1', EXPO_NO_TELEMETRY: '1', EXPO_OFFLINE: '1' } });
  // The helper on phones fetches the rest of the code and the sounds after the first visit: here it learns their names.
  const helper = path.join(dir, 'sw.js'), parts = readdirSync(dir, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => /[.-][0-9a-f]{32}\.(js|wav)$/.test(f) && !/\/Gallery-/.test(f)).sort(); writeFileSync(helper, readFileSync(helper, 'utf8').replace('const PARTS = [];', `const PARTS = ${JSON.stringify(parts)};`));
  // Both are at the same web address, where what a phone keeps is shared: each has its own names there.
  if (FRIENDS) for (const [f, a, b] of [['sw.js', "'layali-1'", "'layali-friends-1'"], ['index.html', "'gn2-light'", "'gnf-light'"]]) { const at = path.join(dir, f), was = readFileSync(at, 'utf8'); if (!was.includes(a)) throw new Error(`${f} no longer has ${a}`); writeFileSync(at, was.replaceAll(a, b)); }
  // What has to arrive before anything shows. Old phones feel every bit of it, so it may not grow without somebody noticing.
  const first = [...readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => path.join(dir, m[1].slice(BASE.length)));
  const kb = Math.round(first.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) / 1024);
  if (kb > FIRST_KB) throw new Error(`The first download is ${kb} KB and may be ${FIRST_KB}. Something heavy is imported by a screen that shows at the start (Reanimated, Gesture Handler or Skia?). Fetch it when it's needed: lazy(() => import(…))`);
  if (clean && !readdirSync(path.join(dir, '_expo'), { recursive: true }).some(f => f.endsWith('.js') && readFileSync(path.join(dir, '_expo', f), 'utf8').includes(copyName()))) throw new Error('The build doesn’t carry its own copy number');
  return kb;
}

/** Publishing only ever sends out work that is saved and shared, so what's live can always be found again. */
export function needSaved() {
  if (git('rev-parse', '--abbrev-ref', 'HEAD') !== 'main') stop('publish from main');
  if (git('status', '--porcelain')) stop('some work isn’t committed yet:\n' + git('status', '--short'));
  git('fetch', '-q', 'origin', 'main');
  const [mine, theirs] = git('rev-list', '--left-right', '--count', 'HEAD...origin/main').split(/\s+/).map(Number);
  if (mine) stop('main has work that isn’t pushed yet'); if (theirs) stop('another chat has pushed work. Run git pull --rebase and npm run check first');
}
export const copyName = () => git('log', '-1', '--format=%h', '--', 'app');
