// Teams: places such as London or Dubai, each split into as many teams as it needs. Pure lists and names, no page access.
const tidy = c => String(c ?? '').normalize('NFC').replace(/[|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
export const placeKey = c => tidy(c).toLowerCase();
export function cleanPlaces(list) {
  const out = []; let room = 15;
  for (const x of Array.isArray(list) ? list.slice(0, 15) : []) {
    const c = tidy(x?.c), k = Math.min(room, Math.max(1, Math.min(8, x?.k | 0)));
    if (c && room > 0 && !out.some(o => placeKey(o.c) === placeKey(c))) { out.push({ c, k }); room -= k; }
  }
  return out;
}
export const teamName = (c, n) => n ? `${c} ${n}` : c;
// A place with a single team is just "Dubai". With more, they are "London 1", "London 2" and so on.
export const teamList = places => (places ?? []).flatMap(({ c, k }) => Array.from({ length: k }, (_, i) => ({ id: `${placeKey(c)}|${i + 1}`, c, n: k > 1 ? i + 1 : 0, name: teamName(c, k > 1 ? i + 1 : 0) })));
