/** Moves a pretend phone in a browser: `way` is where down is, in g, as an iPhone says it. Sideways at a forehead is [1, 0, 0]; tipped down [.3, 0, .95]; tipped up [.3, 0, -.95]. */
export const hold = (p, way, ms = 600) => p.evaluate(({ way, ms }) => new Promise(done => { clearInterval(globalThis.tipping); const apple = /iP(hone|ad|od)/.test(navigator.userAgent) ? 9.81 : -9.81, from = globalThis.was ?? way, t0 = Date.now(); globalThis.tipping = setInterval(() => {
  const f = Math.min(1, (Date.now() - t0) / 220), v = way.map((x, i) => (from[i] + (x - from[i]) * f) * apple + (Math.random() - .5) * .3); dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: v[0], y: v[1], z: v[2] }, interval: 16 })); if (f === 1) globalThis.was = way;
}, 16); setTimeout(done, ms); }), { way, ms });
export const LEVEL = [1, 0, 0], OTHER = [-1, 0, 0], DOWN = [.3, 0, .95], UP = [.3, 0, -.95];
