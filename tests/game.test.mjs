import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game.js';

const setup = (n = 4) => { const s = G.newGame('a'); 'abcdefghijklm'.slice(0, n).split('').forEach(id => G.join(s, { id, name: id, snd: 0 })); return s; };
const b = (s, id, t, now = t + 50, err = 5) => G.buzz(s, { id, round: s.round, heat: s.heat, t, err }, now);

test('an earlier tap that arrives later still wins', () => {
  const s = setup(); b(s, 'a', 1100); b(s, 'b', 1000, 1400); G.settle(s, 1500);
  assert.equal(G.current(s).id, 'b');
});
test('wrong passes to the next fastest, then reopens for whoever is left', () => {
  const s = setup(); b(s, 'a', 1000); b(s, 'b', 1200); G.settle(s, 1500);
  G.judge(s, false, 1600); assert.equal(G.current(s).id, 'b');
  G.judge(s, false, 1700); assert.equal(s.phase, 'open');
  assert.equal(b(s, 'a', 1800), false); assert.equal(b(s, 'c', 1800), true); G.settle(s, 2000);
  G.judge(s, true, 2100); assert.equal(s.winner, 'c'); assert.equal(s.players[2].pts, 1);
});
test('everyone wrong ends the round', () => {
  const s = setup(2); b(s, 'a', 1); b(s, 'b', 100); G.settle(s, 200); G.judge(s, false, 3); G.judge(s, false, 4);
  assert.equal(s.phase, 'done'); assert.equal(s.winner, null);
});
test('taps from an old round or after the point are ignored', () => {
  const s = setup(); b(s, 'a', 1000); G.settle(s, 1100); G.judge(s, true, 1200);
  assert.equal(b(s, 'b', 1300), false); G.next(s, 1400);
  assert.equal(G.buzz(s, { id: 'b', round: 1, heat: 0, t: 1000, err: 0 }, 1500), false);
});
test('close taps are a tie, and the tie-break beats the rest of the queue', () => {
  const s = setup(); b(s, 'a', 1000); b(s, 'b', 1005); b(s, 'c', 1300); G.settle(s, 1500);
  assert.deepEqual(G.tied(s), ['a', 'b']); G.tiebreak(s, 5000);
  assert.equal(b(s, 'd', 5100), false); b(s, 'b', 5200); G.settle(s, 5600);
  assert.equal(G.current(s).id, 'b'); G.judge(s, false, 5700); assert.equal(G.current(s).id, 'c');
});
test('a tap cannot be dated in the future or before opening', () => {
  const s = setup(); s.openAt = 1000; b(s, 'a', 10, 1500); b(s, 'b', 9999, 1600);
  assert.deepEqual(s.queue.map(q => q.t), [1000, 1600]);
});
test('ten players at most, and rejoining keeps the score', () => {
  const s = setup(10); assert.equal(G.join(s, { id: 'z', name: 'z', snd: 0 }), false);
  s.players[3].pts = 4; G.join(s, { id: 'd', name: 'new', snd: 1 }); assert.equal(s.players[3].pts, 4); assert.equal(s.players.length, 10);
});
test('removing the person answering moves on', () => {
  const s = setup(); b(s, 'a', 1000); b(s, 'b', 1200); G.settle(s, 1300); G.removePlayer(s, 'a', 1400); assert.equal(G.current(s).id, 'b');
});
test('junk states are rejected or made safe', () => {
  assert.equal(G.cleanState(null), null); assert.equal(G.cleanState({ players: 1 }), null);
  const x = G.cleanState({ players: [{ id: 1, name: {}, col: '"><script>', pts: 'x' }], queue: [null] });
  assert.equal(x.players[0].col, 0); assert.equal(x.players[0].pts, 0);
});
