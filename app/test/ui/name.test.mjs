import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nameWide, shortName } from '../../src/ui/name.ts';

test('a name is shortened to what people are called', () => {
  assert.deepEqual(['Karim', 'Abdulrahman Aziz', ' Nour  Haddad ', 'Abu Ali', 'عبد الرحمن خليل', 'أم كريم', 'سلمى حداد', 'Abdul', ''].map(x => shortName(x)), ['Karim', 'Abdulrahman', 'Nour', 'Abu Ali', 'عبد الرحمن', 'أم كريم', 'سلمى', 'Abdul', '']);
});
test('two people called the same keep their whole names', () => {
  const all = [{ name: 'Omar Haddad' }, { name: 'Omar Khalil' }, { name: 'Lina Saab' }];
  assert.deepEqual(all.map(p => shortName(p.name, all)), ['Omar Haddad', 'Omar Khalil', 'Lina']);
});
test('a long name gets a wider place, within reason', () => assert.deepEqual([nameWide('Jad', 56), nameWide('Abdulrahman', 56), nameWide('x'.repeat(40), 56)], [56, 86, 92]));
