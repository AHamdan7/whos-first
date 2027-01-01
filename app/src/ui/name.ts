const MORE = /^(عبد|أبو|ابو|أبي|أم|ام|ابن|بنت|آل|abd|abdul|abdel|abdal|abu|abou|umm|um|om|ibn|bin|bint|el|al|st|van|von|de|la)$/i;       // the start of a name that means nothing alone
/** What people are called where there's little room: the first part of the name ("عبد الرحمن" stays whole), or all of it if someone else here is called the same. */
export function shortName(name: string, all: readonly { name: string }[] = []) {
  const cut = (x: string) => { const parts = x.trim().split(/\s+/); let n = 1; while (n < parts.length && MORE.test(parts[n - 1])) n++; return parts.slice(0, n).join(' '); }, mine = cut(name);
  return all.filter(p => cut(p.name).toLowerCase() === mine.toLowerCase()).length > 1 ? name.trim() : mine;
}
/** How wide someone's place in a row of faces should be for the small name under it: `least`, or more for a long one. */
export const nameWide = (name: string, least: number) => Math.round(Math.max(least, Math.min(92, [...name].length * 7.3 + 6)));
