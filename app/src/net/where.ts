/** Free public relays. Each message goes through all of them, scrambled, so one being down doesn't matter. */
export const PUBLIC = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
/** Pretend phones on Claude's computer use a relay there (`?relay=ws://…`). Nowhere else can an address change where messages go. */
const here = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('relay') : null;
export const testing = !!here;
export const RELAYS = here ? here.split(',') : PUBLIC;
/** The same for the scores: `?fb=<address of the stand-in>,<fingerprint of a made-up family key>`. A test copy without it has nowhere to save. */
const box = here && new URLSearchParams(location.search).get('fb')?.split(',');
export const noCloud = !!here && !box;
export const cloudAt = here ? { auth: (box?.[0] ?? 'http://127.0.0.1:1') + '/auth', token: (box?.[0] ?? 'http://127.0.0.1:1') + '/token', db: (box?.[0] ?? 'http://127.0.0.1:1') + '/db', apiKey: 'demo', family: box?.[1] ?? 'none' } : null;
