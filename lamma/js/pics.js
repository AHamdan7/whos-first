// Quiz pictures. Each is shrunk and scrambled on the writer's phone, and only its scrambled form is ever stored or sent.
// The key to a picture travels with its question, so phones can fetch everything early without anyone peeking.
import { foodSvg } from './art.js';

const have = new Map(), urls = new Map(), asBytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const asText = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const PRE = 'lamma-pic-', EDGE = 720, LIMIT = 62000;              // a relay message has to stay well under 1 MB
export const okId = id => typeof id === 'string' && /^[0-9a-f]{16}$/.test(id);

export const pics = {
  get(id) { if (!have.has(id)) { let s = null; try { s = localStorage.getItem(PRE + id); } catch { /* private mode */ } if (s) have.set(id, s); } return have.get(id) ?? null; },
  // `keep` is for the writer and the master. Everyone else only holds pictures until they close the page.
  put(id, c, keep) {
    if (!okId(id) || typeof c !== 'string' || c.length > 100000 || !/^[\w+/]+=*$/.test(c)) return false;
    have.set(id, c);
    if (keep) try { localStorage.setItem(PRE + id, c); } catch { return false; }
    return true;
  },
  drop(id) { have.delete(id); if (urls.has(id)) URL.revokeObjectURL(urls.get(id)); urls.delete(id); try { localStorage.removeItem(PRE + id); } catch { /* nothing to drop */ } },
  ready: id => urls.get(id) ?? null,
  missing: ids => (ids ?? []).filter(id => okId(id) && !pics.get(id)),
  // Forget pictures that no saved quiz uses any more.
  tidy(texts) {
    const all = texts.filter(Boolean).join(' ');
    try { for (const k of Object.keys(localStorage)) if (k.startsWith(PRE) && !all.includes(k.slice(PRE.length))) localStorage.removeItem(k); } catch { /* nothing to tidy */ }
  },
  async open(id, key) {
    if (urls.has(id)) return urls.get(id);
    const c = this.get(id); if (!c) return null;
    const b = asBytes(c), k = await crypto.subtle.importKey('raw', asBytes(key), 'AES-GCM', false, ['decrypt']);
    const u = URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))], { type: 'image/jpeg' }));
    urls.set(id, u); return u;
  },
  // Redrawing the photo also drops anything hidden in the file, such as where it was taken.
  async make(file) {
    const src = URL.createObjectURL(file), img = new Image();
    try { await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('type')); img.src = src; }); } finally { setTimeout(() => URL.revokeObjectURL(src), 1000); }
    const cv = document.createElement('canvas'), draw = edge => { const s = Math.min(1, edge / Math.max(img.naturalWidth, img.naturalHeight)); cv.width = Math.max(1, Math.round(img.naturalWidth * s)); cv.height = Math.max(1, Math.round(img.naturalHeight * s)); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height); };
    let blob; for (const [edge, q] of [[EDGE, .78], [EDGE, .6], [600, .55], [480, .5], [360, .45], [280, .4]]) { draw(edge); blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); if (blob && blob.size <= LIMIT) break; }
    if (!blob || blob.size > LIMIT) throw new Error('type');
    const raw = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, await blob.arrayBuffer())), out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    const p = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
    if (!this.put(p, asText(out), true)) { have.delete(p); throw new Error('space'); }
    return { p, pk: asText(raw) };
  },
};
// A short ready-made quiz that shows every kind of question, for a test run.
export async function sample() {
  const food = i => { let s = foodSvg(i, 0); s = s.replace('<svg', `<svg width="600" height="600"${s.includes('xmlns=') ? '' : ' xmlns="http://www.w3.org/2000/svg"'}`); return pics.make(new Blob([s], { type: 'image/svg+xml' })); };
  return { name: 'Lamma', secs: 20, t: Date.now(), list: [
    { q: 'What is this? · ما هذا؟', o: ['Pomegranate · رمان', 'Tomato · طماطم', 'Orange · برتقال', 'Chilli · فلفل'], ...await food(4) },
    { q: 'A tomato is a fruit · الطماطم فاكهة', k: 'tf', a: 0, note: 'It grows from the flower and holds the seeds. تنمو من الزهرة وفيها البذور.' },
    { q: 'Mystery picture! What is hiding? · ماذا يختبئ هنا؟', o: ['Avocado · أفوكادو', 'Olive · زيتون', 'Pistachio · فستق', 'Lemon · ليمون'], blur: 1, ...await food(13) },
    { q: 'How many bones does an adult have? · كم عظمة في جسم البالغ؟', k: 'num', a: 206, note: 'Babies are born with more, and some join together. يولد الأطفال بعظام أكثر ثم يلتحم بعضها.' },
    { q: 'Which planet is closest to the Sun? · ما أقرب كوكب إلى الشمس؟', o: ['Mercury · عطارد', 'Venus · الزهرة', 'Mars · المريخ', 'Earth · الأرض'], x2: 1 },
    { q: 'Who laughs the loudest? · من صاحب أعلى ضحكة؟', k: 'vote', who: 1 },
  ] };
}
