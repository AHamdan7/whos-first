// Who's First? is fair: five phones whose messages take from 30 to 400 ms each way, all told to ring at the same real moment, give or take what thinking and hands do. Who is called first must be who was first, and everyone must win about as often. 200 questions.
import { ok, part, table, until, wait } from './phones.mjs';
const LINES = [[30, 50], [60, 120], [150, 230], [280, 400], [30, 400]], ROUNDS = 50;
await part('bell', async () => {
  const wins = LINES.map(() => 0), out = LINES.map(() => []); let wrong = 0, ties = 0, lost = 0, tries = 0, far = 0;
  const one = async () => {
    const T = await table(), h = await T.host(), r = h.s.room, them = []; for (let i = 0; i < LINES.length; i++) them.push(await T.join('P' + i)); them.forEach((p, i) => p.lag(...LINES[i]));
    for (const p of them) p.s.clock.again(); await until(() => them.every(p => p.s.clock.list.length >= 8), 'the clocks', 20000);       // measured again on the slow line, as a real phone would have
    for (let n = 0; n < ROUNDS; n++) {
      if (!r.G || r.phase !== 'game') { r.start('buzz', { rounds: 20 }); if (r.step === 'intro') r.advance(); } const was = r.tok; await until(() => them.every(p => p.g?.tok === was && p.g.step === 'open'), 'the question everywhere', 9000);
      // Everyone hears it at the same time; people differ by up to 600 ms, which is a close race. `real` is the true moment, by a clock no phone can see.
      const hand = them.map(() => Math.random() * 600), t0 = h.s.now(), real = hand.map(x => t0 + x); await Promise.all(them.map(async (p, i) => { await wait(hand[i]); const t = p.s.now(), true_ = h.s.now(); real[i] = true_; out[i].push(t - true_); p.s.act({ t, e: Math.round(p.s.clock.err) }); }));
      await until(() => r.step === 'answer', 'an answer', 4000); const q = r.pub().g, first = them.findIndex(p => p.me.id === q.q[0].id), best = real.indexOf(Math.min(...real)); tries++; lost += LINES.length - q.q.length;
      if (q.tied.length > 1) { ties++; if (!q.tied.includes(them[best].me.id)) wrong++; wins[first]++; } else { wins[first]++; if (first !== best) { wrong++; far = Math.max(far, real[first] - real[best]); } }
      h.s.act({ [q.tied.length > 1 ? 'again' : 'right']: 1 }); if (q.tied.length > 1) { await until(() => r.step === 'open', 'again'); h.s.act({ none: 1 }); } await until(() => r.step === 'won', 'the point'); r.advance();
    }
    T.close();
  };
  await Promise.all([0, 1, 2, 3].map(one));
  const mid = a => a.map(Math.abs).sort((x, y) => x - y)[Math.floor(a.length * .9)]; console.log('     wins', wins.join(' '), '· ties', ties, '· clocks out by, nine times in ten (ms)', out.map(a => mid(a).toFixed(0)).join(' '), '· rings that came too late', lost);
  ok(tries === 4 * ROUNDS, tries + ' questions'); ok(wins.every(n => n > 20 && n < 64), 'whatever their line, everyone is first about as often'); ok(wrong <= 4, `called wrongly ${wrong} times in ${tries}, by ${Math.round(far)} ms at most`); ok(ties < tries * .3, `too close to call ${ties} times in ${tries}, and then those go again`); ok(lost <= tries * .1, 'nearly every ring is in before the first is called');
});
