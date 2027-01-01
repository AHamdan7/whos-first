// npm run check: types, every test that needs no browser, and a look for anything private. All at once, under a minute.
// A new test only has to be called something.test.mjs, anywhere in test/ or src/.
import { globSync } from 'node:fs';
import { APP, run, say } from './lib.mjs';
const files = globSync('{test,src}/**/*.test.mjs', { cwd: APP }).sort();
const jobs = {
  types: () => run('npx', ['tsc', '--noEmit']),
  tests: async () => { const out = await run('node', ['--test', '--test-force-exit', '--test-reporter=spec', '--experimental-strip-types', '--disable-warning=ExperimentalWarning', ...files]); return `${out.match(/^(?:#|ℹ) pass (\d+)/m)?.[1]} passed`; },
  private: () => run('node', ['tools/private.mjs']),
};
let bad = 0; const from = Date.now();
await Promise.all(Object.entries(jobs).map(async ([name, job]) => {
  try { const said = await job(); say(`ok   ${name}${/passed/.test(said) ? ': ' + said : ''}`); } catch (e) { bad++; const all = e.message, from = all.indexOf('failing tests:'); say(`FAIL ${name}\n${(from > 0 ? all.slice(from) : all.slice(-4000)).split('\n').filter(l => !/^\s+at .*(node:internal|async_hooks)/.test(l)).join('\n').slice(0, 4000)}`); }
}));
say(`${bad ? `${bad} failed` : 'All good'} in ${((Date.now() - from) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
