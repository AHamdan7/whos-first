// The friends' Layali has no accounts and no database: nothing leaves the phones in a group. This stands where cloud.ts is asked for.
export const cloud = { user: null as { name: string; av: number } | null, fam: null as string | null, waiting: 0, ready: Promise.resolve(), flush: () => Promise.resolve(), keepPic: (_name: string, _av: number) => Promise.resolve() };
export const useCloud = () => cloud;
