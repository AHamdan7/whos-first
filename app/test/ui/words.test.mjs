// Both languages say the same things, and the line that says what to do always fits.
import '../load.mjs';
import assert from 'node:assert/strict';
import { globSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { phrase } from '../../src/words/say.ts';

const MOST = 40, LONG = { en: 'Abdulrahman Aziz', ar: 'عبد الرحمن عزيزي' };       // names may be 16 letters
const books = [['shared', { ...await import('../../src/words/en.ts'), ...await import('../../src/words/ar.ts') }]];
for (const f of globSync('src/**/{words,*.words}.ts')) books.push([f, await import(pathToFileURL(path.resolve(f)))]);
const forms = p => typeof p === 'string' ? [p] : Object.values(p), holes = p => [...new Set(forms(p).join(' ').match(/\{\w+\}/g) ?? [])].sort();
/** What's wrong with a book of phrases, if anything. */
export function wrong({ en, ar }) {
  const bad = [];
  for (const k of new Set([...Object.keys(en), ...Object.keys(ar)])) {
    if (!(k in en) || !(k in ar)) { bad.push(`${k} is only in ${k in en ? 'English' : 'Arabic'}`); continue; }
    const a = holes(en[k]), b = holes(ar[k]); if (a.join() !== b.join()) bad.push(`${k} has ${a.join(' ') || 'nothing'} in English and ${b.join(' ') || 'nothing'} in Arabic`);
    if (typeof en[k] !== typeof ar[k]) bad.push(`${k} is counted in only one language`);
    for (const [L, p] of [['en', en[k]], ['ar', ar[k]]]) {
      if (forms(p).some(x => !x.trim())) bad.push(`${k} is empty in ${L}`);
      if (k.startsWith('now.')) for (const n of [1, 2, 3, 11, 20]) { const s = phrase(L, p, { n, name: LONG[L] }); if ([...s].length > MOST) bad.push(`${k} is ${[...s].length} letters in ${L}: ${s}`); }
    }
  }
  return bad;
}
test(`${books.length} books of phrases say the same in both languages, and every “what to do” line fits`, () => {
  assert.ok(books.length >= 2); for (const [f, b] of books) assert.deepEqual(wrong(b), [], f);
  assert.equal(wrong({ en: { a: 'x' }, ar: {} }).length, 1); assert.equal(wrong({ en: { a: '{n} x' }, ar: { a: 'س' } }).length, 1);
  assert.ok(wrong({ en: { 'now.a': 'Waiting for {name} to choose a new colour now' }, ar: { 'now.a': 'بانتظار {name}' } }).length);
});
test('counted in Arabic the way people say it, and names keep their place', () => {
  const p = { one: 'واحد', two: 'اثنان', few: '{n} قليل', many: '{n} كثير', other: '{n} مئة' }, say = n => phrase('ar', p, { n }).split(' ').at(-1);
  assert.deepEqual([1, 2, 3, 10, 11, 99, 100, 102, 103, 111].map(say), ['واحد', 'اثنان', 'قليل', 'قليل', 'كثير', 'كثير', 'مئة', 'مئة', 'قليل', 'كثير']);
  assert.equal(phrase('en', { one: '1 card', other: '{n} cards' }, { n: 0 }), '0 cards');
  assert.equal(phrase('ar', 'دور {name}', { name: 'Omar' }), 'دور \u2068Omar\u2069'); assert.equal(phrase('en', '{name}’s turn', { name: 'Omar' }), 'Omar’s turn');
});
test('a game has the same name on the shelf and in the scores', async () => {
  const { NAMES } = await import('../../src/games/names.ts'); for (const [f, b] of books) { const id = /games[\\/](\w+)[\\/]words\.ts$/.exec(f)?.[1]; if (id && b.en.name) assert.deepEqual(NAMES[id], [b.en.name, b.ar.name], id); }
});
