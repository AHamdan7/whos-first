// Import this first in anything that goes online. Claude's computers go through a proxy, which node only uses if told at the start.
import { spawnSync } from 'node:child_process';
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } }).status ?? 1);
