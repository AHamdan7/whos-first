// local stand-in for the public relays; `kill -USR1` drops everyone to imitate a network blip
import { createServer } from 'node:http'; import { WebSocketServer, createWebSocketStream } from 'ws'; import aedes from 'aedes';
const broker = aedes(), port = +process.argv[2]; const s = createServer(); const w = new WebSocketServer({ server: s });
let n = 0, bytes = 0; broker.on('publish', p => { if (!p.topic.startsWith('$')) { n++; bytes += p.payload.length; } });
w.on('connection', c => broker.handle(createWebSocketStream(c))); s.listen(port, '127.0.0.1');
process.on('SIGUSR1', () => { for (const c of w.clients) c.terminate(); }); process.on('SIGUSR2', () => { console.log(`messages ${n}, ${Math.round(bytes / 1024)} KB`); n = bytes = 0; });
