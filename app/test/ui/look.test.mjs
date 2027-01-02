// The look holds together: colours and text sizes live in one place, and everything can be read in every lounge.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LOUNGES, ratio, TABLES, TONES } from '../../src/ui/theme/colours.js';
import { CARD, colours, LINES as CHART, ON_PEOPLE, PEOPLE, seen, SIGNS } from '../../src/ui/theme/palette.ts';

const MAY = [/^src\/ui\/theme\//, /^src\/ui\/portraits\.ts$/, /(^|\/)look\.ts$/, /^src\/rules\//];       // rules/ came from version 1 and draws nothing here
const ODD = [[/#[0-9a-f]{3,8}\b(?![\w-])/i, 'a colour'], [/\b(rgba?|hsla?)\(/i, 'a colour'], [/(?<![\w-])(color|colour|fill|stroke|background\w*|border\w*Color)[=:]\s*['"](?!none|transparent|both)[a-z]+['"]/i, 'a colour'], [/\b(fontSize|lineHeight|letterSpacing|fontFamily|fontWeight)\s*:\s*['"\d]/, 'a text size or font']];
const ALLOW = [/fontFamily: undefined/, /\bfill: '(backwards|forwards)'/];
/** What's wrong with a file, if anything. */
export const wrong = (name, text) => MAY.some(r => r.test(name)) ? [] : text.replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, '').split('\n').flatMap((l, i) => ODD.filter(([r]) => r.test(l) && !ALLOW.some(a => a.test(l))).map(([, what]) => `${name}:${i + 1} has ${what} of its own: ${l.trim().slice(0, 90)}`));

test('no colour and no text size outside the theme', () => {
  const files = [...globSync('src/**/*.{ts,tsx}'), 'App.tsx'];
  assert.ok(files.length > 30); assert.deepEqual(files.flatMap(f => wrong(f.replaceAll('\\', '/'), readFileSync(f, 'utf8'))), []);
  for (const bad of ["<View style={{ backgroundColor: '#123456' }} />", "color: 'red'", 'rgba(0,0,0,.5)', 'fontSize: 13', "fill=\"white\""]) assert.ok(wrong('src/games/x/Screen.tsx', bad).length, 'should have caught ' + bad);
  assert.equal(wrong('src/games/x/look.ts', "const A = '#123456';").length, 0);
});

const mixes = Object.keys(TABLES).flatMap(table => Object.keys(TONES).flatMap(tone => [true, false].map(dark => [`${table} ${tone} ${dark ? 'dark' : 'light'}`, colours({ ...LOUNGES[0], table, tone }, dark)])));
const TEXT = [['ink', 'bg'], ['ink', 'surf'], ['ink', 'surf2'], ['mut', 'bg'], ['mut', 'surf'], ['mut', 'surf2'], ['ctai', 'cta'], ['acc', 'bg'], ['ok', 'bg'], ['ok', 'surf'], ['ok', 'surf2'], ['bad', 'bg'], ['bad', 'surf'], ['bad', 'surf2']];
const LINES = [['ring', 'bg'], ['ring', 'surf'], ['arrow', 'table'], ['acc', 'surf2'], ['trim', 'backc']];
test(`all ${mixes.length} mixes of table, colour and light can be read`, () => {
  assert.equal(mixes.length, 112);
  const low = []; for (const [k, c] of mixes) { for (const [a, b] of TEXT) if (ratio(c[a], c[b]) < 4.5) low.push(`${k}: ${a} on ${b} is ${ratio(c[a], c[b]).toFixed(2)}`); for (const [a, b] of LINES) if (ratio(c[a], c[b]) < 3) low.push(`${k}: ${a} on ${b} is ${ratio(c[a], c[b]).toFixed(2)}`); }
  assert.deepEqual(low, []);
});
test('first letters, people’s rings and the four signs can be read', async () => {
  const pics = readFileSync('src/ui/portraits.ts', 'utf8').match(/#[0-9A-F]{6}/g); assert.ok(pics.length >= 6);
  for (const p of [...PEOPLE, ...pics]) { assert.ok(ratio(ON_PEOPLE, p) >= 4.5, `white on ${p} is ${ratio(ON_PEOPLE, p).toFixed(2)}`); for (const [k, c] of mixes) assert.ok(ratio(seen(p, c.bg), c.bg) >= 3, `the ring of ${p} in ${k}`); }
  for (const s of SIGNS) { assert.ok(ratio(s.on, s.fill) >= 4.5, s.k); assert.ok(ratio(s.ivory, CARD.ivory) >= 4.5, s.k + ' on ivory'); assert.ok(ratio(s.night, CARD.night) >= 4.5, s.k + ' on night'); assert.ok(ratio(CARD.nightOn, s.night) >= 4.5, s.k + ' number, night'); }
});
test('the lines of a chart can be seen in every lounge', () => {
  const low = []; for (const [k, c] of mixes) for (const x of CHART[k.endsWith('dark') ? 'dark' : 'light']) if (ratio(x, c.surf) < 3) low.push(`${x} in ${k} is ${ratio(x, c.surf).toFixed(2)}`); assert.deepEqual(low, []);
});
