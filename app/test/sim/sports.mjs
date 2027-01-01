// A sport with fifteen phones on a poor line: everyone's score ends right, all phones show the same replay, and the relay isn't flooded.
import { ok, part, table, until, wait } from './phones.mjs';
const PATH = { dt: 66, p: { ball: { f: 0, v: Array.from({ length: 1500 }, (_, i) => i % 7) } } };
await part('sports', async () => {
  const T = await table(), h = await T.host(), r = h.s.room, them = []; for (let i = 1; i < 15; i++) them.push(await T.join('P' + i)); r.start('archery', {}); while (['who', 'intro'].includes(r.step)) r.advance(); await until(() => T.all.every(p => p.g?.step === 'play'), 'play everywhere');
  await wait(1500); T.lose(.05, [40, 250]); const all = [h, ...them], mine = all.map(() => ({ sc: 0, n: 0 })), GAP = 2500; let most = 0, was = T.relay.count, t0 = Date.now(), secs = 0, biggest = 0;
  // As busy as a sport can be: fifteen people scoring twice a second. Each phone sends its total every two and a half seconds, as Sport.tsx does for so many.
  const go = all.map((p, i) => setInterval(() => { const m = mine[i]; m.sc += i % 3; m.n++; if (!p.last || Date.now() - p.last > GAP) { p.last = Date.now(); p.s.act({ sc: m.sc, n: m.n }, 'sc'); } }, 500)), count = setInterval(() => { const n = T.relay.count - was; was = T.relay.count; secs++; if (secs > 1) most = Math.max(most, n); biggest += n; }, 1000);
  await wait(15000); go.forEach(clearInterval); clearInterval(count); const mean = biggest / ((Date.now() - t0) / 1000); ok(mean < 30, `${mean.toFixed(1)} messages a second in all, ${most} at the busiest`);
  all.forEach((p, i) => p.s.act({ end: mine[i].sc, n: mine[i].n, best: i === 4 || i === 9 ? 90 : 50 }, 'sc')); await until(() => all.every((p, i) => r.G.p[p.me.id]?.done || r.step !== 'play'), 'everyone done', 9000); await until(() => r.G.best && all.some(p => p.me.id === p.g?.best?.id), 'the best'); const best = r.G.best.id; ok([all[4].me.id, all[9].me.id].includes(best), 'one of the two best is chosen');
  all.find(p => p.me.id === best).s.act({ path: PATH }, 'path'); await until(() => all.every(p => p.g?.step === 'best' && p.g.path), 'the replay everywhere', 9000); ok(all.every(p => JSON.stringify(p.g.path) === JSON.stringify(PATH) && p.g.best.id === best), 'every phone has the same replay, of the same person');
  ok(all.every((p, i) => h.g.sum[p.me.id] === mine[i].sc), 'every score is right'); await until(() => all.every(p => p.S.phase === 'board'), 'the results', 15000); ok(T.same(h), 'and everyone sees the same results'); T.close();
});
