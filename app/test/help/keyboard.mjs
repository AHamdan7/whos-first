// A browser here has no keyboard to open, so this says what a phone's browser says when one comes up: what can be seen is now `seen` high.
export const keyboard = (p, seen) => p.evaluate(seen => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => seen ?? innerHeight }); visualViewport.dispatchEvent(new Event('resize')); }, seen);
/** What isn't wholly in view above the keyboard, of everything that matches. */
export const under = (p, seen, css) => p.evaluate(([seen, css]) => [...document.querySelectorAll(css)].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > seen + 1 || r.top < 0); }).map(e => (e.getAttribute('aria-label') ?? e.textContent).slice(0, 30)), [seen, css]);
