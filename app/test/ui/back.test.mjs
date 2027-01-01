// "Back" in a browser, with sheets and pages opening and closing around it. The pretend browser steps back late, as real ones do.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../load.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms)), steps = [{ gn2: 0 }, { gn2: 1 }]; let at = 1, left = 0, late = 20;
const { closesFirst, wentTo } = await import('../../src/ui/back.ts');
globalThis.history = { get state() { return steps[at]; }, pushState(s) { steps.length = ++at; steps.push(s); }, go(n) { setTimeout(() => { at += n; if (wentTo(steps[at])) return history.back(); if (steps[at].gn2 === 0) left++; }, late); }, back() { this.go(-1); } };
const open = () => { const x = { on: true }; const end = closesFirst(() => { x.on = false; end(); }); x.close = () => { x.on = false; end(); }; return x; }, still = () => wait(late * 4);
test('back closes the newest thing, and never leaves while something is open', async () => {
  const a = open(), b = open(); history.back(); await still(); assert.ok(a.on && !b.on); history.back(); await still(); assert.ok(!a.on); assert.equal(at, 1); assert.equal(left, 0);
});
test('closing with its own button takes its step away', async () => { const a = open(); a.close(); await still(); assert.equal(at, 1); const b = open(), c = open(); c.close(); b.close(); await still(); assert.equal(at, 1); assert.equal(left, 0); });
test('one closes as another opens: the new one stays open, at once or a moment later', async () => {
  for (const ms of [0, 5, 15, 25]) { const a = open(), b = open(); b.close(); if (ms) await wait(ms); a.close(); const c = open(); await still(); assert.ok(c.on, `after ${ms} ms`); assert.equal(steps[at].sheet, 1, `after ${ms} ms`); history.back(); await still(); assert.ok(!c.on); assert.equal(at, 1); }
  for (const ms of [0, 5, 15, 25]) { const a = open(); a.close(); if (ms) await wait(ms); const b = open(); await still(); assert.ok(b.on, `after ${ms} ms`); history.back(); await still(); assert.ok(!b.on); assert.equal(at, 1, `after ${ms} ms`); } assert.equal(left, 0);
});
