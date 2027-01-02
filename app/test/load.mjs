// Lets a test without a browser use the app's own files as they are: finds .ts by itself, takes the website's version where there are two,
// and puts something harmless in the place of phone-only packages. Import it first, then `await import(…)` what you want to test.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
const EMPTY = 'data:text/javascript,export default {}; export const AppState = { addEventListener: () => ({ remove() {} }) }; export const Platform = { OS: "web", select: x => x.web ?? x.default };';
globalThis.require ??= () => 0;      // pictures, which a test never draws
registerHooks({
  resolve(at, from, next) {
    if (/^(react-native|expo-[\w-]+|@react-native-async-storage\/.*)$/.test(at)) return { url: EMPTY, shortCircuit: true };
    if (/^\.\.?\//.test(at) && from.parentURL?.startsWith('file:') && !/\.(js|mjs|ts|tsx|json)$/.test(at)) for (const end of ['.web.ts', '.ts', '.web.tsx', '.tsx', '.js', '/index.ts']) { const u = new URL(at + end, from.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true }; }
    return next(at, from);
  },
});
