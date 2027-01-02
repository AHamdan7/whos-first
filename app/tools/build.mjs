// npm run build: makes the website in app/dist, to try on this machine. Publishing is a separate command.
import path from 'node:path';
import { APP, buildWeb, DIST, say } from './lib.mjs';
const t = Date.now(); const kb = await buildWeb(DIST); say(`Built ${path.relative(path.dirname(APP), DIST)} in ${((Date.now() - t) / 1000).toFixed(0)} s. First download: ${kb} KB`);
