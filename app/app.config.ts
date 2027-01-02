import { execFileSync } from 'node:child_process';
import type { ExpoConfig } from 'expo/config';

// Which copy this is: the last change to the app itself, so building twice from the same work gives the same files.
const git = (format: string) => { try { return execFileSync('git', ['log', '-1', `--format=${format}`, '--', '.'], { encoding: 'utf8' }).trim(); } catch { return ''; } };
// The app's place in the owner's Expo account. Not a secret: it's in every link to the app.
const PROJECT = '07080d62-72b6-4783-9c6d-fc71e07cf937';

const config: ExpoConfig = {
  name: 'Layali',
  slug: 'game-night',
  version: '2.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  backgroundColor: '#0F0E0C',
  runtimeVersion: { policy: 'sdkVersion' },        // the only kind Expo Go opens
  ios: { supportsTablet: true, icon: { light: './assets/icon-light.png', dark: './assets/icon.png' } },
  android: { adaptiveIcon: { foregroundImage: './assets/icon.png', backgroundColor: '#17171A' } },
  web: { bundler: 'metro', output: 'single' },
  experiments: { baseUrl: process.env.EDITION === 'friends' ? '/whos-first/layali' : '/whos-first/play' },       // see src/edition.ts
  extra: { commit: git('%h'), date: git('%cI'), ...(PROJECT ? { eas: { projectId: PROJECT } } : {}) },
  ...(PROJECT ? { updates: { url: `https://u.expo.dev/${PROJECT}` } } : {}),
};
export default config;
