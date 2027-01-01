// The rankings, from games saved by version 1 and version 2 alike. Made-up people only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../load.mjs';
const { bestAt, lines, mostPlayed, placed, records, sift } = await import('../../src/screens/standings.ts'), { places } = await import('../../src/ui/places.ts');
const now = new Date(2027, 0, 20), day = d => new Date(2027, 0, d).getTime(), old = new Date(2026, 11, 31, 23, 59).getTime();
const g = (id, t, game, cap, who) => ({ id, night: id.split('-')[0], t, game, cap, p: Object.entries(who).map(([n, [s, w, tm]]) => ({ n, av: 3, s, ...(w ? { w: 1 } : {}), ...(tm ? { tm } : {}) })) });
const GAMES = [g('a-0', old, 'quiz', 100, { Yara: [100, 1], Omar: [40], 'سلمى': [70] }), g('a-1', old, 'odd', 50, { Yara: [10], Omar: [50, 1], 'سلمى': [30] }), g('b-0', day(2), 'quiz', 100, { 'yara ': [60], Omar: [100, 1], Noor: [20] }), g('b-1', day(2), 'quiz', 100, { Yara: [90, 1, ['London', 1]], Omar: [30, 0, ['Beirut', 1]], 'سلمى': [60, 0, ['London', 2]] })];
test('this month starts on the 1st, and the same game twice counts once', () => { assert.deepEqual(sift([...GAMES, ...GAMES], 'people', 'month', now).map(x => x.id), ['b-0', 'b-1']); assert.equal(sift(GAMES, 'people', 'all', now).length, 4); });
test('all time is points a game, and needs three; a month is points in all', () => {
  const all = placed(GAMES, 'all'); assert.deepEqual(all.map(l => [l.n, l.value]), [['Yara', 74.3], ['سلمى', 64], ['Omar', 62.9]]); assert.ok(!all.some(l => l.n === 'Noor'), 'one game isn’t enough yet');
  assert.deepEqual(placed(sift(GAMES, 'people', 'month', now), 'month').map(l => [l.n, l.value]), [['Yara', 150], ['Omar', 130], ['سلمى', 60], ['Noor', 20]]);
});
test('nobody is ever given the last place', () => { for (const when of ['all', 'month']) { const l = placed(sift(GAMES, 'people', when, now), when), { top } = places(l.map(x => ({ id: x.k, pts: x.value }))), last = l.at(-1).k; assert.equal(top.find(x => x.id === last)?.place, undefined); } });
test('teams and places', () => { const t = sift(GAMES, 'teams', 'all', now), p = sift(GAMES, 'places', 'all', now); assert.equal(t.length, 1); assert.deepEqual(lines(t).map(l => l.n).sort(), ['Beirut 1', 'London 1', 'London 2']); assert.deepEqual(lines(p).map(l => [l.n, l.pts]), [['London', 75], ['Beirut', 30]]); });
test('who holds each game, and what someone is best at', () => { assert.deepEqual(records(GAMES).map(r => [r.id, r.l.n, r.wins]), [['quiz', 'Yara', 2], ['odd', 'Omar', 1]]); const omar = lines(GAMES).find(l => l.n === 'Omar'); assert.equal(bestAt(omar).id, 'quiz'); assert.equal(mostPlayed(omar), 'quiz'); assert.equal(bestAt(undefined), null); });
