/** 1,240 rather than 1240. Western digits in both languages. */
export const grouped = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export type Score = { id: string; pts: number };
/** Who stands where: places for the top three at most, and equal points share one, so there can be more than three people in them (eight at most are shown). Nobody is ever given the last place: with two or three people
 *  they're all shown, the last without a number; with more, the last is left out. `me` is you, if you're not among them. */
export function places<T extends Score>(all: T[], me?: string): { top: (T & { place?: number })[]; me?: T } {
  const sorted = [...all].sort((a, b) => b.pts - a.pts || Number(b.id === me) - Number(a.id === me)), least = sorted.at(-1)?.pts ?? 0, level = sorted.length < 2 || sorted[0].pts === least;
  const top = sorted.map(x => { const place = 1 + sorted.filter(o => o.pts > x.pts).length; return { ...x, place: place <= 3 && (level || x.pts > least) ? place : undefined }; }).filter(x => x.place || all.length <= 3).slice(0, 8);
  return { top, me: top.some(x => x.id === me) ? undefined : sorted.find(x => x.id === me) };
}
