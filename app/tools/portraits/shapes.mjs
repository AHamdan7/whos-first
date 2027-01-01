// What every portrait shares: light comes from the upper left, and each shape has one soft shade on the side away from it. No outlines.
let n = 0;
/** A filled shape. */
export const P = (d, c, o = '') => `<path d="${d}" fill="${c}"${o}/>`;
/** A shape in its own colour `c`, and in its shade `s` right of `x` (or wherever the path `x` covers). */
export const two = (d, c, s, x = 104) => { const i = 'c' + ++n; return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${i})"><path d="${typeof x === 'string' ? x : `M${x} -10C${x + 7} 50 ${x - 6} 110 ${x} 210L230 210L230 -10Z`}" fill="${s}"/></g>`; };
export const inside = (d, svg) => { const i = 'c' + ++n; return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${svg}</g>`; };
export const L = (d, c, w = 3, o = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
export const O = (x, y, r, c, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${o}/>`;
export const E = (x, y, a, b, c, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${o}/>`;
export const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const flip = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
export const turn = (deg, s, x = 100, y = 100) => `<g transform="rotate(${deg} ${x} ${y})">${s}</g>`;
export const star = (x, y, r, c = '#F6EBCF') => P(`M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z`, c);
/** A calm animal's eye: the colour round the pupil, and a lid that keeps it from staring. */
export const eye = (x, y, r, iris, lid, slit) => `${O(x, y, r, iris)}${slit ? E(x, y, r * .3, r * .82, '#15100E') : O(x, y, r * .6, '#15100E')}${O(x - r * .3, y - r * .32, r * .2, '#fff', ' opacity=".9"')}<path d="M${x - r * 1.35} ${y - r * .1}C${x - r * .7} ${y - r * 1.35} ${x + r * .7} ${y - r * 1.35} ${x + r * 1.35} ${y - r * .1}C${x + r * .6} ${y - r * .78} ${x - r * .6} ${y - r * .78} ${x - r * 1.35} ${y - r * .1}Z" fill="${lid}"/>`;
