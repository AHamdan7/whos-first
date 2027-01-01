// Finds things that must never be in a public place. Used on everything in the project and on every build before it goes out.
// On its own: node tools/private.mjs        (looks through the whole project)
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { FIREBASE } from '../src/rules/cloud-config.js';
import { git, REPO, say, stop } from './lib.mjs';

const sha = s => createHash('sha256').update(s).digest('hex');
const KINDS = [
  ['a private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----\s*[\w+/\\]/g],
  ['a GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{40,})/g],
  ['a Google service account', /"private_key_id"\s*:\s*"[0-9a-f]{20,}"/g],
  ['a Google key', /\bAIza[\w-]{35}(?![\w-])/g],
  ['a Google sign-in secret', /\b(?:GOCSPX-[\w-]{20,}|ya29\.[\w-]{30,})/g],
  ['an Expo token', /\bEXPO_TOKEN["']?\s*[:=]\s*["']?[\w-]{30,}/g],
  ['an npm token', /\bnpm_[A-Za-z0-9]{36}\b/g],
  ['an Amazon key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ['a Slack token', /\bxox[abeoprs]-[\w-]{10,}/g],
  ['an AI service key', /\bsk-(?:ant-|proj-)[\w-]{20,}/g],
];

/** What's wrong with this text: a list of { what, at }. Never the thing itself, so it can't end up in a log. */
export function findPrivate(text, { fingerprint = FIREBASE.family, allowed = [FIREBASE.apiKey] } = {}) {
  const found = KINDS.flatMap(([what, re]) => [...text.matchAll(re)].filter(m => !allowed.includes(m[0])).map(m => ({ what, at: m.index })));
  // The family key is 32 letters 0-9 a-f. Only its fingerprint is known here, so try every place such a run could start.
  for (const m of text.matchAll(/[0-9a-f]{32,}/gi)) for (let i = 0; i + 32 <= Math.min(m[0].length, 4096); i++) {
    const s = m[0].slice(i, i + 32); if (sha(s) === fingerprint || sha(s.toLowerCase()) === fingerprint) found.push({ what: 'the family key', at: m.index + i });
  }
  return found;
}

const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
/** Looks through files. Pictures and the like too: text can hide in them. */
export const lookIn = files => files.flatMap(f => findPrivate(readFileSync(f, 'latin1')).map(x => `${x.what} in ${path.relative(REPO, f)}, at letter ${x.at}`));
export const lookInFolder = dir => lookIn(walk(dir));
/** Everything that is, or is about to be, in the public project. */
export const lookInProject = () => lookIn(git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean).map(f => path.join(REPO, f)).filter(f => { try { return statSync(f).isFile(); } catch { return false; } }));

if (process.argv[1] === import.meta.filename) { const bad = lookInProject(); bad.length ? stop('private things found:\n  ' + bad.join('\n  ')) : say('Nothing private in the project'); }
