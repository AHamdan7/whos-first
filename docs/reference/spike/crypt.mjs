import { pbkdf2 } from '@noble/hashes/pbkdf2'; import { sha256 } from '@noble/hashes/sha2'; import { gcm } from '@noble/ciphers/aes';
const t = performance.now(), n = +process.argv[2]; const k = pbkdf2(sha256, '123456', 'lamma-room-1', { c: n, dkLen: 48 }); const d = performance.now() - t;
const web = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('lamma-room-1'), iterations: n }, await crypto.subtle.importKey('raw', new TextEncoder().encode('123456'), 'PBKDF2', false, ['deriveBits']), 384));
const msg = new TextEncoder().encode('x'.repeat(4000)), iv = new Uint8Array(12); const u = performance.now(); let c; for (let i = 0; i < 20; i++) c = gcm(k.slice(16), iv).encrypt(msg); const e = (performance.now() - u) / 20;
const back = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', web.slice(16), 'AES-GCM', false, ['decrypt']), c);
console.log({ iterations: n, keyMs: Math.round(d), sameAsBrowser: Buffer.from(k).equals(Buffer.from(web)), encrypt4kMs: +e.toFixed(2), browserReadsIt: back.byteLength === 4000 });
