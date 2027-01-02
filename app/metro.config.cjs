// The friends' Layali (EDITION=friends) takes `X.friends.tsx` in place of `X.tsx` wherever there is one. See src/edition.ts.
const { existsSync } = require('node:fs'), path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname), own = process.env.EDITION;
if (own) config.cacheVersion = own;       // neither may take a piece the other left ready
if (own) config.resolver.sourceExts = [`${own}.tsx`, `${own}.ts`, ...config.resolver.sourceExts];
// The rules are plain JavaScript and name their files in full: `./games.js`. `games.friends.js` beside it wins there too.
if (own) config.resolver.resolveRequest = (at, name, platform) => {
  if (/^\.\.?\/.*\.js$/.test(name)) { const twin = path.resolve(path.dirname(at.originModulePath), name.replace(/\.js$/, `.${own}.js`)); if (at.originModulePath !== twin && existsSync(twin)) return { type: 'sourceFile', filePath: twin }; }
  return at.resolveRequest(at, name, platform);
};
module.exports = config;
