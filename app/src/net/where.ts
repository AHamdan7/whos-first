/** Free public relays. Each message goes through all of them, scrambled, so one being down doesn't matter. */
export const PUBLIC = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
/** Pretend phones on Claude's computer use a relay there (`?relay=ws://…`). Nowhere else can an address change where messages go. */
const here = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('relay') : null;
export const testing = !!here;
export const RELAYS = here ? here.split(',') : PUBLIC;
