// node test/net/online.mjs [ws://…]: tries our own little connection on the real public relays, or on relay programs running here.
// Claude's computers can't reach the public ones, so there it was tried on the same programs: Mosquitto and HiveMQ.
import '../../tools/online.mjs';
import '../load.mjs';
const { Relays } = await import('../../src/net/relay.ts'), { PUBLIC } = await import('../../src/net/where.ts'), { random } = await import('../../src/net/random'), { hex } = await import('../../src/net/bytes.ts');
const urls = process.argv.slice(2).length ? process.argv.slice(2) : PUBLIC;
const wait = ms => new Promise(r => setTimeout(r, ms));
await Promise.all(urls.map(async url => {
  const a = new Relays([url], () => {}), b = new Relays([url], () => {}), topic = 'layali/2/try/' + hex(random(8)), t0 = Date.now(); let n = 0; const trips = [], at = new Map();
  b.listen(topic, m => { n++; trips.push(Date.now() - at.get(hex(m.slice(0, 12)))); });
  while (!(a.up && b.up) && Date.now() - t0 < 9000) await wait(20);
  if (!a.up || !b.up) { console.log('no way through to', url); a.close(); b.close(); return; }
  const up = Date.now() - t0; await wait(600);
  for (const size of [50, 2000, 70000, ...Array(17).fill(600)]) { const m = new Uint8Array(size); m.set(random(12)); at.set(hex(m.slice(0, 12)), Date.now()); a.send(topic, m); await wait(120); }
  await wait(1500); trips.sort((x, y) => x - y); console.log(url, `connected in ${up} ms, ${n} of 20 arrived, usually in ${trips[trips.length >> 1]} ms, ping ${a.rtt} ms`); a.close(); b.close();
}));
process.exit(0);
