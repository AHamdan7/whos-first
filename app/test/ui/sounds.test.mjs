// The sounds, by their shape: no clicks at the ends, all about as loud as each other, short, and small together.
import assert from 'node:assert/strict';
import { globSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
const files = globSync('assets/sounds/*.wav').sort();
test(`${files.length} sounds start and end softly, and none stands out`, () => {
  assert.ok(files.length >= 24); let all = 0;
  for (const f of files) {
    const b = readFileSync(f), sr = b.readUInt32LE(24), x = Array.from({ length: (b.length - 44) / 2 }, (_, i) => b.readInt16LE(44 + i * 2) / 32768), name = f.split(/[\\/]/).at(-1).replace(/\d?\.wav/, ''), secs = x.length / sr; all += statSync(f).size;
    const n = Math.round(.03 * sr); let best = 0, sum = 0; x.forEach((v, i) => { sum += v * v; if (i >= n) sum -= x[i - n] ** 2; if (i >= n - 1) best = Math.max(best, sum / n); }); const loud = Math.sqrt(best);
    assert.ok(loud > .08 && loud < .22, `${f} is ${loud.toFixed(3)} loud`); assert.ok(Math.max(...x.map(Math.abs)) < .9, f + ' is too high');
    if (name === 'roll') { const seam = Math.abs(x[0] - x.at(-1)), step = Math.max(...x.slice(1).map((v, i) => Math.abs(v - x[i]))); assert.ok(seam <= step * 1.1, 'the rolling goes round without a seam'); }
    else { assert.ok(Math.abs(x[0]) < .05 && Math.abs(x.at(-1)) < .002, f + ' clicks'); assert.ok(secs <= ({ win: 2.05, bell: .81 }[name] ?? .61), `${f} lasts ${secs} s`); }
  }
  assert.ok(all < 470 * 1024, Math.round(all / 1024) + ' KB together');
});
