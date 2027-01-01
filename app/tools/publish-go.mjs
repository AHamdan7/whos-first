// npm run publish:go: sends this copy to Expo Go, and prints the link for the owner's phone.
// The key for Expo is added to what's sent on its way out, so it is never on this computer. Elsewhere, set EXPO_TOKEN yourself.
import './online.mjs';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { APP, copyName, LIVE, needSaved, run, say, stop } from './lib.mjs';
import { lookInFolder } from './private.mjs';

const EAS = 'eas-cli@28.5.0', OUT = path.join(APP, 'dist-go'), env = { CI: '1', EXPO_NO_TELEMETRY: '1', EAS_NO_VCS: '', EXPO_TOKEN: process.env.EXPO_TOKEN || 'added-on-the-way-out' };
needSaved();
const config = JSON.parse(await run('npx', ['expo', 'config', '--json', '--type', 'public'], { env })), project = config.extra?.eas?.projectId, commit = copyName();
if (!project) stop('app.config.ts has no project number yet. Make one with: npx eas-cli init');
say(`Building copy ${commit} for iPhone and Android`);
rmSync(OUT, { recursive: true, force: true });
await Promise.all([run('npx', ['expo', 'export', '--platform', 'ios', '--platform', 'android', '--output-dir', OUT, '--clear'], { env }), run('npx', ['--yes', EAS, '--version'], { env })]);       // fetches Expo's sender meanwhile
const bad = lookInFolder(OUT); if (bad.length) stop('the build has private things in it. Nothing was sent.\n  ' + bad.join('\n  '));
say('Sending it to Expo');
const out = await run('npx', ['--yes', EAS, 'update', '--channel', 'expo-go', '--platform', 'all', '--input-dir', OUT, '--skip-bundler', '--message', `Copy ${commit}`, '--non-interactive', '--json'], { env });
const sent = JSON.parse(out.slice(out.indexOf('['))), group = sent[0].group;
rmSync(OUT, { recursive: true, force: true });
// ask for it the way a phone does
for (const u of sent) {
  const r = await fetch(`https://u.expo.dev/${project}/group/${group}`, { headers: { accept: 'multipart/mixed,application/expo+json,application/json', 'expo-platform': u.platform, 'expo-protocol-version': '1', 'expo-runtime-version': u.runtimeVersion, 'expo-api-version': '1' } });
  const body = await r.text(); if (!r.ok || !body.includes(u.id)) stop(`it was sent, but ${u.platform} doesn’t get it back (${r.status})`);
  say(`ok   ${u.platform}, ${u.runtimeVersion}`);
}
say(`\nFor Expo Go: exp://u.expo.dev/${project}/group/${group}\nA page with a button for it: ${LIVE}go.html#${project}/${group}`);
