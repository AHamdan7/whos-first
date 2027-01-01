// Makes time run faster for everything imported after this: clocks, and how long timers wait. Only for pretend phones, which draw nothing.
export const K = Number(process.env.FAST ?? 10);
const now = Date.now.bind(Date), watch = performance.now.bind(performance), to = globalThis.setTimeout, every = globalThis.setInterval, d = now(), p = watch();
Date.now = () => d + (now() - d) * K; performance.now = () => p + (watch() - p) * K;
globalThis.setTimeout = (f, ms = 0, ...a) => to(f, ms / K, ...a); globalThis.setInterval = (f, ms = 0, ...a) => every(f, ms / K, ...a);
/** Real seconds since the start. */
export const spent = () => (watch() - p) / 1000;
